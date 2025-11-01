// src/screens/Shop/sections/Card.jsx
import React from "react";
import { Link } from "react-router-dom";
import placeholder from "/assets/images/placeholder.jpg"; // ✅ fallback placeholder

export const Card = ({ product }) => {
  const baseURL = import.meta.env.VITE_API_BASE_URL || "http://dgtech.fmt:6082";

  // ✅ Build a safe image URL with fallback
  let imageUrl = placeholder;

  if (product?.image) {
    if (product.image.startsWith("http")) {
      imageUrl = product.image;
    } else {
      imageUrl = `${baseURL}${product.image.startsWith("/") ? "" : "/"}${product.image}`;
    }
  } else if (product?.image_url) {
    imageUrl = product.image_url;
  }

  return (
    <div className="product-card">
      <Link to={`/product/${product.slug}`} className="card-link">
        <div className="card-image">
          <img
            src={imageUrl}
            alt={product.name || "Product"}
            className="product-img"
            onError={(e) => {
              e.target.src = placeholder; // ✅ always show fallback if broken URL
            }}
          />
        </div>
        <div className="card-body">
          <h3 className="product-title">{product.name}</h3>
          <div className="product-meta">
            <span className="price">
              {product.sale_price
                ? `$${product.sale_price}`
                : `$${product.price || "0.00"}`}
            </span>
            <span className="rating">⭐ {product.rating || "4.5"}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};
