import os
import time
import hashlib
import requests
from typing import Dict, List, Any, Optional

CATEGORIES = [
    "National Affairs",
    "International Affairs",
    "Politics and Governance",
    "Economy and Finance",
    "Business",
    "Science and Technology",
    "Environment",
    "Sports"
]

CATEGORY_API_MAPPING = {
    "National Affairs": "general",
    "International Affairs": "world",
    "Politics and Governance": "politics",
    "Economy and Finance": "business",
    "Business": "business",
    "Science and Technology": "technology",
    "Environment": "science",
    "Sports": "sports"
}

# Educational demonstration articles representing real-world current affairs topics
DEMO_ARTICLES: List[Dict[str, Any]] = [
    {
        "id": "demo-1",
        "title": "ISRO Aditya-L1 Solar Mission Commences Primary Scientific Observations from Lagrange Point 1",
        "description": "India's dedicated solar observatory spacecraft Aditya-L1 begins sending continuous data and solar flare spectrograms to ground tracking stations.",
        "content": "The Indian Space Research Organisation announced that Aditya-L1 has successfully initiated continuous coronal and solar wind observations from its halo orbit around Sun-Earth L1.",
        "url": "https://www.isro.gov.in/Aditya_L1.html",
        "image_url": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800",
        "source": "ISRO Science Dispatch",
        "category": "Science and Technology",
        "published_at": "2026-10-27T08:30:00Z"
    },
    {
        "id": "demo-2",
        "title": "Reserve Bank of India Monetary Policy Committee Keeps Key Rates Stable to Anchor Inflation Expectations",
        "description": "The MPC unanimous resolution maintains the benchmark repo rate at 6.50% while emphasizing continued vigilance against food inflation impulses.",
        "content": "In its latest bi-monthly monetary policy statement, the Reserve Bank of India highlighted domestic macroeconomic resilience, industrial production momentum, and stable credit growth.",
        "url": "https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx",
        "image_url": "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800",
        "source": "Reserve Bank of India",
        "category": "Economy and Finance",
        "published_at": "2026-10-26T14:15:00Z"
    },
    {
        "id": "demo-3",
        "title": "Global Biodiversity Framework Progress: Countries Review 30x30 Conservation Benchmarks",
        "description": "Environment ministers and scientists assemble to evaluate national conservation pledges under the Kunming-Montreal Global Biodiversity Framework.",
        "content": "Delegates stressed the urgency of mobilizing international biodiversity financing and establishing protected marine corridors to meet the 30x30 target by 2030.",
        "url": "https://www.cbd.int/gbf",
        "image_url": "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800",
        "source": "UN Biodiversity Portal",
        "category": "Environment",
        "published_at": "2026-10-26T11:00:00Z"
    },
    {
        "id": "demo-4",
        "title": "South Africa Outlines Priority Agenda for Upcoming G20 Leadership Cycle",
        "description": "Focus areas include equitable energy transitions, African continent industrialization, critical minerals value chains, and multilateral reform.",
        "content": "Addressing diplomatic representatives, South African officials highlighted the continuation of the Global South developmental agenda initiated during recent presidencies.",
        "url": "https://www.g20.org",
        "image_url": "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800",
        "source": "Diplomatic Affairs Briefing",
        "category": "International Affairs",
        "published_at": "2026-10-25T16:45:00Z"
    },
    {
        "id": "demo-5",
        "title": "Supreme Court of India Reaffirms Citizens' Right to Clean Environment under Article 21",
        "description": "Constitutional bench judgment expands environmental jurisprudence, emphasizing state obligation to protect forest ecosystems and air quality.",
        "content": "The apex court observed that the right to a clean, healthy, and sustainable environment is an inseparable facet of the fundamental right to life under Article 21.",
        "url": "https://main.sci.gov.in",
        "image_url": "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800",
        "source": "Legal Reporter",
        "category": "Politics and Governance",
        "published_at": "2026-10-25T10:20:00Z"
    },
    {
        "id": "demo-6",
        "title": "National Semiconductor Mission: First Commercial Packaging & Fabrication Units Approach Commissioning",
        "description": "Government infrastructure support and production-linked incentives drive semiconductor fabrication facilities in Gujarat and Assam.",
        "content": "The India Semiconductor Mission (ISM) reported significant progress in construction of compound semiconductor packaging plants, promising indigenous microchip capability.",
        "url": "https://ism.gov.in",
        "image_url": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
        "source": "Ministry of Electronics & IT",
        "category": "National Affairs",
        "published_at": "2026-10-24T18:00:00Z"
    },
    {
        "id": "demo-7",
        "title": "Renewable Energy Capacity in India Crosses Historic 200 GW Milestone",
        "description": "Accelerated rooftop solar adoption and hybrid wind-solar tenders propel renewable power to over 45% of total installed generation capacity.",
        "content": "Ministry of New and Renewable Energy data shows solar power installations leading the growth, supported by the PM Surya Ghar Muft Bijli Yojana.",
        "url": "https://mnre.gov.in",
        "image_url": "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=800",
        "source": "Renewable Energy Bulletin",
        "category": "Environment",
        "published_at": "2026-10-24T13:30:00Z"
    },
    {
        "id": "demo-8",
        "title": "Fintech and Unified Payments Interface (UPI) Expand Cross-Border Linkages in Southeast Asia",
        "description": "Instant cross-border QR code settlements roll out in Singapore, UAE, and Mauritius, reducing remittance costs for travelers and migrant workers.",
        "content": "National Payments Corporation of India (NPCI International) signed bilateral agreements with Southeast Asian central banks for real-time fund transfers.",
        "url": "https://www.npci.org.in",
        "image_url": "https://images.unsplash.com/photo-1556742049-0a67e557224f?w=800",
        "source": "Financial Tech Review",
        "category": "Business",
        "published_at": "2026-10-23T15:10:00Z"
    },
    {
        "id": "demo-9",
        "title": "International Olympic Committee Finalizes New Sports Disciplines for Upcoming Olympiad",
        "description": "Cricket, squash, baseball/softball, and flag football officially approved for inclusion in the upcoming Olympic Games program.",
        "content": "The IOC Executive Board noted that the inclusion of T20 cricket and squash will substantially engage younger audiences in South Asia and global sporting communities.",
        "url": "https://olympics.com/ioc",
        "image_url": "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",
        "source": "World Sports Bureau",
        "category": "Sports",
        "published_at": "2026-10-23T09:40:00Z"
    },
    {
        "id": "demo-10",
        "title": "World Bank Logistics Performance Index: Strategic Port Modernization Boosts Trade Efficiencies",
        "description": "Sagarmala port development and dedicated freight corridors cut container turnaround time across major coastal hubs.",
        "content": "Key supply chain indicators highlight improved customs clearance automation and multimodal terminal logistics connecting hinterlands with export zones.",
        "url": "https://www.worldbank.org",
        "image_url": "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800",
        "source": "World Bank Logistics Insights",
        "category": "Economy and Finance",
        "published_at": "2026-10-22T17:20:00Z"
    },
    {
        "id": "demo-11",
        "title": "Artificial Intelligence in Healthcare: Generative Models Aid Rare Disease Diagnostics",
        "description": "Clinical trials demonstrate AI algorithms predicting protein folding anomalies and identifying novel therapeutic drug candidates.",
        "content": "A consortium of medical research institutes published findings showing deep learning architectures reducing diagnostic delays for rare metabolic conditions.",
        "url": "https://www.nature.com",
        "image_url": "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800",
        "source": "Science & Medicine Digest",
        "category": "Science and Technology",
        "published_at": "2026-10-22T12:00:00Z"
    },
    {
        "id": "demo-12",
        "title": "Election Commission of India Deploys New Technological Protocols for Transparent Polling",
        "description": "Upgraded VVPAT verification systems and webcasting at sensitive polling stations enhance voter confidence during state elections.",
        "content": "The Chief Election Commissioner briefed media on accessibility arrangements for elderly voters, home voting facilities, and rigorous election expenditure monitoring.",
        "url": "https://eci.gov.in",
        "image_url": "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=800",
        "source": "Democracy & Governance Desk",
        "category": "Politics and Governance",
        "published_at": "2026-10-21T16:00:00Z"
    }
]

# In-memory cache: key -> { 'timestamp': float, 'data': dict }
_NEWS_CACHE: Dict[str, Dict[str, Any]] = {}
CACHE_TTL_SECONDS = 600  # 10 minutes

class NewsService:
    @staticmethod
    def get_api_key() -> str:
        return os.getenv("NEWS_API_KEY", "").strip()

    @staticmethod
    def is_api_configured() -> bool:
        return bool(NewsService.get_api_key())

    @staticmethod
    def _generate_cache_key(category: Optional[str], query: Optional[str], page: int, page_size: int) -> str:
        raw = f"{category}:{query}:{page}:{page_size}"
        return hashlib.md5(raw.encode()).hexdigest()

    @classmethod
    def fetch_articles(
        cls,
        category: Optional[str] = None,
        query: Optional[str] = None,
        page: int = 1,
        page_size: int = 10,
        sort_by: str = "publishedAt"
    ) -> Dict[str, Any]:
        """
        Fetch news articles from live external API if API key is present.
        If no API key is provided, or external API fails, gracefully fallback
        to curated demonstration current-affairs headlines with clear demo indicator.
        """
        api_key = cls.get_api_key()
        cache_key = cls._generate_cache_key(category, query, page, page_size)

        # Check cache
        cached = _NEWS_CACHE.get(cache_key)
        if cached and (time.time() - cached["timestamp"] < CACHE_TTL_SECONDS):
            return cached["data"]

        # If live API key is available, attempt external API request
        if api_key:
            try:
                live_result = cls._fetch_live_newsapi(api_key, category, query, page, page_size, sort_by)
                if live_result:
                    _NEWS_CACHE[cache_key] = {"timestamp": time.time(), "data": live_result}
                    return live_result
            except Exception as e:
                # Log and fallback cleanly
                print(f"[NewsService] External News API error: {e}. Falling back to curated mode.")

        # Curated demonstration fallback
        demo_result = cls._filter_demo_articles(category, query, page, page_size)
        _NEWS_CACHE[cache_key] = {"timestamp": time.time(), "data": demo_result}
        return demo_result

    @classmethod
    def _fetch_live_newsapi(
        cls,
        api_key: str,
        category: Optional[str],
        query: Optional[str],
        page: int,
        page_size: int,
        sort_by: str
    ) -> Optional[Dict[str, Any]]:
        """Fetch headlines from NewsAPI.org and normalize."""
        endpoint = "https://newsapi.org/v2/top-headlines" if not query else "https://newsapi.org/v2/everything"
        params: Dict[str, Any] = {
            "apiKey": api_key,
            "page": page,
            "pageSize": min(page_size, 30),
            "language": "en"
        }

        if query:
            params["q"] = query
            params["sortBy"] = "publishedAt"
        else:
            api_cat = CATEGORY_API_MAPPING.get(category, "") if category else ""
            if api_cat:
                params["category"] = api_cat

        resp = requests.get(endpoint, params=params, timeout=6)
        if resp.status_code == 200:
            data = resp.json()
            raw_articles = data.get("articles", [])
            normalized = []
            for idx, a in enumerate(raw_articles):
                if not a.get("title") or a.get("title") == "[Removed]":
                    continue
                url = a.get("url", "")
                art_id = hashlib.md5(url.encode()).hexdigest() if url else f"live-{idx}"
                normalized.append({
                    "id": art_id,
                    "title": a.get("title", "Untitled Article"),
                    "description": a.get("description") or "",
                    "content": a.get("content") or "",
                    "url": url,
                    "image_url": a.get("urlToImage") or "",
                    "source": (a.get("source") or {}).get("name", "News Source"),
                    "category": category or "General",
                    "published_at": a.get("publishedAt", "")
                })

            return {
                "success": True,
                "is_demo_mode": False,
                "api_configured": True,
                "articles": normalized,
                "total_results": data.get("totalResults", len(normalized)),
                "page": page,
                "page_size": page_size,
                "message": "Live headlines retrieved from configured News API provider."
            }
        else:
            return None

    @classmethod
    def _filter_demo_articles(
        cls,
        category: Optional[str],
        query: Optional[str],
        page: int,
        page_size: int
    ) -> Dict[str, Any]:
        """Filter the curated educational articles pool by category and search keyword."""
        pool = list(DEMO_ARTICLES)

        # Filter by category
        if category and category.lower() != "all":
            pool = [
                a for a in pool
                if a["category"].lower() == category.lower()
            ]

        # Filter by search keyword
        if query:
            q_lower = query.lower().strip()
            pool = [
                a for a in pool
                if q_lower in a["title"].lower() or q_lower in a["description"].lower()
            ]

        total = len(pool)
        start = (page - 1) * page_size
        end = start + page_size
        sliced = pool[start:end]

        is_api_set = cls.is_api_configured()
        msg = (
            "Showing curated current affairs demonstration headlines. "
            "To connect live global feeds, configure NEWS_API_KEY in the backend environment."
            if not is_api_set else
            "External API returned no results or rate-limit reached. Displaying curated study headlines."
        )

        return {
            "success": True,
            "is_demo_mode": True,
            "api_configured": is_api_set,
            "articles": sliced,
            "total_results": total,
            "page": page,
            "page_size": page_size,
            "message": msg
        }
