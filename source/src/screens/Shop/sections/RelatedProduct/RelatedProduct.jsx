import React from "react";
import { Link } from "react-router-dom";
import "./style.css";

export const RelatedProduct = ({ products = [], currentId }) => {
  const related = (products || []).filter((p) => p.id !== currentId).slice(0, 4);

  if (!related.length) return null;

  return (
    <section className="pd-related">
      <h3>Related Products</h3>
      <div className="related-grid">
        {related.map((p) => (
          <Link to={`/product/${p.slug || p.id}`} key={p.id} className="related-card">
            <img
              src={
                p.image ||
                p.image_url ||
                (p.images?.length ? p.images[0] : "/assets/images/placeholder.jpg")
              }
              alt={p.name || p.title}
              onError={(e) => (e.target.src = "/assets/images/placeholder.jpg")}
            />
            <div className="related-title">{p.name || p.title}</div>
            {p.price && <div className="related-price">${p.price}</div>}
          </Link>
        ))}
      </div>
    </section>
  );
};
