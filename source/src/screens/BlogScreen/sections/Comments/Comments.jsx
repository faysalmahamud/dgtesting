import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../../../api/apiService";
import "./style.css";

const Comments = ({ refreshKey }) => {
  const { slug } = useParams();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        // ✅ Adjust endpoint based on your backend
        const res = await api.get(`/api/v1/posts/${slug}/comments`);
        const data = res?.data?.data || [];
        setComments(data);
      } catch (err) {
        console.error("❌ Failed to fetch comments:", err);
        setComments([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug, refreshKey]);

  if (loading)
    return <p className="comments-loading">Loading comments...</p>;

  return (
    <div className="comments">
      <h3 className="comments-title">
        Comments ({comments.length})
      </h3>

      {comments.length === 0 ? (
        <p className="no-comments">No comments yet. Be the first!</p>
      ) : (
        comments.map((c) => (
          <div key={c.id} className="comment">
            <img
              className="avatar"
              alt={c.name || "User"}
              src={
                c.avatar ||
                "https://cdn-icons-png.flaticon.com/512/847/847969.png"
              }
            />
            <div className="comment-body">
              <div className="comment-meta">
                <span className="author">{c.name}</span>
                <span className="date">
                  {c.created_at
                    ? new Date(c.created_at).toLocaleDateString()
                    : "—"}
                </span>
              </div>
              <p className="text">{c.content || c.comment || "No text."}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Comments;
