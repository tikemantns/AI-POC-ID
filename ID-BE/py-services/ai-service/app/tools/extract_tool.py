"""
Extract tool using Gemini AI to extract structured apartment data
"""
import os
import json
import re
from typing import Dict, Any, Optional
from ..schemas.apartment_schema import ScrapedApartmentData

# Configure Gemini with API key
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyB9h4_NtnPqGHDaz9ul541Iz4kIlKCjxSE")


class ExtractTool:
    """Tool to extract structured data from scraped content using Gemini AI"""
    
    def __init__(self):
        self.model = None
        self._init_gemini()
    
    def _init_gemini(self):
        """Initialize Gemini model"""
        try:
            import google.generativeai as genai
            genai.configure(api_key=GEMINI_API_KEY)
            # Use gemini-2.0-flash or gemini-1.5-pro as fallback
            try:
                self.model = genai.GenerativeModel("gemini-2.0-flash")
            except:
                try:
                    self.model = genai.GenerativeModel("gemini-1.5-pro")
                except:
                    self.model = genai.GenerativeModel("gemini-pro")
            print("✅ Gemini AI initialized successfully")
        except Exception as e:
            print(f"⚠️ Gemini initialization failed: {e}")
            self.model = None
    
    async def extract_apartment_data(
        self,
        scraped_data: Dict[str, Any],
        query: str
    ) -> ScrapedApartmentData:
        """
        Extract structured apartment data from scraped content
        """
        if self.model:
            try:
                return await self._gemini_extraction(scraped_data, query)
            except Exception as e:
                print(f"❌ Gemini extraction failed: {e}, using fallback")
                return self._fallback_extraction(scraped_data, query)
        else:
            return self._fallback_extraction(scraped_data, query)
    
    async def _gemini_extraction(self, scraped_data: Dict[str, Any], query: str) -> ScrapedApartmentData:
        """Use Gemini AI to extract structured data"""
        
        prompt = f"""You are an expert real estate data extractor. Analyze the website content and extract apartment/project information.

Search Query: {query}
Page Title: {scraped_data.get('title', '')}

Page Content (first 25000 chars):
{scraped_data.get('text_content', '')[:25000]}

Detected Data:
- Configurations: {scraped_data.get('configurations', [])}
- Amenities: {scraped_data.get('amenities', [])}
- Project details: {scraped_data.get('project_details', {})}
- Location: {scraped_data.get('location', {})}

Extract and return a JSON object with EXACTLY these fields:
{{
    "name": "Clean project name without location suffix",
    "towers": <number, default 1>,
    "floors": <number, default 10>,
    "series": <units per floor, default 4>,
    "configurations": ["2 BHK", "3 BHK", "4 BHK"],
    "description": "Brief 2-3 sentence description",
    "developer": "Builder name",
    "location": {{"city": "City", "locality": "Area", "address": "Full address"}},
    "amenities": ["Swimming Pool", "Gym", "Club House"],
    "reraNumber": "RERA number if found",
    "possessionDate": "Date if found",
    "highlights": ["Key highlight 1", "Key highlight 2"],
    "connectivity": ["5 min to Metro", "10 min to Airport"]
}}

IMPORTANT:
1. configurations: Use format "2 BHK", "3 BHK", "4 BHK", "Studio", "Villa"
2. amenities: Real amenities only, NOT navigation items
3. Return valid JSON only, no markdown"""

        import google.generativeai as genai
        
        response = self.model.generate_content(prompt)
        response_text = response.text.strip()
        
        # Clean markdown
        if response_text.startswith("```"):
            response_text = re.sub(r'^```(?:json)?\n?', '', response_text)
            response_text = re.sub(r'\n?```$', '', response_text)
        
        result = json.loads(response_text)
        
        # Normalize configurations
        configs = result.get("configurations", [])
        if configs and isinstance(configs[0], dict):
            configs = [c.get("type", str(c)) for c in configs]
        
        # Normalize amenities
        amenities = result.get("amenities", [])
        if amenities and isinstance(amenities[0], dict):
            amenities = [a.get("name", str(a)) for a in amenities]
        
        # Build gallery
        gallery = []
        for img in scraped_data.get("images", [])[:10]:
            src = img.get("src", "")
            if src and not any(x in src.lower() for x in ["icon", "logo", "avatar", "pixel"]):
                gallery.append({"url": src, "alt": img.get("alt", ""), "type": "gallery"})
        
        return ScrapedApartmentData(
            name=result.get("name", scraped_data.get("title", "Unknown")),
            towers=int(result.get("towers", 1)),
            floors=int(result.get("floors", 10)),
            series=int(result.get("series", 4)),
            configurations=configs[:7],
            description=result.get("description", ""),
            developer=result.get("developer"),
            location=result.get("location", {}),
            amenities=amenities[:20],
            gallery=gallery,
            reraNumber=result.get("reraNumber"),
            possessionDate=result.get("possessionDate"),
            highlights=result.get("highlights", [])[:10],
            connectivity=result.get("connectivity", [])[:10],
            sourceUrl=scraped_data.get("url", "")
        )
    
    def _fallback_extraction(self, scraped_data: Dict[str, Any], query: str) -> ScrapedApartmentData:
        """Fallback extraction without AI - use regex patterns to extract data"""
        
        project_details = scraped_data.get("project_details", {})
        location_info = scraped_data.get("location", {})
        text_content = scraped_data.get("text_content", "")
        
        # Extract name from title or query
        title = scraped_data.get("title", query)
        name = title.split("|")[0].split("-")[0].strip()
        if len(name) < 5:
            name = query
        
        # IMPROVED: Extract towers from content
        towers = project_details.get("towers", 0)
        if not towers:
            # Try multiple patterns for towers
            tower_patterns = [
                r'(\d+)\s*(?:luxury\s+)?towers?',
                r'towers?\s*[:\-]?\s*(\d+)',
                r'total\s+(\d+)\s+towers?',
                r'(\d+)\s+residential\s+towers?',
            ]
            for pattern in tower_patterns:
                match = re.search(pattern, text_content, re.IGNORECASE)
                if match:
                    towers = int(match.group(1))
                    break
        towers = towers if towers and towers > 0 else 1
        
        # IMPROVED: Extract floors from content
        floors = project_details.get("floors", 0)
        if not floors:
            floor_patterns = [
                r'(\d+)\s*(?:floors?|storeys?|storied)',
                r'floors?\s*[:\-]?\s*(\d+)',
                r'(\d+)\s*(?:floor|storey)\s+(?:building|tower)',
                r'g\s*\+\s*(\d+)',  # G+20 format
            ]
            for pattern in floor_patterns:
                match = re.search(pattern, text_content, re.IGNORECASE)
                if match:
                    floors = int(match.group(1))
                    break
        floors = floors if floors and floors > 0 else 10
        
        # IMPROVED: Extract configurations with multiple patterns
        configs = []
        seen_configs = set()
        
        # First check scraped configurations
        for config in scraped_data.get("configurations", []):
            if isinstance(config, str):
                config_clean = re.sub(r'\s+', ' ', config.upper()).strip()
                if "BHK" in config_clean or "STUDIO" in config_clean:
                    if config_clean not in seen_configs:
                        configs.append(config_clean)
                        seen_configs.add(config_clean)
        
        # Also search text content for configurations
        config_patterns = [
            r'(\d+(?:\.\d+)?)\s*bhk',
            r'(\d+)\s*bedroom',
            r'(\d+)\s*bed\s+apartment',
        ]
        for pattern in config_patterns:
            matches = re.findall(pattern, text_content, re.IGNORECASE)
            for match in matches:
                bhk_num = match.replace('.5', ' .5')
                config_str = f"{bhk_num} BHK"
                if config_str not in seen_configs:
                    configs.append(config_str)
                    seen_configs.add(config_str)
        
        # Sort configurations
        configs = sorted(list(set(configs)), key=lambda x: float(re.search(r'(\d+(?:\.\d+)?)', x).group(1)) if re.search(r'(\d+(?:\.\d+)?)', x) else 0)
        
        if not configs:
            configs = ["3 BHK", "4 BHK"]  # Default for high-end projects
        
        # IMPROVED: Extract series (units per floor)
        series = 4  # default
        series_patterns = [
            r'(\d+)\s*(?:units?|apartments?)\s*per\s*floor',
            r'(\d+)\s*units?\s*on\s*each\s*floor',
        ]
        for pattern in series_patterns:
            match = re.search(pattern, text_content, re.IGNORECASE)
            if match:
                series = int(match.group(1))
                break
        
        # Extract amenities
        nav_words = ["overview", "gallery", "price", "location", "floor", "amenities", "contact", "enquiry", "home", "about"]
        amenities = []
        for amenity in scraped_data.get("amenities", []):
            if isinstance(amenity, str) and 2 < len(amenity) < 50:
                if not any(nav in amenity.lower() for nav in nav_words):
                    if amenity not in amenities:
                        amenities.append(amenity)
        
        # Build gallery
        gallery = []
        for img in scraped_data.get("images", [])[:10]:
            src = img.get("src", "")
            if src and not any(x in src.lower() for x in ["icon", "logo", "avatar", "pixel", "tracking"]):
                gallery.append({"url": src, "alt": img.get("alt", ""), "type": "gallery"})
        
        # Extract developer
        developer = None
        developer_patterns = [
            r'(?:by|developed\s+by|builder)\s*[:\-]?\s*([A-Z][A-Za-z\s]+(?:Ltd|Group|Developers?|Builders?|Properties|Realty)?)',
            r'([A-Z][A-Za-z\s]+(?:Ltd|Group|Developers?|Builders?|Properties|Realty))',
        ]
        for pattern in developer_patterns:
            match = re.search(pattern, text_content)
            if match:
                developer = match.group(1).strip()
                if len(developer) > 5 and len(developer) < 50:
                    break
                else:
                    developer = None
        
        print(f"📊 Fallback extraction: towers={towers}, floors={floors}, configs={configs}, series={series}")
        
        return ScrapedApartmentData(
            name=name,
            towers=towers,
            floors=floors,
            series=series,
            configurations=configs[:7],
            description=text_content[:500] if text_content else "",
            developer=developer,
            location={"city": location_info.get("city", ""), "address": location_info.get("address", "")},
            amenities=amenities[:20],
            gallery=gallery,
            reraNumber=project_details.get("rera"),
            possessionDate=project_details.get("possession"),
            highlights=[],
            connectivity=[],
            sourceUrl=scraped_data.get("url", "")
        )


# Singleton instance
extract_tool = ExtractTool()
