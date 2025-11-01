import React, { useMemo, useState } from "react";
import { useCart } from "../../../../context/CartContext";
import "./style.css";

const apiBase = import.meta.env.VITE_API_BASE_URL || "";

// ✅ Builds image URLs robustly for Botble storage paths
const buildImageCandidates = (item) => {
  const list = [];
  const raw =
    item.image_url ||
    item.image ||
    item?.cart_options?.image ||
    item?.options?.image_url ||
    item?.options?.image;

  if (raw && /^https?:\/\//i.test(raw)) list.push(raw);
  if (raw && typeof raw === "string" && raw.startsWith("/"))
    list.push(`${apiBase}${raw}`);
  if (raw && typeof raw === "string" && !raw.startsWith("/") && !/^https?:\/\//i.test(raw)) {
    if (apiBase) {
      list.push(`${apiBase}/storage/${raw}`);
      list.push(`${apiBase}/images/${raw}`);
    }
    list.push(`/storage/${raw}`);
    list.push(`/images/${raw}`);
  }
  if (item.thumbnail_url) list.push(item.thumbnail_url);
  return list.filter(Boolean);
};

const SafeImage = ({ item, alt, className }) => {
  const sources = useMemo(() => buildImageCandidates(item), [item]);
  const [i, setI] = useState(0);
  const src = sources[i];

  if (!src) {
    return (
      <img
        className={className}
        alt={alt || ""}
        src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
      />
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt || ""}
      onError={() => setI((n) => Math.min(n + 1, sources.length))}
    />
  );
};

// ✅ Main Component
export const ProductSummary = ({ cart }) => {
  const [coupon, setCoupon] = useState("");
  const {
    updateCartItem,
    removeCartItem,
    applyCoupon,
    removeCoupon,
    loading,
  } = useCart();

  const items = Object.values(cart?.cart_items || {});

  // ✅ Quantity change handler — sends product_id + qty
  const handleQuantityChange = (productId, currentQty, type) => {
    const newQty = type === "inc" ? currentQty + 1 : Math.max(1, currentQty - 1);
    updateCartItem(productId, newQty);
  };

  // ✅ Apply coupon
  const handleApplyCoupon = async () => {
    const code = coupon.trim();
    if (!code) return alert("Please enter a coupon code.");
    await applyCoupon(code);
    setCoupon("");
  };

  return (
    <div className="product-summary">
      {/* Header */}
      <div className="heading">
        <div className="text-wrapper-15">{items.length} Items in Cart</div>
        <span className="text-wrapper-16">Constitute Buying</span>
      </div>

      {/* Table Head */}
      <div className="menu">
        <div>Type</div>
        <div>Price</div>
        <div>Quantity</div>
        <div>Total</div>
      </div>

      {/* Cart Items */}
      {items.map((item) => {
        const productId = item.id; // Botble expects product_id
        const qty = parseInt(item.quantity ?? item.qty ?? 1, 10) || 1;
        const price = Number(item.price ?? item.price_amount ?? 0) || 0;
        const line = Number(item.subtotal ?? price * qty) || 0;

        return (
          <div className="product-row" key={productId}>
            {/* Product info */}
            <div className="type">
              <SafeImage className="icon" item={item} alt={item.name} />
              <div className="details">
                <div className="category">{item.name}</div>
                <div className="type-text">
                  {item.cart_options?.type || "Wooden Furniture"}
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="price">${price.toFixed(2)}</div>

            {/* Quantity Control */}
            <div className="quantity">
              <button
                disabled={loading || qty <= 1}
                onClick={() => handleQuantityChange(productId, qty, "dec")}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{qty}</span>
              <button
                disabled={loading}
                onClick={() => handleQuantityChange(productId, qty, "inc")}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* Line Total */}
            <div className="total">${line.toFixed(2)}</div>

            {/* Remove Item */}
            <button
              className="remove-btn"
              disabled={loading}
              onClick={() => removeCartItem(productId)}
              title="Remove item"
              aria-label="Remove item"
            >
              {/* Red SVG X (no font-awesome) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="red"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        );
      })}

      {/* Coupon Section */}
      <div className="coupon">
        <input
          type="text"
          value={coupon}
          onChange={(e) => setCoupon(e.target.value)}
          placeholder="Enter coupon code"
          disabled={loading}
        />

        {!cart?.applied_coupon_code ? (
          <button
            className="btn-apply-coupon"
            onClick={handleApplyCoupon}
            disabled={loading}
          >
            Apply Coupon
          </button>
        ) : (
          <button
            className="btn-remove-coupon"
            onClick={removeCoupon}
            disabled={loading}
          >
            Remove ({cart.applied_coupon_code})
          </button>
        )}
      </div>
    </div>
  );
};
