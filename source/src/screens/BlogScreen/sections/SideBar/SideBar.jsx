// src/screens/Blog/sections/SideBar.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../../../api/apiService";

export const SideBar = () => {
  const [categories, setCategories] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const catRes = await api.get("/api/v1/categories");
        setCategories(catRes?.data?.data || []);
        const postRes = await api.get("/api/v1/posts");
        const posts = postRes?.data?.data || [];
        setRecentPosts(posts.slice(0, 3));
      } catch (err) {
        console.error("Sidebar load failed:", err);
      }
    })();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/blog/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <aside className="blog-sidebar">
      {/* === Search === */}
      <div className="search-2">
        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search..."
            className="search-box"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      {/* === Categories === */}
      <div className="categories">
        <h3>Categories</h3>
        <ul>
          {categories.length > 0 ? (
            categories.map((cat) => (
              <li key={cat.id} onClick={() => navigate(`/blog/category/${cat.slug}`)}>
                {cat.name}
              </li>
            ))
          ) : (
            <li>No categories found</li>
          )}
        </ul>
      </div>

      {/* === Recent Posts === */}
      <div className="recent-posts">
        <h3>Recent Posts</h3>
        {recentPosts.length > 0 ? (
          recentPosts.map((post) => (
            <div key={post.id} className="recent-post">
              <img
                src={post.image || "https://via.placeholder.com/80x60"}
                alt={post.name}
              />
              <div>
                <p>
                  {post.created_at
                    ? new Date(post.created_at).toLocaleDateString()
                    : ""}
                </p>
                <Link to={`/blog/${post.slug}`}>{post.name}</Link>
              </div>
            </div>
          ))
        ) : (
          <p>No recent posts</p>
        )}
      </div>
    </aside>
  );
};
