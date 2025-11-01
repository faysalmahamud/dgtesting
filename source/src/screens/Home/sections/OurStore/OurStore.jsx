import React, { useEffect, useState } from "react";
import { EcommerceAPI } from "../../../../api/apiService";
import { Link } from "react-router-dom";
import "./style.css";

export const OurStore = () => {
  const [categories] = useState([
    { key: "all", label: "All" },
    { key: "hot", label: "Hot sale" },
    { key: "trend", label: "Trend" },
    { key: "best", label: "Best Sale" },
  ]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        let res;
        switch (activeCategory) {
          case "hot":
            res = await EcommerceAPI.products(1, { is_hot: 1 });
            break;
          case "trend":
            res = await EcommerceAPI.products(1, { is_trending: 1 });
            break;
          case "best":
            res = await EcommerceAPI.products(1, { is_best_seller: 1 });
            break;
          default:
            res = await EcommerceAPI.products(1, {});
        }

        const items = res?.data?.data || res?.data || [];
        setProducts(items.slice(0, 8));
      } catch (err) {
        console.error("Failed to load products:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [activeCategory]);

  return (
    <section className="our-store container">
      {/* Header */}
      <div className="store-header">
        <h2 className="store-title">Our Store</h2>
        <div className="store-tabs">
          {categories.map((cat) => (
            <span
              key={cat.key}
              className={`tab ${activeCategory === cat.key ? "active" : ""}`}
              onClick={() => {
                setActiveCategory(cat.key);
                setLoading(true);
              }}
            >
              {cat.label}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="loading">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="no-products">No products available.</p>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <div className="product-card" key={product.id}>
              {/* Hover icons */}
              <div className="product-actions">
                <button className="action-btn">
                  <img src="/assets/icons/hcart.svg" alt="Lock" />
                </button>
                <button className="action-btn">
                  <img src="/assets/icons/heart.svg" alt="View" />
                </button>
                <button className="action-btn">
                  <img src="/assets/icons/eye.svg" alt="Wishlist" />
                </button>
              </div>

              {/* Product Image */}
              <div className="product-img">
                <img
                  src={
                    product.image?.url ||
                    product.image_url ||
                    product.image ||
                    "/assets/image/placeholder.png"
                  }
                  alt={product.name}
                  onError={(e) =>
                    (e.target.src = "/assets/image/placeholder.png")
                  }
                />
              </div>

              {/* Product Info */}
              <div className="product-info">
                <p className="product-title">{product.name}</p>
                <p className="product-price">
                  {product.price_formatted || `$${product.price || "0.00"}`}
                </p>
                <div className="product-review">
                  <div className="stars">
                    {[...Array(5)].map((_, i) => (
                      <img
                        key={i}
                        src="/assets/icons/star.svg"
                        alt="star"
                        className="star"
                      />
                    ))}
                  </div>
                  <span>({product.reviews_count || 25})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
