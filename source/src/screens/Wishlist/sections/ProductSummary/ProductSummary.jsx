import React, { useEffect, useState } from "react";
import { EcommerceAPI } from "../../../../api/apiService";
import "./style.css";

export const ProductSummary = () => {
  const [wishlist, setWishlist] = useState([]);
  const [wishlistId, setWishlistId] = useState(
    localStorage.getItem("wishlist_id") || null
  );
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
      const res = await EcommerceAPI.cwishlist(id); // ✅ must pass wishlistId
      const itemsObj = res?.data?.data?.items || {};
      const items = Object.values(itemsObj); // ✅ convert object to array
      setWishlist(items);
    } catch (err) {
      console.error("Error loading wishlist:", err.response?.data || err.message);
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
      console.error("Error removing wishlist item:", err.response?.data || err.message);
    }
  };

  /* 🚀 Load once on mount */
  useEffect(() => {
    loadWishlist();
  }, [wishlistId]);

  /* 🧭 Render */
  if (loading)
    return <div className="wishlist-loading">Loading your wishlist...</div>;

  if (!wishlist.length)
    return <div className="wishlist-empty">No items in your wishlist.</div>;

  return (
    <section className="wishlist-page">
      <div className="container">
        <h1 className="wishlist-title">Product Wishlist</h1>

        <div className="wishlist-header">
          <p>
            <strong>{wishlist.length}</strong> Item
            {wishlist.length > 1 ? "s" : ""} in Wishlist
          </p>
          <a href="/shop" className="continue-link">
            Continue Shopping →
          </a>
        </div>

        <div className="wishlist-table">
          <div className="wishlist-row wishlist-head">
            <div className="wishlist-col image">Image</div>
            <div className="wishlist-col name">Name</div>
            <div className="wishlist-col type">Type</div>
            <div className="wishlist-col price">Price</div>
            <div className="wishlist-col action">Action</div>
          </div>

          {wishlist.map((product) => (
            <div className="wishlist-row" key={product.id}>
              <div className="wishlist-col image">
                <img
                  src={product.image_url || product.image || "/placeholder.png"}
                  alt={product.name}
                />
              </div>
              <div className="wishlist-col name">{product.name}</div>
              <div className="wishlist-col type">
                {product.category?.name || "—"}
              </div>
              <div className="wishlist-col price">
                {product.price_formatted || `$${product.price ?? "0.00"}`}
              </div>
              <div className="wishlist-col action">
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
