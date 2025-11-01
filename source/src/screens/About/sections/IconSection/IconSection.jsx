import React from "react";
import "./style.css";

export const IconSection = () => {
  return (
    <div className="icon-section">
      <div className="element">
        <img
          className="icon-img"
          alt="Customers"
          src="https://c.animaapp.com/v2L0xoHw/img/group-1000002615-3@2x.png"
        />
        <p className="icon-text">Over 1.5+ Million Regular Customers</p>
      </div>

      <div className="element">
        <img
          className="icon-img"
          alt="Offers"
          src="https://c.animaapp.com/v2L0xoHw/img/group-1000002615-2@2x.png"
        />
        <p className="icon-text">Regular Offers & Discounts</p>
      </div>

      <div className="element">
        <img
          className="icon-img"
          alt="Brands"
          src="https://c.animaapp.com/v2L0xoHw/img/group-1000002615-1@2x.png"
        />
        <p className="icon-text">International Brands</p>
      </div>

      <div className="element">
        <img
          className="icon-img"
          alt="Shipping"
          src="https://c.animaapp.com/v2L0xoHw/img/group-1000002615@2x.png"
        />
        <p className="icon-text">Worldwide Free Shipping</p>
      </div>
    </div>
  );
};
