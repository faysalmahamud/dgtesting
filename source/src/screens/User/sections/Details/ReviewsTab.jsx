import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EcommerceAPI } from "../../../../api/apiService";
import "./style.css";

export const ReviewsTab = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        setLoading(true);
        const res = await EcommerceAPI.reviews(); // ✅ existing API
        setReviews(res?.data?.data || []);
      } catch (err) {
        console.error("❌ Failed to load reviews:", err);
      } finally {
        setLoading(false);
      }
    };
    loadReviews();
  }, []);

  if (loading) return <p>Loading reviews...</p>;
  if (!reviews.length)
    return <p className="empty">You haven’t written any reviews yet.</p>;

  return (
    <div className="profile-card">
      <div className="card-header"><h3>My Reviews</h3></div>
      <div className="wishlist-table">
        <div className="wishlist-row wishlist-head">
          <div>Product</div><div>Rating</div><div>Comment</div><div>Date</div>
        </div>
        {reviews.map((r) => (
          <div className="wishlist-row" key={r.id}>
            <div>
              <Link to={`/product/${r.product?.slug || r.product_id}`}>
                {r.product?.name || `#${r.product_id}`}
              </Link>
            </div>
            <div>{"★".repeat(r.rating || 0) || "—"}</div>
            <div>{r.comment || r.content || "—"}</div>
            <div>{r.created_at?.split("T")[0] || "—"}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
