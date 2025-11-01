// src/screens/Checkout/Checkout.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useCart } from "../../context/CartContext";
import { EcommerceAPI } from "../../api/apiService";
import { toast } from "react-toastify";
import "./style.css";

/**
 * This Checkout implements:
 * - Shipping methods (auto-refresh when address/city changes)
 * - COD in-line order processing
 * - PayPal/Klarna: server returns redirect_url or redirect_html; we forward user there
 * - Robust snapshot for Thank-You page (works for guests)
 * - Best-effort cart clearing after a successful COD order
 */
export const Checkout = () => {
  const { cart, loadCart } = useCart();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    company_name: "",
    address: "",
    apartment: "",
    city: "",
    phone: "",
    email: "",
    notes: "",
  });

  // Static list (you asked not to pull from API anymore)
  const paymentMethods = [
    { id: "paypal", name: "PayPal" },
    { id: "klarna", name: "Klarna" },
    { id: "cod", name: "Cash on Delivery" },
  ];

  const [selectedPayment, setSelectedPayment] = useState("cod");

  const [shippingMethods, setShippingMethods] = useState([]);
  const [selectedShipping, setSelectedShipping] = useState(null);

  const [loading, setLoading] = useState(false);
  const [shipLoading, setShipLoading] = useState(false);
  const [checkoutToken, setCheckoutToken] = useState(null);

  // Build shipping payload from cart + address
  const cartProducts = useMemo(() => {
    const items = cart?.items ? Object.values(cart.items) : [];
    return items.map((it) => it.id).filter(Boolean);
  }, [cart?.items]);

  const shippingPayload = useMemo(
    () => ({
      products: cartProducts,
      address: formData.address || "Dhaka",
      country: "BD",
      state: formData.city || "Dhaka",
      city: formData.city || "Dhaka",
    }),
    [cartProducts, formData.address, formData.city]
  );

  // Bootstrap: ensure cart, fetch checkout token; initial shipping
  useEffect(() => {
    (async () => {
      await loadCart?.();
      if (!cart?.id) return;

      try {
        const checkoutRes = await EcommerceAPI.getCheckout(cart.id);
        const token =
          checkoutRes?.data?.data?.token || checkoutRes?.data?.token || null;
        if (token) setCheckoutToken(token);
      } catch (err) {
        console.error("❌ getCheckout failed:", err);
        toast.error("Failed to prepare checkout.");
      }
    })();
  }, [cart?.id]);

  // Shipping fetch – whenever cart items or address/city changes
  useEffect(() => {
    (async () => {
      if (!cart?.id || !shippingPayload.products?.length) {
        setShippingMethods([]);
        setSelectedShipping(null);
        return;
      }
      try {
        setShipLoading(true);
        const res = await EcommerceAPI.shippingMethods(shippingPayload);

        // Normalized array:
        let methods = res?.data?.data || res?.data || [];
        if (!Array.isArray(methods)) {
          methods = Object.entries(methods).map(([id, v]) => ({
            id,
            name: v?.name ?? "Shipping",
            price: String(v?.price ?? "0"),
            price_formatted:
              v?.price_formatted ??
              (typeof v?.price === "string" ? v.price : "0.00"),
          }));
        }

        setShippingMethods(methods);
        if (methods.length) {
          // keep selection if still valid otherwise pick first
          const stillValid = methods.some((m) => m.id === selectedShipping);
          setSelectedShipping(stillValid ? selectedShipping : methods[0].id);
        } else {
          setSelectedShipping(null);
        }
      } catch (err) {
        console.error("❌ shippingMethods failed:", err);
        setShippingMethods([]);
        setSelectedShipping(null);
        toast.info("No shipping methods available for this address.");
      } finally {
        setShipLoading(false);
      }
    })();
  }, [cart?.id, shippingPayload]); // runs when items or address/city updates

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Util: find current shipping object
  const currentShipping = useMemo(
    () => shippingMethods.find((m) => m.id === selectedShipping) || null,
    [shippingMethods, selectedShipping]
  );

  // MAIN SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!cart?.id) return toast.warn("Your cart is empty!");
    if (!selectedPayment) return toast.warn("Please select a payment method!");

    try {
      setLoading(true);

      // Save checkout (Botble usually expects these billing fields)
      const updateRes = await EcommerceAPI.updateCheckout({
        cart_id: cart.id,
        billing_first_name: formData.first_name,
        billing_last_name: formData.last_name,
        billing_company: formData.company_name,
        billing_address: formData.address,
        billing_city: formData.city,
        billing_country: "BD",
        billing_phone: formData.phone,
        billing_email: formData.email,
        notes: formData.notes,
        payment_method: selectedPayment,

        // Shipping bits (most Botble builds accept this id string)
        ...(selectedShipping ? { shipping_method: selectedShipping } : {}),
      });

      const token =
        updateRes?.data?.data?.token ||
        updateRes?.data?.token ||
        checkoutToken;

      if (!token) throw new Error("Checkout token missing");

      // EXTERNAL PAYMENTS → ask backend to create a redirect; then leave
      if (["paypal", "klarna"].includes(selectedPayment)) {
        const payRes = await EcommerceAPI.paymentRedirect({
          payment_method: selectedPayment,
          // send the token so backend can associate the payment session
          order_token: token,
          amount: cart?.order_total ?? undefined, // backend can recalc
          currency: "USD",
          return_url: `${window.location.origin}/checkout/thank-you`,
          cancel_url: `${window.location.origin}/cart`,
          // optional shipping hints:
          ...(currentShipping
            ? {
                shipping_method: currentShipping.id,
                shipping_name: currentShipping.name,
                shipping_amount: currentShipping.price,
              }
            : {}),
        });

        const redirectUrl =
          payRes?.data?.data?.redirect_url || payRes?.data?.redirect_url;
        const redirectHTML =
          payRes?.data?.data?.redirect_html || payRes?.data?.redirect_html;

        if (redirectUrl) {
          // Store minimal snapshot so Thank-You can show *something* if user returns
          sessionStorage.setItem(
            "last_order",
            JSON.stringify({
              order_code: "—",
              payment_method: selectedPayment,
              shipping_method: currentShipping?.name || "—",
              amount_formatted: cart?.order_total_formatted || "$0.00",
            })
          );
          window.location.href = redirectUrl;
          return;
        }

        if (redirectHTML) {
          // Some providers (Klarna) return an auto-submit form
          const w = window.open("", "_self");
          w.document.write(redirectHTML);
          w.document.close();
          return;
        }

        // If no redirect available, continue to normal processing as fallback
        console.warn("No redirect from paymentRedirect – falling back.");
      }

      // COD (and fallback) → create order immediately
      const processRes = await EcommerceAPI.processCheckout(token, {
        payment_method: selectedPayment,
        agree_terms: true,
        ...(currentShipping
          ? {
              shipping_method: currentShipping.id,
              shipping_name: currentShipping.name,
              shipping_amount: currentShipping.price,
            }
          : {}),
      });

      const data = processRes?.data?.data || processRes?.data || {};
      const orderObj = data.order || {};
      const orderId = orderObj.id || data.order_id || null;
      const orderCode = orderObj.code || data.order_code || null;

      // Snapshot for Thank-You (guest-safe)
      sessionStorage.setItem(
        "last_order",
        JSON.stringify({
          order_id: orderId,
          order_code: orderCode,
          payment_method: selectedPayment,
          shipping_method: currentShipping?.name || "—",
          customer_name: `${formData.first_name} ${formData.last_name}`.trim(),
          phone: formData.phone,
          email: formData.email,
          sub_total_formatted:
            data.sub_total_formatted || cart?.sub_total_formatted || "$0.00",
          shipping_fee_formatted:
            data.shipping_amount_formatted ||
            cart?.shipping_fee_formatted ||
            "$0.00",
          tax_amount_formatted: data.tax_amount_formatted || "$0.00",
          amount_formatted:
            data.amount_formatted || cart?.order_total_formatted || "$0.00",
          items: cart?.items ? Object.values(cart.items) : [],
        })
      );

      // ✅ Clear local cart (best-effort: server + local)
      try {
        await EcommerceAPI.clearCart(cart.id);
      } catch {}
      localStorage.removeItem("cart_id");
      await loadCart?.();

      const redirectUrl =
        data.redirect_url ||
        `/checkout/thank-you?order_id=${encodeURIComponent(
          orderId ?? ""
        )}&code=${encodeURIComponent(orderCode ?? "")}`;

      toast.success("✅ Order placed successfully!");
      setTimeout(() => (window.location.href = redirectUrl), 600);
    } catch (err) {
      console.error("❌ Checkout failed:", err);
      toast.error(
        err?.response?.data?.message || "Checkout failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!cart) return <p className="loading">Loading checkout, please wait…</p>;

  return (
    <div className="check-out container">
      {/* BILLING */}
      <section className="billing">
        <h3>Billing Details</h3>
        <form className="billing-form" onSubmit={handleSubmit}>
          {[
            { label: "First Name *", name: "first_name" },
            { label: "Last Name *", name: "last_name" },
            { label: "Company Name", name: "company_name" },
            { label: "Street Address *", name: "address" },
            { label: "Apartment / floor (optional)", name: "apartment" },
            { label: "Town / City *", name: "city" },
            { label: "Phone Number *", name: "phone" },
            { label: "Email Address *", name: "email" },
          ].map((f) => (
            <label key={f.name}>
              {f.label}
              <input
                type={f.name === "email" ? "email" : "text"}
                name={f.name}
                value={formData[f.name]}
                onChange={handleChange}
                required={f.label.includes("*")}
              />
            </label>
          ))}
        </form>
      </section>

      {/* SUMMARY */}
      <div className="order-summary">
        <h3 className="text-title">Order Summary</h3>
        <hr />

        {/* SHIPPING */}
        <div className="shipping-method-section">
          <h4 className="shipping-title">Shipping Method</h4>
          {shipLoading ? (
            <p className="no-shipping">Loading shipping methods…</p>
          ) : shippingMethods.length === 0 ? (
            <p className="no-shipping">No shipping method available.</p>
          ) : (
            <div className="shipping-box">
              {shippingMethods.map((method) => {
                const priceNum = Number(method.price);
                const isFree = Number.isFinite(priceNum) && priceNum === 0;
                return (
                  <label
                    key={method.id}
                    className={`shipping-item ${
                      selectedShipping === method.id ? "active" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      value={method.id}
                      checked={selectedShipping === method.id}
                      onChange={() => setSelectedShipping(method.id)}
                    />
                    <span className="shipping-name">
                      {method.name}{" "}
                      <strong>
                        {isFree
                          ? "- Free shipping"
                          : `- ${method.price_formatted ?? method.price}`}
                      </strong>
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <hr />

        {/* PAYMENT */}
        <div className="payment-options">
          <h4>Payment Method</h4>
          {paymentMethods.map((method) => (
            <div key={method.id} className="payment-row">
              <label className="payment-label">
                <input
                  type="radio"
                  name="payment"
                  value={method.id}
                  checked={selectedPayment === method.id}
                  onChange={() => setSelectedPayment(method.id)}
                />
                <span>{method.name}</span>
              </label>
            </div>
          ))}
        </div>

        <hr />

        {/* TOTALS */}
        <div className="amounts">
          <div className="row">
            <span>Subtotal</span>
            <span>{cart?.sub_total_formatted || "$0.00"}</span>
          </div>
          <div className="row">
            <span>Shipping</span>
            <span>{cart?.shipping_fee_formatted || "$0.00"}</span>
          </div>
          <div className="row total">
            <span>Total</span>
            <strong>{cart?.order_total_formatted || "$0.00"}</strong>
          </div>
        </div>

        {/* SUBMIT */}
        <button
          className="place-order-btn"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Processing..." : "Place Order Now"}
        </button>
      </div>
    </div>
  );
};
