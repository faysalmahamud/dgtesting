// src/screens/Blog/sections/Blog.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/apiService";
import "./style.css";

export const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [categoryName, setCategoryName] = useState("Ecomik");

  useEffect(() => {
    (async () => {
      try {
        // 1️⃣ Get all categories
        const catRes = await api.get("/api/v1/categories");
        const categories = catRes?.data?.data || [];
        const featuredCategory = categories.find((c) => c.is_featured === 1);
        if (!featuredCategory) return;

        setCategoryName(featuredCategory.name);

        // 2️⃣ Fetch posts from featured category
        const postRes = await api.get(
          `/api/v1/posts?category=${featuredCategory.slug}`
        );

        const postsData = postRes?.data?.data || [];
        // 3️⃣ Limit to 3 posts
        setPosts(postsData.slice(0, 3));
      } catch (err) {
        console.error("Blog load failed:", err);
      }
    })();
  }, []);

  return (
    <section className="blog container">
      <h2 className="blog-heading">
        Current Articles From {categoryName || "Ecomik"}
      </h2>

      <div className="blog-grid fixed-three">
        {posts.map((post) => (
          <article key={post.id} className="blog-card">
            <img
              src={post.image || "https://via.placeholder.com/600x400"}
              alt={post.name}
              className="blog-img"
            />
            <div className="blog-content">
              <p className="blog-excerpt">{post.description}</p>
              <Link to={`/blog/${post.slug}`} className="blog-title">
                {post.name}
              </Link>
              <span className="blog-author">{post.author?.name || "Admin"}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
