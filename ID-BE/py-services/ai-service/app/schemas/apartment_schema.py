from pydantic import BaseModel, Field
from typing import List, Optional, Any, Union
from datetime import datetime


class ScrapedApartmentData(BaseModel):
    """
    Scraped apartment data - matches MongoDB schema for manual add
    Fields: name, towers, floors, series, configurations
    Plus metadata for additional info
    """
    # Core fields (same as manual add)
    name: str = Field(..., description="Apartment/Project name")
    towers: int = Field(1, description="Number of towers")
    floors: int = Field(10, description="Number of floors per tower")
    series: int = Field(4, description="Units per floor (series)")
    configurations: List[str] = Field(default_factory=list, description="List of configurations like 2BHK, 3BHK")
    
    # Metadata fields
    description: Optional[str] = Field(None, description="About/Description text")
    developer: Optional[str] = Field(None, description="Builder/Developer name")
    location: Optional[dict] = Field(None, description="Location details")
    amenities: List[str] = Field(default_factory=list, description="List of amenities")
    gallery: List[dict] = Field(default_factory=list, description="Gallery images")
    reraNumber: Optional[str] = Field(None, description="RERA registration number")
    possessionDate: Optional[str] = Field(None, description="Expected possession date")
    highlights: List[str] = Field(default_factory=list, description="Highlights")
    connectivity: List[str] = Field(default_factory=list, description="Connectivity info")
    sourceUrl: Optional[str] = Field(None, description="Source website URL")


class AutoAddApartmentRequest(BaseModel):
    """Request schema for auto-add apartment endpoint"""
    query: str = Field(..., description="Search query for apartment (e.g., 'Soba Apartment Bangalore') or direct URL")


class AutoAddApartmentResponse(BaseModel):
    """Response schema for auto-add apartment endpoint"""
    success: bool = Field(..., description="Whether the operation was successful")
    message: str = Field(..., description="Status message")
    apartment: Optional[ScrapedApartmentData] = Field(None, description="Scraped apartment data")
    job_id: Optional[str] = Field(None, description="Job ID for async tracking")
    status: Optional[str] = Field(None, description="Processing status")
    progress: Optional[int] = Field(0, description="Progress percentage")


class JobStatusResponse(BaseModel):
    """Response schema for job status endpoint"""
    job_id: str
    status: str = Field(..., description="Job status: processing, completed, failed")
    current_step: str = Field("", description="Current step name")
    steps_completed: List[str] = Field(default_factory=list, description="List of completed steps")
    progress: int = Field(0, description="Progress percentage 0-100")
    message: str = Field("", description="Current status message")
    result: Optional[Any] = Field(None, description="Result data if completed")
    apartment_data: Optional[Any] = Field(None, description="Apartment data if completed")
    error: Optional[str] = Field(None, description="Error message if failed")
