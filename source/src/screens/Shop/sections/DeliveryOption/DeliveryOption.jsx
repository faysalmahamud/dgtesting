import React from "react";
import "./style.css";

export const DeliveryOption = ({ shipping = {} }) => {
  // shipping may be undefined in some JSON so default props
  return (
    <section className="pd-delivery">
      <h3>Delivery & Shipping</h3>
      <p>COD: {shipping.availableCOD ? "Available" : "Not available"}</p>
      <p>Flat rate: ${shipping.flatRate ?? "—"}</p>
      <p>Delivery days: {shipping.deliveryDays ?? "—"} days</p>
      <p>Location: {shipping.location ?? "—"}</p>
    </section>
  );
};
