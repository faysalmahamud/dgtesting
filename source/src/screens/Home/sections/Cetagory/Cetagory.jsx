import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EcommerceAPI } from "../../../../api/apiService";
import "./style.css";

export const Cetagory = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const BASE_URL = import.meta.env.VITE_API_URL || "http://dgtech.fmt:6082";

  useEffect(() => {
    (async () => {
      try {
        // ✅ Fetch all product categories
        const res = await EcommerceAPI.productCategories();
        const allCats = res?.data?.data || res?.data || [];

        // ✅ Filter featured and get latest 5
        const featured = allCats
          .filter((cat) => cat.is_featured)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 5);

        // ✅ Normalize category data and ensure image + product count
        const normalized = await Promise.all(
          featured.map(async (cat) => {
            let productsCount = cat.products_count || 0;

            // Fetch product count if missing
            if (!productsCount && cat.id) {
              try {
                const prodRes = await EcommerceAPI.categoryProducts(cat.id);
                const products = prodRes?.data?.data || [];
                productsCount = products.length;
              } catch {
                productsCount = 0;
              }
            }

            // ✅ Resolve image from multiple possible fields
            const image =
              cat.image_with_sizes?.origin ||
              (cat.icon_image
                ? `${BASE_URL}/storage/${cat.icon_image}`
                : "/assets/image/placeholder.png");

            return {
              id: cat.id,
              name: cat.name,
              slug: cat.slug,
              image,
              items: `${productsCount} Items`,
            };
          })
        );

        setCategories(normalized);
      } catch (err) {
        console.error("Failed to load categories:", err);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="loading">Loading categories...</p>;

  return (
    <section className="categories container">
      <h2 className="section-title">Shop by Category</h2>

      {categories.length === 0 ? (
        <p>No featured categories available.</p>
      ) : (
        <div className="categories-grid">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop/category/${cat.slug}`}
              className="category-card"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="category-img"
                loading="lazy"
                onError={(e) => {
                  e.target.src = "/assets/image/placeholder.png"; // ✅ fallback
                }}
              />
              <h3 className="category-name">{cat.name}</h3>
              <span className="category-items">{cat.items}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};
