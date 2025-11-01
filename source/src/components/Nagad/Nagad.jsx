/*
We're constantly improving the code you see. 
Please share your feedback here: https://form.asana.com/?k=uvp-HPgd3_hyoXRBw1IcNg&d=1152665201300829
*/

import React from "react";
import "./style.css";

export const Nagad = ({
  className,
  image = "https://c.animaapp.com/6kMmyGX4/img/image-33@2x.png",
}) => {
  return (
    <div className={`nagad ${className}`}>
      <img className="image-4" alt="Image" src={image} />
    </div>
  );
};
