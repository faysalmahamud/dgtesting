/*
We're constantly improving the code you see. 
Please share your feedback here: https://form.asana.com/?k=uvp-HPgd3_hyoXRBw1IcNg&d=1152665201300829
*/

import React from "react";
import "./style.css";

export const IcontylPlusLight = ({
  className,
  iconClassName,
  icon = "https://c.animaapp.com/RnyncfDt/img/icon@2x.png",
}) => {
  return (
    <div className={`icontyl-plus-light ${className}`}>
      <img className={`icon-2 ${iconClassName}`} alt="Icon" src={icon} />
    </div>
  );
};
