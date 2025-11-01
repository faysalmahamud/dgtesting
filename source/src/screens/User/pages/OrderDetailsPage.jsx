import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { EcommerceAPI } from "../../../api/apiService";

export const OrderDetailsPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await EcommerceAPI.orderDetails(id);
      setOrder(res?.data?.data || null);
    } catch (err) {
      console.error("❌ Failed to load order:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  if (loading) return <p>Loading order...</p>;
  if (!order)
    return (
      <p className="empty">
        Order not found. <Link to="/user/orders">Go back</Link>
      </p>
    );

  const items = order.products || [];

  return (
    <section className="container">
      <div className="profile-card">
        <div className="card-header">
          <h3>Order #{order.code || order.id}</h3>
          <p>Status: {order.status_label || order.status}</p>
        </div>

        <div className="wishlist-table">
          <div className="wishlist-row wishlist-head">
            <div>Product</div><div>Qty</div><div>Price</div><div>Total</div>
          </div>
          {items.map((p, i) => (
            <div className="wishlist-row" key={i}>
              <div>{p.name}</div>
              <div>{p.qty || p.quantity || 1}</div>
              <div>{p.price_formatted || `$${p.price}`}</div>
              <div>{p.total_formatted || `$${p.total}`}</div>
            </div>
          ))}
        </div>

        <div className="order-summary">
          <p>Total: {order.amount_formatted || `$${order.amount}`}</p>
        </div>

        <div className="form-footer">
          <Link to="/user/orders" className="continue-link">← Back to Orders</Link>
        </div>
      </div>
    </section>
  );
};
export default OrderDetailsPage;
