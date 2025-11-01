import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { EcommerceAPI } from "../../api/apiService";
import "./product-details.css";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { toast } from "react-toastify";

import { Description } from "./sections/Description";
import { RelatedProduct } from "./sections/RelatedProduct";
import { DeliveryOption } from "./sections/DeliveryOption";

export const ProductDetails = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
const { wishlistId, wishlistItems, addToWishlist, removeFromWishlist, refreshWishlist } =
  useWishlist();

const [inWishlist, setInWishlist] = useState(false);

  const { addToCart } = useCart();

  // 🧭 Fetch product + related
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await EcommerceAPI.productBySlug(slug);
        const data =
          res?.data?.data?.id
            ? res.data.data
            : res?.data?.id
            ? res.data
            : res?.data?.data || null;

        if (!data) throw new Error("Product not found in response.");
        setProduct(data);

        const relatedRes = await EcommerceAPI.productRelated(slug);
        setRelatedProducts(relatedRes?.data?.data || []);
      } catch (err) {
        console.error("❌ Product fetch failed:", err.response?.data || err.message);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

useEffect(() => {
  if (product?.id && wishlistItems?.length > 0) {
    const exists = wishlistItems.some((i) => i.id === product.id);
    setInWishlist(exists);
  }
}, [wishlistItems, product?.id]);

  // 🛒 Add to Cart
  const handleAddToCart = () => {
    if (!product?.id) return;
    addToCart(product.id, quantity);
    toast.success("Added to cart 🛒");
  };

const handleWishlistToggle = async () => {
  if (!product?.id) return;
  try {
    if (inWishlist) {
      await removeFromWishlist(product.id);
      toast.info("Removed from wishlist 🤍");
      setInWishlist(false);
    } else {
      await addToWishlist(product.id);
      toast.success("Added to wishlist ❤️");
      setInWishlist(true);
    }
  } catch (err) {
    console.error("Wishlist toggle error:", err);
    toast.error("Error updating wishlist");
  }
};



  if (loading)
    return (
      <div className="product-details container">
        <div className="loading">Loading product details...</div>
      </div>
    );

  if (!product)
    return (
      <div className="product-details container">
        <div className="not-found">
          <p>Product not found.</p>
          <Link to="/shop" className="btn-link">
            Back to shop
          </Link>
        </div>
      </div>
    );

  return (
    <div className="product-details container">
      <div className="product-main">
        {/* LEFT */}
        <div className="product-media">
          <img
            src={
              product.image_url ||
              product.image ||
              product?.images?.[0] ||
              "/placeholder.png"
            }
            alt={product.name}
            className="main-image"
          />
        </div>

        {/* RIGHT */}
        <div className="product-info">
          <p className="pd-category">
            <strong>Category:</strong>{" "}
            {product.category?.slug || product.categories?.length ? (
              <Link
                to={`/shop/category/${
                  product.category?.slug ||
                  product.categories?.[0]?.slug ||
                  product.category_data?.slug ||
                  product.category_slug ||
                  ""
                }`}
                className="category-link"
              >
                {product.category?.name ||
                  product.categories?.[0]?.name ||
                  product.category_data?.name ||
                  product.category_name ||
                  "—"}
              </Link>
            ) : (
              "—"
            )}
            <span className="divider">|</span>
            <strong>Brand:</strong>{" "}
            {product.brand?.name || product.brand_name || "—"}
          </p>

          <h1 className="pd-title">{product.name}</h1>
          <div className="pd-rating">
            ⭐ {product.rating ?? "—"}{" "}
            <span>({product.reviews_count ?? 25} Reviews)</span>
          </div>
          <div className="pd-price">
            {product.sale_price ? (
              <>
                <span className="price-sale">${product.sale_price}</span>
                <span className="price-old">${product.price}</span>
              </>
            ) : (
              <span>${product.price ?? "N/A"}</span>
            )}
          </div>

          <div className="pd-actions">
            <div className="quantity-control">
              <button
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                }
              />
              <button
                className="qty-btn"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>

            <button className="btn-primary" onClick={handleAddToCart}>
              🛒 Add to Cart
            </button>

            <button
              className={`btn-wishlist ${inWishlist ? "active" : ""}`}
              onClick={handleWishlistToggle}
              title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            >
              {inWishlist ? "❤️" : "🤍"}
            </button>
          </div>

          <DeliveryOption shipping={product.shipping} />
        </div>
      </div>

      <Description description={product.description} />
      <RelatedProduct products={relatedProducts} currentId={product.id} />
    </div>
  );
};
