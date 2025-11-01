// src/screens/Checkout/ThankYou.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { EcommerceAPI } from "../../api/apiService";
import "./style.css";

/**
 * Robust Thank-You
 * 1) Try API by order_id (if user is authenticated + backend allows)
 * 2) Try location.state.order
 * 3) Fallback to `sessionStorage.last_order` (guest-safe)
 */
export const ThankYou = () => {
  const location = useLocation();
  const qs = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  const paramOrderId = qs.get("order_id") || qs.get("id");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const getSnapshot = () => {
    try {
      const raw = sessionStorage.getItem("last_order");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const normalizeOrder = (src) => {
    if (!src) return null;
    const o = src.order || src;

    const items = Array.isArray(o.items)
      ? o.items
      : o.items && typeof o.items === "object"
      ? Object.values(o.items)
      : src.items && Array.isArray(src.items)
      ? src.items
      : [];

    return {
      id: o.id ?? src.order_id ?? null,
      code: o.code ?? src.order_code ?? o.number ?? "—",
      status_label: o.status_label ?? o.status ?? "PENDING",
      payment_method:
        o.payment_method_label ?? o.payment_method ?? src.payment_method ?? "—",
      customer: {
        name: o.customer_name ?? o.full_name ?? src.customer_name ?? "—",
        phone: o.customer_phone ?? src.phone ?? "—",
        email: o.customer_email ?? src.email ?? "—",
      },
      amounts: {
        sub_total_formatted:
          o.sub_total_formatted ?? src.sub_total_formatted ?? "$0.00",
        shipping_amount_formatted:
          o.shipping_amount_formatted ?? src.shipping_fee_formatted ?? "$0.00",
        tax_amount_formatted:
          o.tax_amount_formatted ?? src.tax_amount_formatted ?? "$0.00",
        amount_formatted: o.amount_formatted ?? src.amount_formatted ?? "$0.00",
      },
      items: items.map((it) => ({
        id: it.id ?? it.product_id ?? it.rowId,
        name: it.name ?? it.product_name ?? "—",
        qty: it.qty ?? it.quantity ?? 1,
        price_formatted:
          it.price_formatted ??
          (typeof it.price === "number" ? `$${it.price.toFixed(2)}` : "—"),
        image_url:
          it.image_url ?? it.image ?? it.options?.image ?? "/placeholder.png",
      })),
    };
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoading(true);

      // 1) Try API (if logged in)
      if (paramOrderId) {
        try {
          const res = await EcommerceAPI.orderDetails(paramOrderId);
          const apiOrder = res?.data?.data ?? res?.data ?? null;
          const norm = normalizeOrder(apiOrder);
          if (mounted && norm) {
            setOrder(norm);
            setLoading(false);
            return;
          }
        } catch {
          // ignore & fall through
        }
      }

      // 2) Try state
      const stateOrder = location.state?.order || null;
      const normState = normalizeOrder(stateOrder);
      if (mounted && normState) {
        setOrder(normState);
        setLoading(false);
        return;
      }

      // 3) Try snapshot
      const snap = getSnapshot();
      const normSnap = normalizeOrder(snap);
      if (mounted && normSnap) {
        setOrder(normSnap);
        setLoading(false);
        return;
      }

      // Nothing found
      if (mounted) {
        setOrder(null);
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [paramOrderId, location.state]);

  if (loading) {
    return (
      <div className="thankyou-loading container">
        <div className="spinner" />
        <p>Loading your order…</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="thankyou-empty container">
        <div className="empty-box">
          <div className="empty-icon">⚠</div>
          <h2>Oops! No Order Found</h2>
          <p>
            We couldn’t find any order linked to this confirmation. It may have
            expired or been removed.
          </p>
          <p>Please double-check your confirmation link, or continue shopping!</p>
          <Link to="/shop" className="btn-back-shop">
            🛍️ Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const { code, status_label, payment_method, customer, amounts, items } = order;

  return (
    <div className="thankyou container">
      <div className="thankyou-left">
        <div className="success-icon">✓</div>
        <h1>Your order is successfully placed</h1>
        <p className="sub">Thank you for purchasing our products!</p>

        <div className="customer-card">
          <h3>Customer information</h3>

          <div className="row">
            <span>Full name:</span>
            <strong>{customer?.name || "—"}</strong>
          </div>
          <div className="row">
            <span>Phone:</span>
            <strong>{customer?.phone || "—"}</strong>
          </div>
          <div className="row">
            <span>Email:</span>
            <strong>{customer?.email || "—"}</strong>
          </div>
          <div className="row">
            <span>Payment method:</span>
            <strong>{payment_method || "—"}</strong>
          </div>
          <div className="row">
            <span>Payment status:</span>
            <span className="pill">
              {String(status_label || "PENDING").toUpperCase()}
            </span>
          </div>

          <Link to="/shop" className="btn-continue">
            Continue shopping
          </Link>
        </div>
      </div>

      <aside className="thankyou-right">
        <div className="summary-card">
          <div className="order-head">
            <h3>
              Order number: <span>{code || "—"}</span>
            </h3>
          </div>

          <div className="items">
            {items.map((it) => (
              <div className="item" key={it.id}>
                <img src={it.image_url || "/placeholder.png"} alt={it.name} />
                <div className="meta">
                  <div className="name">{it.name}</div>
                  <div className="qty">Qty: {it.qty}</div>
                </div>
                <div className="price">{it.price_formatted || "—"}</div>
              </div>
            ))}
          </div>

          <div className="totals">
            <div className="row">
              <span>Subtotal:</span>
              <span>{amounts?.sub_total_formatted || "$0.00"}</span>
            </div>
            <div className="row">
              <span>Shipping fee:</span>
              <span>{amounts?.shipping_amount_formatted || "$0.00"}</span>
            </div>
            <div className="row">
              <span>Tax (VAT):</span>
              <span>{amounts?.tax_amount_formatted || "$0.00"}</span>
            </div>
            <div className="row total">
              <span>Total:</span>
              <strong>{amounts?.amount_formatted || "$0.00"}</strong>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
