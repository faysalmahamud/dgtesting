// src/screens/Blog/BlogDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ContentAPI } from "../../api/apiService";
import Comments from "./sections/Comments/Comments";
import CommentsForm from "./sections/CommentsForm/CommentsForm";
import { SideBar } from "./sections/SideBar";
import "./style.css"; // unified stylesheet

export const BlogDetail = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;

  useEffect(() => {
    (async () => {
      try {
        const res = await ContentAPI.postBySlug(slug);
        let data = res?.data?.data;

        // Fix relative image paths
        if (data?.content) {
          data.content = data.content.replace(
            /src="\/(.*?)"/g,
            (_, path) => `src="${baseUrl}/${path}"`
          );
        }

        if (data?.image?.startsWith("/")) {
          data.image = `${baseUrl}${data.image}`;
        }

        setPost(data);
      } catch (err) {
        console.error("❌ Failed to fetch post:", err);
      }
    })();
  }, [slug]);

  if (!post) return <p>Loading...</p>;

  const shareUrl = window.location.href;
  const handleCommentAdded = () => setRefreshKey((prev) => prev + 1);

  return (
    <div className="blog-page blog-details">
      <div className="container">
        <div className="layout-row">
          {/* ====== LEFT: Blog Content ====== */}
          <div className="main-content">
            <div className="blog-content-details">
              <img
                className="detail-image"
                src={post.image}
                alt={post.name}
              />
              <h1>{post.name}</h1>
              <p className="meta">
                By Admin • {new Date(post.created_at).toLocaleDateString()}
              </p>

              <div
                className="content"
                dangerouslySetInnerHTML={{ __html: post.content }}
              ></div>
            </div>

            {/* ====== Share Section ====== */}
            <div className="details-footer">
              <div className="share">
                <span>Share this post:</span>
                <div className="socials">
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/733/733547.png"
                      alt="Facebook"
                      className="social-icon"
                    />
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/733/733561.png"
                      alt="LinkedIn"
                      className="social-icon"
                    />
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?url=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/733/733579.png"
                      alt="Twitter"
                      className="social-icon"
                    />
                  </a>
                  <a
                    href={`https://www.instagram.com/?url=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="https://cdn-icons-png.flaticon.com/512/733/733558.png"
                      alt="Instagram"
                      className="social-icon"
                    />
                  </a>
                </div>
              </div>

              {/* Comments Section */}
              <Comments refreshKey={refreshKey} />
              <CommentsForm onCommentAdded={handleCommentAdded} />
            </div>
          </div>

          {/* ====== RIGHT: Sidebar ====== */}
          <div className="blog-sidebar">
            <SideBar />
          </div>
        </div>
      </div>
    </div>
  );
};
