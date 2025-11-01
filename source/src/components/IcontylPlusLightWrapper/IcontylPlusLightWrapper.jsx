/*
We're constantly improving the code you see. 
Please share your feedback here: https://form.asana.com/?k=uvp-HPgd3_hyoXRBw1IcNg&d=1152665201300829
*/

import React from "react";
import "./style.css";

export const IcontylPlusLightWrapper = ({
  className,
  icontylPlusLight = "https://c.animaapp.com/RnyncfDt/img/icontyl-plus-light-bold-outcoming-call.svg",
}) => {
  return (
    <img
      className={`icontyl-plus-light-wrapper ${className}`}
      alt="Icontyl plus light"
      src={icontylPlusLight}
    />
  );
};
