/*
We're constantly improving the code you see. 
Please share your feedback here: https://form.asana.com/?k=uvp-HPgd3_hyoXRBw1IcNg&d=1152665201300829
*/

import React from "react";
import "./style.css";

export const IconSearch = ({
  className,
  iconSearch = "https://c.animaapp.com/jT4PkSMu/img/icon-search.svg",
}) => {
  return (
    <img
      className={`icon-search ${className}`}
      alt="Icon search"
      src={iconSearch}
    />
  );
};
