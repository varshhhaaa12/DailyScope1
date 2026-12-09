from flask import Blueprint, request, jsonify
from app.services.news_service import NewsService, CATEGORIES

news_bp = Blueprint("news", __name__, url_prefix="/api/news")

@news_bp.route("/headlines", methods=["GET"])
def get_headlines():
    category = request.args.get("category")
    query = request.args.get("q")
    page = int(request.args.get("page", 1))
    page_size = int(request.args.get("page_size", 10))
    sort_by = request.args.get("sort_by", "publishedAt")

    result = NewsService.fetch_articles(
        category=category,
        query=query,
        page=page,
        page_size=page_size,
        sort_by=sort_by
    )
    return jsonify(result), 200

@news_bp.route("/categories", methods=["GET"])
def get_categories():
    categories_info = []
    for cat in CATEGORIES:
        # Get count of demo articles matching category as preview
        cat_articles = [a for a in NewsService.fetch_articles(category=cat, page_size=100)["articles"]]
        categories_info.append({
            "name": cat,
            "slug": cat.lower().replace(" ", "-"),
            "article_count": len(cat_articles)
        })

    return jsonify({
        "success": True,
        "categories": categories_info
    }), 200

@news_bp.route("/search", methods=["GET"])
def search_news():
    query = request.args.get("q", "").strip()
    category = request.args.get("category")
    page = int(request.args.get("page", 1))
    page_size = int(request.args.get("page_size", 10))

    if not query and not category:
        return jsonify({
            "success": True,
            "articles": [],
            "total_results": 0,
            "page": page,
            "message": "Enter search keywords or select a category."
        }), 200

    result = NewsService.fetch_articles(
        category=category,
        query=query,
        page=page,
        page_size=page_size
    )
    return jsonify(result), 200

@news_bp.route("/status", methods=["GET"])
def get_status():
    configured = NewsService.is_api_configured()
    return jsonify({
        "success": True,
        "api_configured": configured,
        "mode": "live" if configured else "curated_demo",
        "provider": "NewsAPI" if configured else "DailyScope Curated Current Affairs",
        "message": "Connected to live news provider." if configured else "Operating in curated educational demonstration mode."
    }), 200
