"""
Upload tool for downloading and storing images locally
"""
import os
import aiohttp
import uuid
import ssl
import certifi
from typing import List, Dict, Optional, Any
from pathlib import Path
import asyncio
import shutil


class UploadTool:
    """Tool to download images and store locally"""
    
    def __init__(self):
        # Get the project root directory (3 levels up from this file)
        self.project_root = Path(__file__).parent.parent.parent.parent.parent  # Goes to RKID/ID-BE
        
        # Local storage directory for apartment images
        self.storage_dir = self.project_root / "uploads" / "apartments"
        self.storage_dir.mkdir(parents=True, exist_ok=True)
        
        # Gallery and floor plans subdirectories
        self.gallery_dir = self.storage_dir / "gallery"
        self.floor_plans_dir = self.storage_dir / "floor_plans"
        self.gallery_dir.mkdir(parents=True, exist_ok=True)
        self.floor_plans_dir.mkdir(parents=True, exist_ok=True)
        
        # Base URL for serving files (Node.js will serve from /uploads)
        self.base_url = os.getenv("NODE_SERVICE_URL", "http://localhost:3001")
        
        print(f"📁 Upload tool initialized. Storage at: {self.storage_dir}")
    
    async def download_image(self, url: str, apartment_name: str = "unknown", image_type: str = "gallery") -> Optional[Dict[str, str]]:
        """
        Download an image from URL and store locally
        
        Args:
            url: Image URL to download
            apartment_name: Name of apartment for organizing files
            image_type: Type of image (gallery, floor_plan)
            
        Returns:
            Dict with local_path and url, or None if failed
        """
        try:
            # Create SSL context that doesn't verify (for problematic sites)
            ssl_context = ssl.create_default_context()
            ssl_context.check_hostname = False
            ssl_context.verify_mode = ssl.CERT_NONE
            
            connector = aiohttp.TCPConnector(ssl=ssl_context)
            
            async with aiohttp.ClientSession(connector=connector) as session:
                headers = {
                    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
                }
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=30), headers=headers) as response:
                    if response.status != 200:
                        print(f"Failed to download {url}: HTTP {response.status}")
                        return None
                    
                    # Determine file extension
                    content_type = response.headers.get("Content-Type", "")
                    ext = self._get_extension(content_type, url)
                    
                    # Generate filename with apartment context
                    safe_name = "".join(c if c.isalnum() or c in "-_" else "_" for c in apartment_name.lower())[:50]
                    filename = f"{safe_name}_{uuid.uuid4().hex[:8]}{ext}"
                    
                    # Choose directory based on image type
                    if image_type == "floor_plan":
                        target_dir = self.floor_plans_dir / safe_name
                    else:
                        target_dir = self.gallery_dir / safe_name
                    
                    target_dir.mkdir(parents=True, exist_ok=True)
                    filepath = target_dir / filename
                    
                    # Download and save
                    content = await response.read()
                    
                    # Validate image size (at least 1KB)
                    if len(content) < 1024:
                        print(f"Image too small ({len(content)} bytes): {url}")
                        return None
                    
                    with open(filepath, "wb") as f:
                        f.write(content)
                    
                    # Generate relative URL path for serving
                    relative_path = filepath.relative_to(self.project_root)
                    served_url = f"{self.base_url}/{relative_path}"
                    
                    print(f"✅ Downloaded: {filename} ({len(content)} bytes)")
                    
                    return {
                        "local_path": str(filepath),
                        "url": served_url,
                        "original_url": url,
                        "filename": filename
                    }
                    
        except Exception as e:
            print(f"Error downloading {url}: {e}")
            return None
    
    def _get_extension(self, content_type: str, url: str) -> str:
        """Get file extension from content type or URL"""
        
        # Content type mapping
        type_map = {
            "image/jpeg": ".jpg",
            "image/jpg": ".jpg",
            "image/png": ".png",
            "image/gif": ".gif",
            "image/webp": ".webp",
            "image/svg+xml": ".svg"
        }
        
        for mime, ext in type_map.items():
            if mime in content_type.lower():
                return ext
        
        # Try from URL (remove query params first)
        url_path = url.split("?")[0].lower()
        for ext in [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"]:
            if url_path.endswith(ext):
                return ext if ext != ".jpeg" else ".jpg"
        
        return ".jpg"  # Default
    
    async def download_images(
        self,
        image_urls: List[str],
        apartment_name: str = "unknown",
        image_type: str = "gallery",
        max_concurrent: int = 5
    ) -> List[Dict[str, str]]:
        """
        Download multiple images concurrently
        
        Args:
            image_urls: List of image URLs
            apartment_name: Name of apartment for organizing files
            image_type: Type of image (gallery, floor_plan)
            max_concurrent: Maximum concurrent downloads
            
        Returns:
            List of dicts with url, local_path, original_url, filename
        """
        semaphore = asyncio.Semaphore(max_concurrent)
        
        async def download_with_semaphore(url: str) -> Optional[Dict[str, str]]:
            async with semaphore:
                return await self.download_image(url, apartment_name, image_type)
        
        # Filter out empty URLs
        valid_urls = [url for url in image_urls if url and isinstance(url, str) and url.startswith("http")]
        
        if not valid_urls:
            print(f"⚠️ No valid URLs to download for {image_type}")
            return []
        
        print(f"📥 Downloading {len(valid_urls)} {image_type} images...")
        
        tasks = [download_with_semaphore(url) for url in valid_urls]
        results = await asyncio.gather(*tasks)
        
        successful = [r for r in results if r is not None]
        print(f"✅ Successfully downloaded {len(successful)}/{len(valid_urls)} {image_type} images")
        
        return successful
    
    def _get_mime_type(self, ext: str) -> str:
        """Get MIME type from extension"""
        mime_map = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".gif": "image/gif",
            ".webp": "image/webp",
            ".svg": "image/svg+xml"
        }
        return mime_map.get(ext.lower(), "image/jpeg")
    
    async def process_apartment_images(
        self,
        apartment_name: str,
        gallery_urls: List[str] = None,
        floor_plan_urls: List[str] = None
    ) -> Dict[str, List[Dict]]:
        """
        Process and store all apartment images locally
        
        Args:
            apartment_name: Name of the apartment
            gallery_urls: List of gallery image URLs
            floor_plan_urls: List of floor plan image URLs
            
        Returns:
            Dict with 'gallery' and 'floor_plans' lists containing image info
        """
        result = {
            "gallery": [],
            "floor_plans": []
        }
        
        # Download gallery images (limit to 15)
        if gallery_urls:
            downloaded_gallery = await self.download_images(
                gallery_urls[:15],
                apartment_name,
                "gallery"
            )
            result["gallery"] = downloaded_gallery
        
        # Download floor plan images (limit to 10)
        if floor_plan_urls:
            downloaded_floor_plans = await self.download_images(
                floor_plan_urls[:10],
                apartment_name,
                "floor_plan"
            )
            result["floor_plans"] = downloaded_floor_plans
        
        return result
    
    def cleanup_apartment_images(self, apartment_name: str):
        """Clean up images for a specific apartment"""
        safe_name = "".join(c if c.isalnum() or c in "-_" else "_" for c in apartment_name.lower())[:50]
        
        for dir_path in [self.gallery_dir / safe_name, self.floor_plans_dir / safe_name]:
            if dir_path.exists():
                try:
                    shutil.rmtree(dir_path)
                    print(f"🗑️ Cleaned up: {dir_path}")
                except Exception as e:
                    print(f"Cleanup error for {dir_path}: {e}")
    
    def get_storage_info(self) -> Dict[str, Any]:
        """Get storage information"""
        gallery_count = len(list(self.gallery_dir.rglob("*.*")))
        floor_plan_count = len(list(self.floor_plans_dir.rglob("*.*")))
        
        return {
            "storage_path": str(self.storage_dir),
            "gallery_count": gallery_count,
            "floor_plan_count": floor_plan_count,
            "total_images": gallery_count + floor_plan_count
        }


# Singleton instance
upload_tool = UploadTool()
