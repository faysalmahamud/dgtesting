import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EcommerceAPI } from "../../api/apiService";
import "./style.css";

export const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [wishlistId, setWishlistId] = useState(localStorage.getItem("wishlist_id") || null);
  const [loading, setLoading] = useState(true);

  /* 🌀 Load Wishlist */
  const loadWishlist = async (id = wishlistId) => {
    if (!id) {
      console.warn("No wishlist ID found in localStorage.");
      setWishlist([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // ✅ Correct endpoint call
      const res = await EcommerceAPI.cwishlist(id);
      const itemsObj = res?.data?.data?.items || {};
      const items = Object.values(itemsObj);
      setWishlist(items);
    } catch (err) {
      console.error("❌ Error loading wishlist:", err.response?.data || err.message);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  /* ❌ Remove item */
  const handleRemove = async (productId) => {
    if (!wishlistId || !productId) return;
    try {
      await EcommerceAPI.cremoveWishlist(wishlistId, productId);
      setWishlist((prev) => prev.filter((item) => item.id !== productId));
    } catch (err) {
      console.error("❌ Error removing wishlist item:", err.response?.data || err.message);
    }
  };

  /* 🚀 Load once on mount */
  useEffect(() => {
    loadWishlist();
  }, [wishlistId]);

  /* 🧭 Render */
  if (loading) return <div className="wishlist-loading">Loading your wishlist...</div>;
  if (!wishlist.length)
    return (
      <div className="wishlist-empty">
        No items in wishlist.<br />
        <a href="/shop" className="continue-link">Continue Shopping →</a>
      </div>
    );

  return (
    <section className="wishlist-page">
      <div className="wishlist-container">
        <h1 className="wishlist-title">Product Wishlist</h1>

        <div className="wishlist-header">
          <span>
            {wishlist.length} Item{wishlist.length > 1 ? "s" : ""} in Wishlist
          </span>
          <a href="/shop" className="continue-link">
            Continue Shopping →
          </a>
        </div>

        <div className="wishlist-table">
          <div className="wishlist-row wishlist-head">
            <div>Image</div>
            <div>Name</div>
            <div>Category</div>
            <div>Price</div>
            <div>Action</div>
          </div>

          {wishlist.map((product) => (
            <div className="wishlist-row" key={product.id}>
              <div>
                <img
                  src={product.image_url || product.image || "/placeholder.png"}
                  alt={product.name}
                  className="wishlist-img"
                />
              </div>

              <div className="wishlist-name">
                <Link
                  to={`/product/${product.slug || product.id}`}
                  className="wishlist-link"
                  title={product.name}
                >
                  {product.name}
                </Link>
              </div>

              <div>{product.category?.name || "—"}</div>
              <div className="wishlist-price">
                {product.price_formatted || `$${product.price ?? "0.00"}`}
              </div>

              <div>
                <button
                  className="remove-btn"
                  onClick={() => handleRemove(product.id)}
                >
                  🗑 Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
