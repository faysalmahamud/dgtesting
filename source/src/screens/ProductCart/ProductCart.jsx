import React, { useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { ProductSummary } from "./sections/ProductSummary";
import "./style.css";

export const ProductCart = () => {
  const navigate = useNavigate();
  const { cart: rawCart, loading } = useCart();

  // Normalize possible shapes: {data:{data:{}}} | {data:{}} | {}
  const cart = rawCart?.data?.data || rawCart?.data || rawCart || {};

  const num = (v) =>
    v == null
      ? 0
      : typeof v === "number"
      ? v
      : parseFloat(String(v).replace(/[^0-9.\-]/g, "")) || 0;

  const { hasItems, subtotal, tax, discount, shipping, total } = useMemo(() => {
    const items = Object.values(cart?.cart_items || {});
    const hasItems = items.length > 0;

    // Subtotal: prefer backend; fallback to line sums
    const subtotal =
      num(cart.sub_total) ||
      items.reduce((sum, it) => {
        const price = num(it.price ?? 0);
        const qty = parseInt(it.quantity ?? it.qty ?? 1, 10) || 1;
        return sum + price * qty;
      }, 0);

    // Shipping from any known field
    const shipping =
      num(cart.shipping_amount) ||
      num(cart.shipping_total) ||
      num(cart.shipping_price) ||
      0;

    // Discount from promo + coupon (backend-style)
    const discount =
      num(cart.promotion_discount_amount) + num(cart.coupon_discount_amount);

    // Explicit tax if given, else sum from items
    let tax =
      num(cart.tax_amount) ||
      num(cart.tax_total) ||
      num(cart.tax_price) ||
      items.reduce(
        (sum, it) =>
          sum + num(it.tax_amount ?? it.tax_price ?? it.tax_total ?? 0),
        0
      );

    // ✅ If tax still missing (common after coupon), infer from identity:
    // order_total = subtotal + tax + shipping - discount
    if (tax === 0) {
      const ord =
        num(cart.order_total) ||
        num(cart.order_total_amount) ||
        num(cart.raw_total);
      if (ord) {
        const inferred = ord - subtotal - shipping + discount;
        // ignore tiny FP noise
        if (Math.abs(inferred) > 0.004) tax = inferred;
      }
    }

    // Total: prefer backend, else compute
    const total =
      num(cart.order_total) ||
      num(cart.order_total_amount) ||
      subtotal + tax + shipping - discount;

    const round2 = (n) => Math.round(n * 100) / 100;

    return {
      hasItems,
      subtotal: round2(subtotal),
      tax: round2(tax),
      discount: round2(Math.max(0, discount)),
      shipping: round2(shipping),
      total: round2(Math.max(0, total)),
    };
  }, [
    cart?.id,
    cart?.sub_total,
    cart?.cart_items,
    cart?.tax_amount,
    cart?.tax_total,
    cart?.tax_price,
    cart?.promotion_discount_amount,
    cart?.coupon_discount_amount,
    cart?.order_total,
    cart?.raw_total,
    cart?.shipping_amount,
    cart?.shipping_total,
    cart?.shipping_price,
  ]);

  const handleCheckout = () => {
    if (cart?.id) localStorage.setItem("cart_id", cart.id);
    navigate("/checkout");
  };

  if (loading && !cart)
    return <p className="loading">Loading your cart...</p>;

  if (!hasItems)
    return (
      <div className="product-cart product-cart--empty container">
        <p>Your cart is empty.</p>
        <Link to="/shop" className="btn-link">
          Go to Shop
        </Link>
      </div>
    );

  return (
    <section className="product-cart container">
      <div className="product-cart__grid">
        {/* Left: items */}
        <div className="product-cart__left">
          <ProductSummary cart={cart} />
        </div>

        {/* Right: summary */}
        <aside className="product-cart__right">
          <div className="order-summary">
            <h2>Order Summary</h2>

            <div className="amounts">
              <div className="row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="row">
                <span>Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="row">
                <span>Discount</span>
                <span>- ${discount.toFixed(2)}</span>
              </div>
              <div className="row">
                <span>Shipping Charge</span>
                <span>${shipping.toFixed(2)}</span>
              </div>
            </div>

            <hr />

            <div className="total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <p className="policy">
              <input type="checkbox" defaultChecked /> By placing your order, you
              agree with our <Link to="/privacy-policy">privacy policy</Link>{" "}
              and <Link to="/terms">condition</Link> of use.
            </p>

            <button className="checkout" onClick={handleCheckout}>
              Proceed to checkout
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default ProductCart;
