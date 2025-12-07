"""
Apartment router for auto-add apartment API endpoints
"""
from fastapi import APIRouter, HTTPException
from typing import Optional

from ..schemas.apartment_schema import (
    AutoAddApartmentRequest,
    AutoAddApartmentResponse,
    JobStatusResponse
)
from ..workflows.auto_add_apartment_graph import (
    run_auto_add_apartment,
    get_job_status,
    get_job_result
)

router = APIRouter(prefix="/apartments", tags=["apartments"])


@router.post("/auto-add", response_model=AutoAddApartmentResponse)
async def auto_add_apartment(request: AutoAddApartmentRequest):
    """
    Start an auto-add apartment workflow.
    
    This endpoint initiates an AI-powered workflow that:
    1. Searches the web for apartment information
    2. Scrapes the best matching website
    3. Extracts structured data using AI
    4. Downloads and processes images
    5. Returns formatted apartment data ready for saving
    
    The workflow runs asynchronously. Use the returned job_id to check status.
    """
    try:
        response = await run_auto_add_apartment(request)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/auto-add/status/{job_id}", response_model=JobStatusResponse)
async def get_auto_add_status(job_id: str):
    """
    Get the status of an auto-add apartment job.
    
    Returns the current step, progress percentage, and any errors.
    When status is 'completed', the apartment_data field will contain
    the extracted apartment information.
    """
    status = get_job_status(job_id)
    
    if not status:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return JobStatusResponse(
        job_id=status["job_id"],
        status=status["status"],
        current_step=status["current_step"],
        steps_completed=status["steps_completed"],
        progress=status["progress"],
        error=status.get("error"),
        apartment_data=status.get("apartment_data")
    )


@router.get("/auto-add/result/{job_id}")
async def get_auto_add_result(job_id: str):
    """
    Get the final result of a completed auto-add job.
    
    Returns the full apartment data ready to be saved to MongoDB.
    Only returns data if the job has completed successfully.
    """
    result = get_job_result(job_id)
    
    if not result:
        status = get_job_status(job_id)
        if not status:
            raise HTTPException(status_code=404, detail="Job not found")
        elif status.get("error"):
            raise HTTPException(status_code=400, detail=status["error"])
        else:
            raise HTTPException(status_code=202, detail="Job still processing")
    
    return {
        "success": True,
        "apartment_data": result
    }
