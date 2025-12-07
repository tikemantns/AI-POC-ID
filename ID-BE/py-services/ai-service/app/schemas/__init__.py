"""
Schemas package initialization
"""
from .apartment_schema import (
    ScrapedApartmentData,
    AutoAddApartmentRequest,
    AutoAddApartmentResponse,
    JobStatusResponse
)

__all__ = [
    "ScrapedApartmentData",
    "AutoAddApartmentRequest",
    "AutoAddApartmentResponse",
    "JobStatusResponse"
]
