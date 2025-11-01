import React from "react";
import "./style.css";

export const GetInTouch = () => {
  return (
    <div className="get-in-touch">
      {/* Left: Image */}
      <div className="image-2">
        <div className="ellipse-7"></div>
        <img
          className="mask-group"
          alt="Mask group"
          src="https://c.animaapp.com/v2L0xoHw/img/mask-group-1@2x.png"
        />
      </div>

      {/* Right: Caption */}
      <div className="caption-2">
        <div className="tittle-3">
          <div className="text-wrapper-24">Features</div>
          <div className="text-wrapper-25">Solutions that work together</div>
        </div>

        <p className="text-wrapper-26">
          Publish your eCommerce site quickly with our easy-to-use store builder—
          no coding required. Migrate your items from your point of sale system or
          turn your Instagram feed into a shopping site and start selling fast.
          Square Online works for all kinds of businesses—retail, restaurants,
          services.
        </p>

        <button className="group-wrapper">
          <div className="group-7">
            <div className="text-wrapper-27">Get in Touch</div>
          </div>
        </button>
      </div>
    </div>

  );
};
