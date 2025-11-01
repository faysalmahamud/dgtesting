import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EcommerceAPI } from "../../../../api/apiService";
import "./style.css";

export const OrdersTab = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        const res = await EcommerceAPI.orders();
        setOrders(res?.data?.data || []);
      } catch (err) {
        console.error("❌ Failed to load orders:", err);
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  if (loading) return <p>Loading orders...</p>;
  if (!orders.length) return <p className="empty">No orders found.</p>;

  return (
    <div className="profile-card">
      <div className="card-header">
        <h3>My Orders</h3>
      </div>

      <div className="wishlist-table">
        <div className="wishlist-row wishlist-head">
          <div>Order #</div>
          <div>Date</div>
          <div>Status</div>
          <div>Total</div>
          <div>Action</div>
        </div>

        {orders.map((o) => (
          <div className="wishlist-row" key={o.id}>
            <div>{o.code || o.id}</div>
            <div>{o.created_at?.split("T")[0] || "—"}</div>

            {/* ✅ Safe rendering */}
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
              <Link
                className="continue-link"
                to={`/user/orders/${o.id}`}
                title="View order details"
              >
                View →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
