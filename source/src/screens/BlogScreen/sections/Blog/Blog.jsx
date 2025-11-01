import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import blogData from "../../../../data/blogs.json";
import "./style.css";

export const Blog = () => {
  const [blogs, setBlogs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 4;

  useEffect(() => {
    setBlogs(blogData);
  }, []);

  // Pagination logic
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = blogs.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(blogs.length / postsPerPage);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="blog">
      {currentPosts.map((post) => (
        <div key={post.id} className="blog-card">
          <img className="blog-image" src={post.image} alt={post.title} />

          <div className="blog-content">
            <div className="blog-meta">
              By {post.author} • {new Date(post.date).toLocaleDateString()}
            </div>
            <h3 className="blog-title">
              <Link to={`/blog/${post.id}`}>{post.title}</Link>
            </h3>
            <p className="blog-excerpt">{post.excerpt}</p>
            <Link to={`/blog/${post.id}`} className="read-more">
              Read More →
            </Link>
          </div>
        </div>
      ))}

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Prev
        </button>

        {[...Array(totalPages)].map((_, idx) => (
          <button
            key={idx + 1}
            className={currentPage === idx + 1 ? "active" : ""}
            onClick={() => goToPage(idx + 1)}
          >
            {idx + 1}
          </button>
        ))}

        <button
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};
