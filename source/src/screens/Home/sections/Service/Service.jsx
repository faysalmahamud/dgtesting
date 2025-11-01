import React from "react";
import "./style.css";

const services = [
  {
    id: 1,
    title: "Free Shipping",
    subtitle: "Capped at $100 per order",
    icon: "https://c.animaapp.com/7lPwusWy/img/icon-1@2x.png",
  },
  {
    id: 2,
    title: "Secure Payment",
    subtitle: "Up to 12 month instalment",
    icon: "https://c.animaapp.com/7lPwusWy/img/icon-2@2x.png",
  },
  {
    id: 3,
    title: "14 Days Return",
    subtitle: "Shop with confidence",
    icon: "https://c.animaapp.com/7lPwusWy/img/icon-3@2x.png",
  },
  {
    id: 4,
    title: "Best Offers",
    subtitle: "Orders $100 or more",
    icon: "https://c.animaapp.com/7lPwusWy/img/icon-4@2x.png",
  },
];


export const Service = () => {
  return (
    <section className="services container">
      <div className="services-grid">
        {services.map((service) => (
          <div className="service-card" key={service.id}>
            <div className="service-icon">
              <img src={service.icon} alt={service.title} />
            </div>
            <div className="service-text">
              <h4>{service.title}</h4>
              <p>{service.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
