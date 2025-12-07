"""
Search tool for finding apartment websites using multiple search engines
"""
import httpx
from typing import Dict, List, Optional
import os
import re
import json
from urllib.parse import urlparse, quote_plus


class SearchTool:
    """Tool to search for apartment websites using multiple sources"""
    
    def __init__(self):
        self.user_agent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "AIzaSyB9h4_NtnPqGHDaz9ul541Iz4kIlKCjxSE")
    
    def is_valid_url(self, text: str) -> bool:
        """Check if the input is a valid URL"""
        try:
            result = urlparse(text)
            return all([result.scheme in ['http', 'https'], result.netloc])
        except:
            return False
    
    async def search_duckduckgo(self, query: str, max_results: int = 5) -> List[Dict]:
        """Search using DuckDuckGo HTML version (no API key needed)"""
        search_url = "https://html.duckduckgo.com/html/"
        
        async with httpx.AsyncClient(timeout=30.0, verify=False, http2=True) as client:
            try:
                response = await client.post(
                    search_url,
                    data={"q": query},
                    headers={
                        "User-Agent": self.user_agent,
                        "Accept": "text/html",
                    }
                )
                response.raise_for_status()
                results = self._parse_duckduckgo_results(response.text, max_results)
                print(f"🦆 DuckDuckGo: {len(results)} results")
                return results
            except Exception as e:
                print(f"❌ DuckDuckGo error: {e}")
                return []
    
    async def search_google_scrape(self, query: str, max_results: int = 5) -> List[Dict]:
        """Search using Google (scraping fallback)"""
        search_url = f"https://www.google.com/search?q={quote_plus(query)}&num={max_results}"
        
        async with httpx.AsyncClient(timeout=30.0, verify=False, http2=True) as client:
            try:
                response = await client.get(
                    search_url,
                    headers={
                        "User-Agent": self.user_agent,
                        "Accept": "text/html,application/xhtml+xml",
                        "Accept-Language": "en-US,en;q=0.9",
                    }
                )
                response.raise_for_status()
                results = self._parse_google_results(response.text, max_results)
                print(f"🔍 Google: {len(results)} results")
                return results
            except Exception as e:
                print(f"❌ Google scrape error: {e}")
                return []
    
    async def search_with_gemini(self, query: str) -> List[Dict]:
        """Use Gemini AI to suggest relevant URLs (grounding)"""
        try:
            import google.generativeai as genai
            genai.configure(api_key=self.gemini_api_key)
            
            # Use available model
            try:
                model = genai.GenerativeModel("gemini-2.0-flash")
            except:
                try:
                    model = genai.GenerativeModel("gemini-1.5-pro")
                except:
                    model = genai.GenerativeModel("gemini-pro")
            
            prompt = f"""Find the most relevant official website URL for this real estate project in India:
"{query}"

Return a JSON array with up to 3 URLs in this format:
[{{"title": "Project Name - Official", "url": "https://...", "snippet": "Brief description"}}]

Focus on:
1. Official builder/developer website
2. Popular property portals (99acres.com, housing.com, magicbricks.com)
3. Any dedicated project microsites

Return ONLY valid JSON array, no other text."""

            response = model.generate_content(prompt)
            response_text = response.text.strip()
            
            # Clean markdown if present
            if response_text.startswith("```"):
                response_text = re.sub(r'^```(?:json)?\n?', '', response_text)
                response_text = re.sub(r'\n?```$', '', response_text)
            
            results = json.loads(response_text)
            print(f"🤖 Gemini suggested: {len(results)} URLs")
            return results
        except Exception as e:
            print(f"⚠️ Gemini search suggestion failed: {e}")
            return []
    
    def _parse_duckduckgo_results(self, html: str, max_results: int) -> List[Dict]:
        """Parse DuckDuckGo HTML search results"""
        results = []
        
        link_pattern = r'<a[^>]*class="result__a"[^>]*href="([^"]*)"[^>]*>(.*?)</a>'
        snippet_pattern = r'<a[^>]*class="result__snippet"[^>]*>(.*?)</a>'
        
        links = re.findall(link_pattern, html, re.IGNORECASE | re.DOTALL)
        snippets = re.findall(snippet_pattern, html, re.IGNORECASE | re.DOTALL)
        
        for i, (url, title) in enumerate(links[:max_results]):
            clean_title = re.sub(r'<[^>]+>', '', title).strip()
            result = {
                "title": clean_title,
                "url": url,
                "snippet": re.sub(r'<[^>]+>', '', snippets[i]).strip() if i < len(snippets) else "",
                "source": "duckduckgo"
            }
            results.append(result)
        
        return results
    
    def _parse_google_results(self, html: str, max_results: int) -> List[Dict]:
        """Parse Google HTML search results"""
        results = []
        
        # Google result patterns
        link_pattern = r'<a href="(https?://[^"]+)"[^>]*><h3[^>]*>(.*?)</h3>'
        
        matches = re.findall(link_pattern, html, re.IGNORECASE | re.DOTALL)
        
        for url, title in matches[:max_results]:
            # Skip Google's own pages
            if 'google.com' in url or 'youtube.com' in url:
                continue
            clean_title = re.sub(r'<[^>]+>', '', title).strip()
            result = {
                "title": clean_title,
                "url": url,
                "snippet": "",
                "source": "google"
            }
            results.append(result)
        
        return results
    
    async def search(self, query: str, max_results: int = 5) -> List[Dict]:
        """
        Main search method - searches using multiple sources
        If the query is a URL, returns it directly.
        """
        # Check if the query is a direct URL
        if self.is_valid_url(query):
            print(f"📎 Direct URL provided: {query}")
            return [{
                "title": "Direct URL",
                "url": query,
                "snippet": "User provided URL directly",
                "source": "direct"
            }]
        
        all_results = []
        seen_urls = set()
        
        # 1. First try Gemini for smart suggestions
        print(f"🔍 Multi-source search for: {query}")
        gemini_results = await self.search_with_gemini(query)
        for r in gemini_results:
            url = r.get("url", "")
            if url and url not in seen_urls:
                seen_urls.add(url)
                all_results.append(r)
        
        # 2. Try DuckDuckGo with enhanced query
        enhanced_query = f"{query} official website real estate India"
        ddg_results = await self.search_duckduckgo(enhanced_query, max_results)
        for r in ddg_results:
            url = r.get("url", "")
            if url and url not in seen_urls:
                seen_urls.add(url)
                all_results.append(r)
        
        # 3. Fallback to Google scrape if not enough results
        if len(all_results) < 3:
            google_results = await self.search_google_scrape(query, max_results)
            for r in google_results:
                url = r.get("url", "")
                if url and url not in seen_urls:
                    seen_urls.add(url)
                    all_results.append(r)
        
        print(f"📊 Total unique results: {len(all_results)}")
        return all_results[:max_results]
    
    def get_best_url(self, results: List[Dict], query: str) -> Optional[str]:
        """
        Get the most relevant URL from search results
        Prioritizes official websites over property portals (portals often block scrapers)
        IMPORTANT: Validates that the result actually matches the query
        """
        if not results:
            print("⚠️ No search results to select from")
            return None
        
        # If direct URL was provided, return it
        if len(results) == 1 and results[0].get("source") == "direct":
            return results[0].get("url")
        
        query_lower = query.lower()
        query_words = query_lower.split()
        
        # Extract project name words (significant words only)
        stop_words = {'the', 'and', 'for', 'in', 'at', 'by', 'on', 'apartment', 'apartments', 
                      'flat', 'flats', 'bangalore', 'mumbai', 'delhi', 'pune', 'hyderabad',
                      'chennai', 'kolkata', 'india', 'project', 'real', 'estate'}
        project_words = [w for w in query_words if len(w) > 2 and w not in stop_words][:4]
        
        print(f"🔎 Looking for keywords: {project_words}")
        
        # Official builder domains (HIGHEST priority - these are easy to scrape)
        official_builder_domains = [
            "sobha.com", "sobhabangalore.in", "sobhainfra.com", "sobhaltd.com",
            "prestige.co.in", "prestigeconstructions.com", "prestigegroup.in", "prestigegroups.com",
            "brigade.com", "brigadegroup.com",
            "godrejproperties.com", "godrej.com",
            "dlf.in", "dlfinfo.com",
            "lodhagroup.in", "lodha.com",
            "mahindralifespaces.com",
            "puravankara.com", "puravankarainfra.com",
            "embassy.in", "embassygroup.in",
            "salarpuria.com", "salarpuriasattva.com",
            "tata.com", "tatahousing.in",
            "rohanbuilders.com",
            "mantri.in", "mantridevelopers.in",
            "koltepatil.com",
            "shapoorji.in",
            "l&t.com", "lntrealty.com",
            # Project-specific microsites often work well
            "lakesidehabitat.com", "prestigelakeside.com",
        ]
        
        # Property portals (LOWER priority - often block scrapers)
        portal_domains = [
            "99acres.com",
            "housing.com",
            "magicbricks.com", 
            "squareyards.com",
            "nobroker.in",
            "commonfloor.com",
            "makaan.com",
            "proptiger.com",
        ]
        
        # Score each result
        scored_results = []
        for result in results:
            url = result.get("url", "").lower()
            title = result.get("title", "").lower()
            snippet = result.get("snippet", "").lower()
            score = 0
            keyword_matches = 0
            
            # Check if project words are in URL (high score)
            for word in project_words:
                if word in url:
                    score += 50
                    keyword_matches += 1
            
            # Check if project words are in title (medium score)
            for word in project_words:
                if word in title:
                    score += 30
                    keyword_matches += 1
            
            # Check if project words are in snippet
            for word in project_words:
                if word in snippet:
                    score += 10
                    keyword_matches += 1
            
            # CRITICAL: Penalize results that don't match any keyword
            if keyword_matches == 0:
                score -= 100  # Heavy penalty for no keyword match
            
            # HIGH BONUS for official builder domains (easy to scrape)
            is_official = False
            for domain in official_builder_domains:
                if domain in url:
                    score += 80  # Much higher priority for official sites
                    is_official = True
                    break
            
            # LOWER score for property portals (often have anti-bot protection)
            if not is_official:
                for domain in portal_domains:
                    if domain in url:
                        score -= 20  # Penalty for portal sites
                        break
            
            # Bonus for "official" in title
            if "official" in title:
                score += 40
            
            # Penalty for generic pages
            if any(x in url for x in ['/search', '/listing', 'results', 'page=', 'category', '/buy/', '/rent/']):
                score -= 30
            
            # Penalty for 404 or error pages
            if any(x in title.lower() or x in snippet.lower() for x in ['404', 'not found', 'error', 'page not found']):
                score -= 100
            
            # Bonus for Gemini suggestions
            if result.get("source") == "gemini":
                score += 20
            
            # Only consider results with positive scores
            if score > 0:
                scored_results.append((score, keyword_matches, result))
                print(f"   📌 Score {score} (keywords: {keyword_matches}): {url[:70]}...")
        
        # Sort by score, then by keyword matches
        scored_results.sort(key=lambda x: (x[0], x[1]), reverse=True)
        
        if scored_results and scored_results[0][0] > 0:
            best = scored_results[0][2]
            print(f"✅ Best URL (score {scored_results[0][0]}, keywords: {scored_results[0][1]}): {best.get('url')}")
            return best.get("url")
        
        # If no good match, return None to indicate search failed
        print("⚠️ No relevant results found matching the query keywords")
        return None


# Singleton instance
search_tool = SearchTool()
