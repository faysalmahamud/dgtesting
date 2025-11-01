// src/components/BlogListSection/BlogListSection.jsx
import React, { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { api } from "../../api/apiService";
import "./BlogListSection.css";

export const BlogListSection = ({ type = "all" }) => {
  const { slug } = useParams();
  const location = useLocation();

  const [title, setTitle] = useState("Our Blog");
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        // 1️⃣ Fetch all posts (with pagination)
        const res = await api.get(`/api/v1/posts?page=${page}`);
        const allPosts = res?.data?.data || [];

        // 2️⃣ Filter posts by category or tag
        let filteredPosts = allPosts;
        if (type === "category") {
          filteredPosts = allPosts.filter((p) =>
            p.categories?.some((c) => c.slug === slug)
          );
        } else if (type === "tag") {
          filteredPosts = allPosts.filter((p) =>
            p.tags?.some((t) => t.slug === slug)
          );
        }

        // 3️⃣ Get title
        let derivedTitle = "Our Blog";
        if (type === "category") {
          derivedTitle =
            filteredPosts[0]?.categories?.find((c) => c.slug === slug)?.name ||
            slug;
        } else if (type === "tag") {
          derivedTitle =
            filteredPosts[0]?.tags?.find((t) => t.slug === slug)?.name || slug;
        }

        setTitle(derivedTitle);
        setPosts(filteredPosts);
        setMeta(res?.data?.meta || null);
      } catch (error) {
        console.error("Blog load failed:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug, page, type, location.pathname]);

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <section className="blog container">
      <h2 className="blog-heading">
        {type === "all"
          ? "Our Latest Articles"
          : `Articles From ${title || slug}`}
      </h2>

      <div className="blog-grid blog-grid-3col">
        {posts.length > 0 ? (
          posts.map((post) => (
            <article key={post.id} className="blog-card">
              <img src={post.image} alt={post.name} className="blog-img" />
              <div className="blog-content">
                <p className="blog-excerpt">{post.description}</p>
                <h3 className="blog-title">
                  <Link to={`/blog/${post.slug}`}>{post.name}</Link>
                </h3>
                <span className="blog-author">Admin</span>
              </div>
            </article>
          ))
        ) : (
          <p>No posts found.</p>
        )}
      </div>

      {meta?.last_page > 1 && (
        <div className="pagination">
          {Array.from({ length: meta.last_page }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={page === i + 1 ? "active" : ""}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
