import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EcommerceAPI } from "../../../../api/apiService";
import "./style.css";

export const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await EcommerceAPI.products(1, { is_featured: 1 });
        const items = res?.data?.data || res?.data || [];
        setProducts(items.slice(0, 8));
      } catch (err) {
        console.error("Failed to load featured products:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="loading">Loading featured products...</p>;

  return (
    <section className="featured-products container">
      <h2 className="section-title">Featured Products</h2>

      {products.length === 0 ? (
        <p>No featured products found.</p>
      ) : (
        <div className="products-grid">
          {products.map((item, idx) => {
            const rating = Number(item.reviews_avg || item.rating || 0);
            const reviewsCount = item.reviews_count || 0;

            return (
              <Link
                to={`/product/${item.slug}`}
                key={item.id}
                className={`product-card ${idx === 0 ? "first" : ""}`}
              >
                {/* Wishlist / Quickview Icons */}
                <div className="card-icons">
                  <button className="icon-btn">
                    <img src="/assets/icons/cart.svg" alt="Lock" />
                  </button>
                  <button className="icon-btn">
                    <img src="/assets/icons/eye.svg" alt="View" />
                  </button>
                  <button className="icon-btn">
                    <img src="/assets/icons/heart.svg" alt="Wishlist" />
                  </button>
                </div>

                <div className="product-img">
                  <img
                    src={
                      item.image?.url ||
                      item.image_url ||
                      "/assets/image/placeholder.png"
                    }
                    alt={item.name}
                    loading="lazy"
                    onError={(e) =>
                      (e.target.src = "/assets/image/placeholder.png")
                    }
                  />
                </div>

                <div className="product-info">
                  <h3 className="title">{item.name}</h3>
                  <p className="price">
                    {item.price_formatted || `$${item.price || "0.00"}`}
                  </p>
                  <div className="reviews">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <img
                        key={i}
                        src={
                          i < Math.round(rating)
                            ? "/assets/icons/star.svg"
                            : "/assets/icons/star.svg"
                        }
                        alt="star"
                        className="star"
                      />
                    ))}
                    <span>({reviewsCount})</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};
