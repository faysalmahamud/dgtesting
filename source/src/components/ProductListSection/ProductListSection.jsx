// src/components/ProductListSection/ProductListSection.jsx
import React, { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { EcommerceAPI } from "../../api/apiService";
import "./ProductListSection.css";

export const ProductListSection = ({ type = "all" }) => {
  const { slug } = useParams();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [title, setTitle] = useState("Shop");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");

  // Parse query params (for search, filters)
  const parseFilters = () => {
    const sp = new URLSearchParams(location.search);
    return {
      q: sp.get("q") || "",
      color: sp.get("color") || "",
      size: sp.get("size") || "",
      min_price: sp.get("min_price") || "",
      max_price: sp.get("max_price") || "",
    };
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const filters = parseFilters();
        const params = {
          per_page: 12,
          sort: sort === "newest" ? "created_at_desc" : sort,
          ...filters,
        };

        let res;

        if (type === "category" && slug) {
          const catRes = await EcommerceAPI.productCategoryBySlug(slug);
          const cat = catRes?.data?.data;
          setTitle(cat?.name || slug);
          if (cat?.id) {
            res = await EcommerceAPI.categoryProducts(cat.id, page, params);
          }
        } else if (type === "tag" && slug) {
          setTitle(`Tag: ${slug}`);
          res = await EcommerceAPI.products(page, { ...params, tag: slug });
        } else if (type === "search") {
          setTitle(`Search results for "${filters.q}"`);
          res = await EcommerceAPI.products(page, params);
        } else {
          setTitle("All Products");
          res = await EcommerceAPI.products(page, params);
        }

        const data = res?.data?.data || [];
        setProducts(data);
        setMeta(res?.data?.meta || null);
      } catch (error) {
        console.error("❌ Product load failed:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug, page, sort, location.search, type]);

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <section className="shop-section">
      <div className="shop-header">
        <h2 className="shop-heading">{title}</h2>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="sort-dropdown"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
        </select>
      </div>

<div className="products-grid">
  {products.length > 0 ? (
    products.map((product) => {
      // Fallbacks for rating
      const rating =
        product.rating ||
        product.average_rating ||
        (product.reviews && product.reviews.length
          ? product.reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / product.reviews.length
          : 0);

      const reviewCount =
        product.review_count || (product.reviews ? product.reviews.length : 0);

      const stars = Math.round(rating * 2) / 2;

      return (
        <Link
          to={`/product/${product.slug}`}
          key={product.id}
          className="product-card"
        >
          <img
            src={
              product.image ||
              product.image_url ||
              (product.images && product.images[0]) ||
              "/assets/images/placeholder.jpg"
            }
            alt={product.name}
            className="product-img"
          />

          <div className="product-content">
            <h3 className="product-title">{product.name}</h3>

            {/* ⭐ Dynamic Rating */}
            <div className="rating">
              {[1, 2, 3, 4, 5].map((i) => (
                <span
                  key={i}
                  className={`star ${stars >= i ? "filled" : stars + 0.5 === i ? "half" : ""}`}
                >
                  ★
                </span>
              ))}
              <span className="rating-count">({reviewCount})</span>
            </div>

            {product.price && (
              <p className="price">${parseFloat(product.price).toFixed(2)}</p>
            )}
          </div>
        </Link>
      );
    })
  ) : (
    <div className="no-products">
      <img
        src="/assets/images/empty-state.png"
        alt="No products"
        className="no-products-img"
        onError={(e) => (e.target.style.display = "none")}
      />
      <h3>No products found</h3>
      <p>
        We couldn’t find any items in this category. Try adjusting your filters
        or explore other collections.
      </p>
      <Link to="/shop" className="btn-back">
        Browse All Products
      </Link>
    </div>
  )}
</div>



      {meta?.last_page > 1 && (
        <div className="pagination">
          {Array.from({ length: meta.last_page }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={page === i + 1 ? "active" : ""}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
