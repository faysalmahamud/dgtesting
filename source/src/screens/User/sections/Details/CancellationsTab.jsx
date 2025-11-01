import React, { useEffect, useState } from "react";
import { EcommerceAPI } from "../../../../api/apiService";
import "./style.css";

export const CancellationsTab = () => {
  const [orders, setOrders] = useState([]);
  const [processing, setProcessing] = useState(false);

  const loadOrders = async () => {
    try {
      const res = await EcommerceAPI.orders();
      setOrders(res?.data?.data || []);
    } catch (err) {
      console.error("❌ Load failed:", err);
    }
  };

  const cancelOrder = async (id) => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      setProcessing(true);
      await EcommerceAPI.cancelOrder(id);
      await loadOrders();
      alert("✅ Order cancelled.");
    } catch (err) {
      console.error("❌ Cancel failed:", err);
      alert("❌ Failed to cancel order.");
    } finally {
      setProcessing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // ✅ Handle mixed API formats safely
  const cancelable = orders.filter((o) => {
    const statusValue =
      typeof o.status === "string"
        ? o.status
        : typeof o.status_label === "string"
        ? o.status_label
        : typeof o.status?.value === "string"
        ? o.status.value
        : "";

    return ["pending", "processing", "on_hold"].includes(
      statusValue.toLowerCase()
    );
  });

  if (!cancelable.length)
    return <p className="empty">No cancellable orders.</p>;

  return (
    <div className="profile-card">
      <div className="card-header">
        <h3>My Cancellations</h3>
      </div>

      <div className="wishlist-table">
        <div className="wishlist-row wishlist-head">
          <div>Order #</div>
          <div>Status</div>
          <div>Total</div>
          <div>Action</div>
        </div>

        {cancelable.map((o) => (
          <div className="wishlist-row" key={o.id}>
            <div>{o.code || o.id}</div>

            {/* ✅ Safe rendering of status */}
            <div>
              {typeof o.status_label === "string"
                ? o.status_label
                : typeof o.status === "string"
                ? o.status
                : typeof o.status?.label === "string"
                ? o.status.label
                : "—"}
            </div>

            <div>{o.amount_formatted || `$${o.amount || 0}`}</div>

            <div>
              <button
                className="remove-btn"
                disabled={processing}
                onClick={() => cancelOrder(o.id)}
              >
                {processing ? "Cancelling…" : "Cancel"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
