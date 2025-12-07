"""
Browser tool using Playwright for headless web scraping
"""
import asyncio
from typing import Dict, List, Optional, Any
import re
import json


class BrowserTool:
    """Tool to scrape websites using headless Playwright browser"""
    
    def __init__(self):
        self.browser = None
        self.playwright = None
        self._initialized = False
    
    async def initialize(self):
        """Initialize Playwright browser"""
        if self._initialized:
            return
            
        try:
            from playwright.async_api import async_playwright
            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(
                headless=True,
                args=[
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-gpu'
                ]
            )
            self._initialized = True
            print("✅ Playwright browser initialized")
        except Exception as e:
            print(f"❌ Failed to initialize Playwright: {e}")
            raise
    
    async def close(self):
        """Close browser and cleanup"""
        if self.browser:
            await self.browser.close()
        if self.playwright:
            await self.playwright.stop()
        self._initialized = False
    
    async def scrape_page(self, url: str, wait_for_selector: Optional[str] = None) -> Dict[str, Any]:
        """
        Scrape a web page and extract content
        
        Args:
            url: URL to scrape
            wait_for_selector: Optional CSS selector to wait for before scraping
            
        Returns:
            Dictionary with page content, title, images, etc.
        """
        if not self._initialized:
            await self.initialize()
        
        # Try up to 3 times with different strategies
        strategies = [
            ("domcontentloaded", 30000),  # Fast strategy
            ("load", 45000),               # Medium strategy
            ("networkidle", 60000),        # Full strategy
        ]
        
        last_error = None
        
        for wait_strategy, timeout in strategies:
            page = await self.browser.new_page()
            
            try:
                # Set viewport
                await page.set_viewport_size({"width": 1920, "height": 1080})
                
                # Set user agent to avoid bot detection
                await page.set_extra_http_headers({
                    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
                    "Accept-Language": "en-US,en;q=0.5",
                })
                
                print(f"🌐 Trying to scrape {url} with strategy: {wait_strategy}, timeout: {timeout}ms")
                
                # Navigate to page with current strategy
                await page.goto(url, wait_until=wait_strategy, timeout=timeout)
                
                # Wait for specific selector if provided
                if wait_for_selector:
                    try:
                        await page.wait_for_selector(wait_for_selector, timeout=10000)
                    except:
                        pass  # Continue even if selector not found
                
                # Wait a bit for dynamic content
                await asyncio.sleep(3)
                
                # Scroll down to trigger lazy loading
                await page.evaluate("window.scrollTo(0, document.body.scrollHeight / 2)")
                await asyncio.sleep(1)
                await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                await asyncio.sleep(2)
                
                # Extract page data
                result = await self._extract_page_data(page)
                result["url"] = url
                result["scrape_strategy"] = wait_strategy
                
                # Check if we got meaningful content
                if result.get("title") or len(result.get("text_content", "")) > 500:
                    print(f"✅ Successfully scraped {url} with {wait_strategy}")
                    await page.close()
                    return result
                else:
                    print(f"⚠️ Got minimal content with {wait_strategy}, trying next strategy...")
                    await page.close()
                    continue
                
            except Exception as e:
                last_error = e
                print(f"⚠️ Strategy {wait_strategy} failed for {url}: {e}")
                await page.close()
                continue
        
        # All strategies failed
        print(f"❌ All scraping strategies failed for {url}: {last_error}")
        return {
            "url": url,
            "error": str(last_error) if last_error else "All strategies failed",
            "title": "",
            "text_content": "",
            "images": [],
            "links": []
        }
    
    async def _extract_page_data(self, page) -> Dict[str, Any]:
        """Extract various data from the page"""
        
        # Get page title
        title = await page.title()
        
        # Get all text content
        text_content = await page.evaluate("""
            () => {
                // Remove script and style elements
                const scripts = document.querySelectorAll('script, style, noscript');
                scripts.forEach(s => s.remove());
                
                // Get main content
                const main = document.querySelector('main, article, .content, #content, .main-content');
                if (main) return main.innerText;
                
                return document.body.innerText;
            }
        """)
        
        # Get all images
        images = await page.evaluate("""
            () => {
                const imgs = Array.from(document.querySelectorAll('img'));
                return imgs.map(img => ({
                    src: img.src,
                    alt: img.alt || '',
                    width: img.naturalWidth || 0,
                    height: img.naturalHeight || 0
                })).filter(img => img.src && img.width > 100 && img.height > 100);
            }
        """)
        
        # Get floor plan images specifically
        floor_plan_images = await page.evaluate("""
            () => {
                const keywords = ['floor', 'plan', 'layout', 'floorplan', 'unit', 'bhk', 'bedroom'];
                const imgs = Array.from(document.querySelectorAll('img'));
                
                return imgs.filter(img => {
                    const src = img.src.toLowerCase();
                    const alt = (img.alt || '').toLowerCase();
                    const parent = img.parentElement;
                    const parentText = parent ? parent.innerText.toLowerCase() : '';
                    
                    return keywords.some(kw => src.includes(kw) || alt.includes(kw) || parentText.includes(kw));
                }).map(img => ({
                    src: img.src,
                    alt: img.alt || '',
                    type: 'floor_plan'
                }));
            }
        """)
        
        # Get amenities section
        amenities = await page.evaluate("""
            () => {
                const amenityKeywords = ['amenity', 'amenities', 'facilities', 'features'];
                const sections = Array.from(document.querySelectorAll('section, div, ul'));
                
                for (const section of sections) {
                    const text = section.innerText.toLowerCase();
                    if (amenityKeywords.some(kw => text.includes(kw))) {
                        const items = section.querySelectorAll('li, span, p');
                        return Array.from(items).map(i => i.innerText.trim()).filter(t => t.length > 2 && t.length < 100);
                    }
                }
                return [];
            }
        """)
        
        # Get configuration/pricing section
        configurations = await page.evaluate("""
            () => {
                const configKeywords = ['bhk', 'bedroom', 'configuration', 'unit type', 'apartment type'];
                const text = document.body.innerText;
                
                // Find BHK configurations
                const bhkPattern = /(\d+(?:\.\d+)?)\s*bhk/gi;
                const matches = text.match(bhkPattern) || [];
                
                // Deduplicate and format
                const unique = [...new Set(matches.map(m => m.toUpperCase()))];
                return unique;
            }
        """)
        
        # Get project details
        project_details = await page.evaluate("""
            () => {
                const details = {};
                
                // Try to find RERA number
                const reraPattern = /rera\s*(?:no\.?|number|id)?\s*[:.]?\s*([A-Z0-9/-]+)/i;
                const reraMatch = document.body.innerText.match(reraPattern);
                if (reraMatch) details.rera = reraMatch[1];
                
                // Try to find total units
                const unitsPattern = /(\d+)\s*(?:total\s*)?units?/i;
                const unitsMatch = document.body.innerText.match(unitsPattern);
                if (unitsMatch) details.totalUnits = parseInt(unitsMatch[1]);
                
                // Try to find towers
                const towersPattern = /(\d+)\s*towers?/i;
                const towersMatch = document.body.innerText.match(towersPattern);
                if (towersMatch) details.towers = parseInt(towersMatch[1]);
                
                // Try to find floors
                const floorsPattern = /(\d+)\s*(?:floors?|storeys?)/i;
                const floorsMatch = document.body.innerText.match(floorsPattern);
                if (floorsMatch) details.floors = parseInt(floorsMatch[1]);
                
                // Try to find possession date
                const possessionPattern = /possession\s*(?:by|from|in|:)?\s*(\w+\s*\d{4})/i;
                const possessionMatch = document.body.innerText.match(possessionPattern);
                if (possessionMatch) details.possession = possessionMatch[1];
                
                return details;
            }
        """)
        
        # Get location/address
        location = await page.evaluate("""
            () => {
                const locationKeywords = ['location', 'address', 'located at', 'situated'];
                const cityKeywords = ['bangalore', 'bengaluru', 'mumbai', 'delhi', 'pune', 'chennai', 'hyderabad', 'kolkata', 'ahmedabad', 'gurgaon', 'noida'];
                
                const text = document.body.innerText;
                
                // Find city
                let city = '';
                for (const c of cityKeywords) {
                    if (text.toLowerCase().includes(c)) {
                        city = c.charAt(0).toUpperCase() + c.slice(1);
                        break;
                    }
                }
                
                // Try to find address
                const addressPattern = /(?:address|location|located)\s*[:.]?\s*([^.\\n]{20,150})/i;
                const addressMatch = text.match(addressPattern);
                
                return {
                    city: city,
                    address: addressMatch ? addressMatch[1].trim() : ''
                };
            }
        """)
        
        # Get all links
        links = await page.evaluate("""
            () => {
                const anchors = Array.from(document.querySelectorAll('a[href]'));
                return anchors.map(a => ({
                    href: a.href,
                    text: a.innerText.trim()
                })).filter(l => l.href.startsWith('http'));
            }
        """)
        
        return {
            "title": title,
            "text_content": text_content[:50000],  # Limit text size
            "images": images[:50],  # Limit images
            "floor_plan_images": floor_plan_images,
            "amenities": amenities[:50],
            "configurations": configurations,
            "project_details": project_details,
            "location": location,
            "links": links[:100]
        }
    
    async def take_screenshot(self, url: str, output_path: str) -> bool:
        """Take a screenshot of a webpage"""
        if not self._initialized:
            await self.initialize()
        
        page = await self.browser.new_page()
        
        try:
            await page.set_viewport_size({"width": 1920, "height": 1080})
            await page.goto(url, wait_until="domcontentloaded", timeout=30000)
            await page.screenshot(path=output_path, full_page=True)
            return True
        except Exception as e:
            print(f"Screenshot error: {e}")
            return False
        finally:
            await page.close()

    async def scrape_multiple_pages(self, base_url: str, max_subpages: int = 3) -> Dict[str, Any]:
        """
        Scrape main page and relevant subpages for more data
        """
        if not self._initialized:
            await self.initialize()
        
        # Scrape main page first
        main_data = await self.scrape_page(base_url)
        
        # Find relevant subpages
        subpage_keywords = ['floor-plan', 'floorplan', 'pricing', 'price', 'configuration', 'specifications', 'spec', 'unit-type', 'tower', 'about', 'overview']
        
        subpages_to_scrape = []
        for link in main_data.get("links", []):
            href = link.get("href", "").lower()
            text = link.get("text", "").lower()
            
            # Check if link is relevant
            for kw in subpage_keywords:
                if kw in href or kw in text:
                    if href.startswith(base_url) or href.startswith('/'):
                        full_url = href if href.startswith('http') else base_url.rstrip('/') + '/' + href.lstrip('/')
                        if full_url not in subpages_to_scrape and full_url != base_url:
                            subpages_to_scrape.append(full_url)
                            break
            
            if len(subpages_to_scrape) >= max_subpages:
                break
        
        # Scrape subpages
        all_content = main_data.get("text_content", "")
        all_images = list(main_data.get("images", []))
        all_floor_plans = list(main_data.get("floor_plan_images", []))
        all_amenities = list(main_data.get("amenities", []))
        
        for subpage_url in subpages_to_scrape:
            try:
                print(f"📄 Scraping subpage: {subpage_url}")
                subpage_data = await self.scrape_page(subpage_url)
                
                # Merge content
                all_content += "\n\n" + subpage_data.get("text_content", "")
                all_images.extend(subpage_data.get("images", []))
                all_floor_plans.extend(subpage_data.get("floor_plan_images", []))
                all_amenities.extend(subpage_data.get("amenities", []))
                
                # Merge project details
                for key, value in subpage_data.get("project_details", {}).items():
                    if value and not main_data.get("project_details", {}).get(key):
                        main_data.setdefault("project_details", {})[key] = value
                        
            except Exception as e:
                print(f"⚠️ Failed to scrape subpage {subpage_url}: {e}")
        
        # Update main data with merged content
        main_data["text_content"] = all_content[:100000]
        main_data["images"] = all_images[:100]
        main_data["floor_plan_images"] = all_floor_plans
        main_data["amenities"] = list(set(all_amenities))[:50]
        main_data["subpages_scraped"] = subpages_to_scrape
        
        return main_data


# Singleton instance
browser_tool = BrowserTool()
