"""
LangGraph workflow for Auto Add Apartment feature
"""
import asyncio
from typing import TypedDict, List, Optional, Dict, Any
from langgraph.graph import StateGraph, END
from datetime import datetime
import uuid

from ..tools import search_tool, browser_tool, extract_tool, upload_tool
from ..schemas.apartment_schema import (
    ScrapedApartmentData,
    AutoAddApartmentRequest,
    AutoAddApartmentResponse
)


class ApartmentWorkflowState(TypedDict):
    """State for the apartment scraping workflow"""
    # Input
    query: str
    job_id: str
    
    # Search results
    search_results: List[Dict[str, str]]
    best_url: Optional[str]
    
    # Scraped data
    scraped_data: Optional[Dict[str, Any]]
    
    # Extracted data
    extracted_data: Optional[Dict[str, Any]]
    
    # Uploaded images
    uploaded_images: Optional[Dict[str, List[str]]]
    
    # Final result
    apartment_data: Optional[Dict[str, Any]]
    
    # Progress tracking
    current_step: str
    steps_completed: List[str]
    error: Optional[str]
    progress_percent: int


# Job storage for status tracking
job_storage: Dict[str, ApartmentWorkflowState] = {}


async def search_node(state: ApartmentWorkflowState) -> ApartmentWorkflowState:
    """Search for apartment information online"""
    try:
        state["current_step"] = "searching"
        state["progress_percent"] = 10
        
        print(f"🔍 Searching for: {state['query']}")
        
        # Search for the apartment
        results = await search_tool.search(state["query"])
        state["search_results"] = results
        
        print(f"📋 Found {len(results)} search results")
        
        # Get best URL - pass results and query
        best_url = search_tool.get_best_url(results, state["query"])
        state["best_url"] = best_url
        
        print(f"🔗 Best URL: {best_url}")
        
        state["steps_completed"].append("search")
        state["progress_percent"] = 25
        
        if not best_url:
            state["error"] = "No relevant website found for the query"
        
        # Update job storage
        job_storage[state["job_id"]] = state.copy()
        
        return state
        
    except Exception as e:
        print(f"❌ Search error: {e}")
        state["error"] = f"Search failed: {str(e)}"
        job_storage[state["job_id"]] = state.copy()
        return state


async def scrape_node(state: ApartmentWorkflowState) -> ApartmentWorkflowState:
    """Scrape the website for apartment data"""
    if state.get("error"):
        return state
        
    try:
        state["current_step"] = "scraping"
        state["progress_percent"] = 30
        
        url = state["best_url"]
        if not url:
            state["error"] = "No URL to scrape"
            return state
        
        print(f"🌐 Scraping URL: {url}")
        
        # Initialize browser and scrape
        await browser_tool.initialize()
        
        # Use multi-page scraping to get more data
        scraped_data = await browser_tool.scrape_multiple_pages(url, max_subpages=3)
        
        print(f"📄 Scraped page title: {scraped_data.get('title', 'Unknown')}")
        print(f"📊 Found {len(scraped_data.get('images', []))} images, {len(scraped_data.get('amenities', []))} amenities")
        print(f"📊 Project details: {scraped_data.get('project_details', {})}")
        print(f"📊 Configurations: {scraped_data.get('configurations', [])}")
        if scraped_data.get('subpages_scraped'):
            print(f"📄 Subpages scraped: {scraped_data.get('subpages_scraped')}")
        
        state["scraped_data"] = scraped_data
        state["steps_completed"].append("scrape")
        state["progress_percent"] = 50
        
        # Update job storage
        job_storage[state["job_id"]] = state.copy()
        
        return state
        
    except Exception as e:
        print(f"❌ Scrape error: {e}")
        state["error"] = f"Scraping failed: {str(e)}"
        job_storage[state["job_id"]] = state.copy()
        return state


async def extract_node(state: ApartmentWorkflowState) -> ApartmentWorkflowState:
    """Extract structured data using AI"""
    if state.get("error"):
        return state
        
    try:
        state["current_step"] = "extracting"
        state["progress_percent"] = 55
        
        scraped_data = state.get("scraped_data")
        if not scraped_data:
            state["error"] = "No scraped data to extract from"
            return state
        
        print(f"🤖 Extracting data from scraped content...")
        
        # Extract structured data
        extracted = await extract_tool.extract_apartment_data(
            scraped_data,
            state["query"]
        )
        
        extracted_dict = extracted.model_dump()
        print(f"✅ Extracted: {extracted_dict.get('name', 'Unknown')} - {len(extracted_dict.get('amenities', []))} amenities")
        
        state["extracted_data"] = extracted_dict
        state["steps_completed"].append("extract")
        state["progress_percent"] = 70
        
        # Update job storage
        job_storage[state["job_id"]] = state.copy()
        
        return state
        
    except Exception as e:
        print(f"❌ Extract error: {e}")
        state["error"] = f"Extraction failed: {str(e)}"
        job_storage[state["job_id"]] = state.copy()
        return state


async def upload_node(state: ApartmentWorkflowState) -> ApartmentWorkflowState:
    """Download and store floor plan images only"""
    if state.get("error"):
        return state
        
    try:
        state["current_step"] = "uploading"
        state["progress_percent"] = 75
        
        extracted = state.get("extracted_data") or {}
        scraped_data = state.get("scraped_data") or {}
        
        # Get apartment name for organizing files
        apartment_name = extracted.get("name", state["query"])
        
        # Get floor plan URLs from scraped data (browser directly extracts these)
        floor_plan_images = scraped_data.get("floor_plan_images") or []
        floor_plan_urls = [img.get("src") for img in floor_plan_images if isinstance(img, dict) and img.get("src")]
        
        # Also check if there are any floor plan links in gallery that we missed
        gallery = extracted.get("gallery") or []
        for img in gallery:
            if isinstance(img, dict):
                url = img.get("url", "").lower()
                alt = img.get("alt", "").lower()
                # Check if this is a floor plan based on URL or alt text
                if any(kw in url or kw in alt for kw in ["floor", "plan", "layout", "bhk", "unit-type", "floorplan"]):
                    if img.get("url") and img.get("url") not in floor_plan_urls:
                        floor_plan_urls.append(img.get("url"))
        
        print(f"📥 Processing floor plan images for: {apartment_name}")
        print(f"   Floor Plan URLs found: {len(floor_plan_urls)}")
        
        # Download only floor plan images (NOT gallery images)
        uploaded = await upload_tool.process_apartment_images(
            apartment_name=apartment_name,
            gallery_urls=[],  # Don't download gallery images
            floor_plan_urls=floor_plan_urls
        )
        
        state["uploaded_images"] = uploaded
        state["steps_completed"].append("upload")
        state["progress_percent"] = 90
        
        # Update job storage
        job_storage[state["job_id"]] = state.copy()
        
        return state
        
    except Exception as e:
        # Continue even if upload fails
        print(f"⚠️ Upload error (continuing): {e}")
        state["uploaded_images"] = {"gallery": [], "floor_plans": []}
        state["steps_completed"].append("upload")
        state["progress_percent"] = 90
        job_storage[state["job_id"]] = state.copy()
        return state


async def finalize_node(state: ApartmentWorkflowState) -> ApartmentWorkflowState:
    """Finalize the apartment data for saving"""
    try:
        state["current_step"] = "finalizing"
        state["progress_percent"] = 95
        
        extracted = state.get("extracted_data") or {}
        uploaded = state.get("uploaded_images") or {}
        
        # Handle case where extracted is None or empty
        if not extracted:
            extracted = {
                "name": state["query"],
                "configurations": [],
                "amenities": [],
                "location": {},
                "description": "",
                "developer": None,
                "reraNumber": None,
                "possessionDate": None,
                "highlights": [],
                "connectivity": [],
                "towers": 1,
                "floors": 10,
                "series": 4,
                "gallery": []
            }
        
        # Get configurations - these should be simple strings like "2 BHK", "3 BHK"
        configs = extracted.get("configurations") or []
        if configs and isinstance(configs[0], dict):
            configs = [c.get("type", str(c)) for c in configs]
        
        # Build floor plans from uploaded images (NOT gallery)
        floor_plans = []
        for img in uploaded.get("floor_plans", []):
            if isinstance(img, dict) and img.get("url"):
                floor_plans.append({
                    "url": img["url"],
                    "alt": img.get("filename", "Floor Plan"),
                    "originalUrl": img.get("original_url", "")
                })
        
        # Build final apartment data matching MongoDB schema exactly
        # Main fields: name, towers, floors, series, configurations
        # Metadata: amenities, floorPlans, location, description, developer, reraNumber, possessionDate, highlights, connectivity, sourceUrl, autoAdded
        apartment_data = {
            # Core fields (matching manual add)
            "name": extracted.get("name") or state["query"],
            "towers": int(extracted.get("towers", 1)),
            "floors": int(extracted.get("floors", 10)),
            "series": int(extracted.get("series", 4)),
            "configurations": configs[:7],  # Simple string array
            
            # Metadata fields
            "metadata": {
                "amenities": extracted.get("amenities") or [],
                "floorPlans": floor_plans,  # Only floor plans, no gallery
                "location": extracted.get("location") or {},
                "description": extracted.get("description") or "",
                "developer": extracted.get("developer"),
                "reraNumber": extracted.get("reraNumber"),
                "possessionDate": extracted.get("possessionDate"),
                "highlights": extracted.get("highlights") or [],
                "connectivity": extracted.get("connectivity") or [],
                "sourceUrl": state.get("best_url") or "",
                "autoAdded": True,
                "autoAddedAt": datetime.utcnow().isoformat()
            }
        }
        
        print(f"✅ Finalized apartment: {apartment_data['name']}")
        print(f"   Towers: {apartment_data['towers']}, Floors: {apartment_data['floors']}, Series: {apartment_data['series']}")
        print(f"   Configurations: {apartment_data['configurations']}")
        print(f"   Floor plans: {len(floor_plans)}")
        
        state["apartment_data"] = apartment_data
        state["steps_completed"].append("finalize")
        state["current_step"] = "completed"
        state["progress_percent"] = 100
        
        # Cleanup browser
        await browser_tool.close()
        
        # Update job storage
        job_storage[state["job_id"]] = state.copy()
        
        return state
        
    except Exception as e:
        print(f"❌ Finalization error: {e}")
        state["error"] = f"Finalization failed: {str(e)}"
        job_storage[state["job_id"]] = state.copy()
        return state


def _build_configurations(configs: List[Dict]) -> List[Dict]:
    """Build configurations in MongoDB format"""
    result = []
    for config in configs:
        bhk_type = config.get("type", "")
        # Extract number of bedrooms
        bedrooms = 0
        if "1" in bhk_type:
            bedrooms = 1
        elif "2" in bhk_type:
            bedrooms = 2
        elif "3" in bhk_type:
            bedrooms = 3
        elif "4" in bhk_type:
            bedrooms = 4
        elif "5" in bhk_type:
            bedrooms = 5
        
        result.append({
            "name": bhk_type,
            "bedrooms": bedrooms,
            "bathrooms": max(1, bedrooms),
            "area": config.get("area_sqft"),
            "priceRange": config.get("price_range", "")
        })
    
    return result


def _build_floor_plans(
    extracted_plans: List[Dict],
    uploaded_urls: List[str]
) -> List[Dict]:
    """Build floor plans in MongoDB format"""
    result = []
    
    # Use uploaded URLs if available
    urls = uploaded_urls if uploaded_urls else [p.get("url") for p in extracted_plans]
    
    for i, url in enumerate(urls):
        if url:
            name = extracted_plans[i].get("name", f"Floor Plan {i+1}") if i < len(extracted_plans) else f"Floor Plan {i+1}"
            bhk_type = extracted_plans[i].get("bhk_type") if i < len(extracted_plans) else None
            
            result.append({
                "name": name,
                "imageUrl": url,
                "bhkType": bhk_type,
                "svg": None  # Can be generated later
            })
    
    return result


def _build_gallery(
    extracted_images: List[Dict],
    uploaded_urls: List[str]
) -> List[Dict]:
    """Build gallery in MongoDB format"""
    result = []
    
    # Use uploaded URLs if available
    urls = uploaded_urls if uploaded_urls else [img.get("url") for img in extracted_images]
    
    for i, url in enumerate(urls):
        if url:
            alt = extracted_images[i].get("alt", f"Gallery Image {i+1}") if i < len(extracted_images) else f"Gallery Image {i+1}"
            result.append({
                "url": url,
                "alt": alt,
                "category": "general"
            })
    
    return result


def should_continue(state: ApartmentWorkflowState) -> str:
    """Determine next step based on current state"""
    if state.get("error"):
        return END
    
    current = state.get("current_step", "")
    completed = state.get("steps_completed", [])
    
    if "search" not in completed:
        return "search"
    elif "scrape" not in completed:
        return "scrape"
    elif "extract" not in completed:
        return "extract"
    elif "upload" not in completed:
        return "upload"
    elif "finalize" not in completed:
        return "finalize"
    else:
        return END


def create_apartment_workflow() -> StateGraph:
    """Create the LangGraph workflow"""
    
    workflow = StateGraph(ApartmentWorkflowState)
    
    # Add nodes
    workflow.add_node("search", search_node)
    workflow.add_node("scrape", scrape_node)
    workflow.add_node("extract", extract_node)
    workflow.add_node("upload", upload_node)
    workflow.add_node("finalize", finalize_node)
    
    # Add edges (sequential flow)
    workflow.add_edge("search", "scrape")
    workflow.add_edge("scrape", "extract")
    workflow.add_edge("extract", "upload")
    workflow.add_edge("upload", "finalize")
    workflow.add_edge("finalize", END)
    
    # Set entry point
    workflow.set_entry_point("search")
    
    return workflow.compile()


async def run_auto_add_apartment(request: AutoAddApartmentRequest) -> AutoAddApartmentResponse:
    """
    Run the complete auto add apartment workflow
    
    Args:
        request: The auto add request with query
        
    Returns:
        Response with job_id and initial status
    """
    job_id = str(uuid.uuid4())
    
    # Initialize state
    initial_state: ApartmentWorkflowState = {
        "query": request.query,
        "job_id": job_id,
        "search_results": [],
        "best_url": None,
        "scraped_data": None,
        "extracted_data": None,
        "uploaded_images": None,
        "apartment_data": None,
        "current_step": "initializing",
        "steps_completed": [],
        "error": None,
        "progress_percent": 0
    }
    
    # Store initial state
    job_storage[job_id] = initial_state
    
    # Create and run workflow
    workflow = create_apartment_workflow()
    
    # Run asynchronously
    async def run_workflow():
        try:
            result = await workflow.ainvoke(initial_state)
            job_storage[job_id] = result
        except Exception as e:
            job_storage[job_id]["error"] = str(e)
            job_storage[job_id]["current_step"] = "failed"
    
    # Start workflow in background
    asyncio.create_task(run_workflow())
    
    return AutoAddApartmentResponse(
        success=True,
        job_id=job_id,
        message="Auto add apartment workflow started",
        status="processing",
        progress=0
    )


def get_job_status(job_id: str) -> Optional[Dict[str, Any]]:
    """Get the status of a job"""
    state = job_storage.get(job_id)
    if not state:
        return None
    
    return {
        "job_id": job_id,
        "status": "failed" if state.get("error") else ("completed" if state.get("current_step") == "completed" else "processing"),
        "current_step": state.get("current_step", "unknown"),
        "steps_completed": state.get("steps_completed", []),
        "progress": state.get("progress_percent", 0),
        "error": state.get("error"),
        "apartment_data": state.get("apartment_data") if state.get("current_step") == "completed" else None
    }


def get_job_result(job_id: str) -> Optional[Dict[str, Any]]:
    """Get the final result of a completed job"""
    state = job_storage.get(job_id)
    if not state or state.get("current_step") != "completed":
        return None
    
    return state.get("apartment_data")
