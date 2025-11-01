import React, { useEffect, useState } from "react";
import { EcommerceAPI } from "../../../../api/apiService";
import { useCart } from "../../../../context/CartContext";
import "./style.css";

export const WishlistTab = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addToCart } = useCart(); // ✅ use addToCart from context

  const loadWishlist = async () => {
    const wishlistId = localStorage.getItem("wishlist_id");
    if (!wishlistId) return setWishlist([]);

    try {
      setLoading(true);
      const res = await EcommerceAPI.cwishlist(wishlistId);
      const itemsObj = res?.data?.data?.items || {};
      const items = Array.isArray(itemsObj) ? itemsObj : Object.values(itemsObj);
      setWishlist(items);
    } catch (err) {
      console.error("❌ Wishlist load failed:", err.response?.data || err.message);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId) => {
    const wishlistId = localStorage.getItem("wishlist_id");
    if (!wishlistId || !productId) return;
    if (!window.confirm("Remove this product from your wishlist?")) return;
    try {
      await EcommerceAPI.cremoveWishlist(wishlistId, productId);
      setWishlist((prev) => prev.filter((item) => item.id !== productId));
    } catch (err) {
      console.error("⚠️ Remove failed:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  if (loading) return <p className="wishlist-loading">Loading wishlist...</p>;

  if (!wishlist.length)
    return (
      <div className="wishlist-empty">
        <p>You have no products in your wishlist.</p>
        <a href="/shop" className="continue-link">
          Continue Shopping →
        </a>
      </div>
    );

  return (
    <section className="wishlist-tab">
      <h2 className="wishlist-title">My Wishlist</h2>
      <div className="wishlist-grid">
        {wishlist.map((item) => {
          const product = item.product || item;
          const image = product.image_url || product.image || "/no-image.png";
          const name = product.name || "Unnamed Product";
          const price =
            product.price_formatted ||
            (product.price ? `$${product.price}` : "N/A");

          return (
            <div className="wishlist-card" key={product.id}>
              <div className="wishlist-img-box">
                <img src={image} alt={name} />
              </div>

              <div className="wishlist-info">
                <h4 className="wishlist-name">{name}</h4>
                <p className="wishlist-price">{price}</p>

                <div className="wishlist-buttons">
                  <button
                    className="btn remove-btn"
                    onClick={() => handleRemove(product.id)}
                  >
                    🗑 Remove
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
