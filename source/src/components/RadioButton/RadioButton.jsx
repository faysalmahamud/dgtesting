/*
We're constantly improving the code you see. 
Please share your feedback here: https://form.asana.com/?k=uvp-HPgd3_hyoXRBw1IcNg&d=1152665201300829
*/

import React from "react";
import "./style.css";

export const RadioButton = ({ radioButton, className, ellipseClassName }) => {
  return (
    <div className={`radio-button ${radioButton} ${className}`}>
      {radioButton === "on" && (
        <div className={`ellipse-2 ${ellipseClassName}`} />
      )}
    </div>
  );
};
