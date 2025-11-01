import React, { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { api } from "../../api/apiService"; // ✅ axios instance
import "./style.css";

export const BlogSearchScreen = () => {
  const location = useLocation();
  const [results, setResults] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // ✅ Get query term
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q") || "";
    setQuery(q);

    if (q.trim()) {
      fetchResults(q);
    }
  }, [location.search]);

  // ✅ Fetch search results
  const fetchResults = async (q) => {
    try {
      setLoading(true);
      const res = await api.get(`/api/v1/search?q=${encodeURIComponent(q)}`);
      const items = res?.data?.data?.items?.data || [];
      setResults(items);
    } catch (err) {
      console.error("Search failed:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="blog container">
      <h2 className="blog-heading">Search Results for “{query}”</h2>

      {loading ? (
        <p className="search-loading">Loading...</p>
      ) : results.length === 0 ? (
        <p className="no-results">No blog found.</p>
      ) : (
        <div className="blog-grid">
          {results.map((post) => (
            <article key={post.id} className="blog-card">
              <img
                src={
                  post.image
                    ? post.image.startsWith("http")
                      ? post.image
                      : `http://dgtech.fmt:6082/storage/${post.image}`
                    : "https://via.placeholder.com/400x250?text=No+Image"
                }
                alt={post.name}
                className="blog-img"
              />
              <div className="blog-content">
                <p className="blog-excerpt">{post.description}</p>
                <h3 className="blog-title">
                  <Link to={`/blog/${post.slug}`}>{post.name}</Link>
                </h3>
                <span className="blog-author">Admin</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
