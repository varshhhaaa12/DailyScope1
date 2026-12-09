import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { newsService } from '../services/newsService';
import CategoryCard from '../components/CategoryCard';
import NewsCard from '../components/NewsCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Categories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingArticles, setLoadingArticles] = useState(false);
  const [catSearch, setCatSearch] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoadingCats(true);
      const data = await newsService.getCategories();
      if (data.success) {
        setCategories(data.categories);
        if (data.categories.length > 0) {
          selectCategory(data.categories[0].name);
        }
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setLoadingCats(false);
    }
  };

  const selectCategory = async (catName) => {
    setSelectedCategory(catName);
    try {
      setLoadingArticles(true);
      const data = await newsService.getHeadlines({ category: catName, page_size: 6 });
      if (data.success) {
        setArticles(data.articles || []);
      }
    } catch (err) {
      console.error('Failed to load category articles:', err);
    } finally {
      setLoadingArticles(false);
    }
  };

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(catSearch.toLowerCase())
  );

  if (loadingCats) {
    return <LoadingSpinner message="Loading syllabus categories..." />;
  }

  return (
    <div className="categories-page pb-5">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">News Categories & Topic Domains</h3>
        <p className="text-secondary small mb-0">
          Explore specialized current affairs pillars aligned with competitive examination syllabi.
        </p>
      </div>

      {/* Categories Search Bar */}
      <div className="mb-4">
        <div className="position-relative" style={{ maxWidth: 360 }}>
          <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
          <input
            type="text"
            className="form-control ds-input ps-5"
            placeholder="Filter categories..."
            value={catSearch}
            onChange={(e) => setCatSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Category Cards Grid */}
      <div className="row g-3 mb-5">
        {filteredCategories.map((cat) => (
          <div key={cat.name} className="col-12 col-sm-6 col-lg-3">
            <CategoryCard
              category={cat}
              isSelected={selectedCategory === cat.name}
              onClick={() => selectCategory(cat.name)}
            />
          </div>
        ))}
      </div>

      {/* Selected Category Articles Section */}
      {selectedCategory && (
        <div className="pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-primary px-2 py-1 rounded-2">Active Topic</span>
                <h4 className="fw-bold mb-0">{selectedCategory}</h4>
              </div>
              <p className="text-secondary small mt-1 mb-0">
                Latest verified developments and analytical headlines in this domain.
              </p>
            </div>

            <button
              onClick={() => navigate(`/news?category=${encodeURIComponent(selectedCategory)}`)}
              className="btn btn-sm btn-outline-primary"
            >
              View All In Feed <i className="bi bi-arrow-right ms-1"></i>
            </button>
          </div>

          {loadingArticles ? (
            <LoadingSpinner message={`Loading articles for ${selectedCategory}...`} />
          ) : articles.length === 0 ? (
            <div className="card ds-card p-4 text-center text-muted small">
              No articles currently indexed for {selectedCategory}.
            </div>
          ) : (
            <div className="row g-4">
              {articles.map((article) => (
                <div key={article.id} className="col-md-6 col-lg-4">
                  <NewsCard article={article} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
