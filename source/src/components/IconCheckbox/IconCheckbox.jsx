/*
We're constantly improving the code you see. 
Please share your feedback here: https://form.asana.com/?k=uvp-HPgd3_hyoXRBw1IcNg&d=1152665201300829
*/

import React from "react";
import "./style.css";

export const IconCheckbox = ({
  checkBox,
  className,
  checkboxOn = "https://c.animaapp.com/6kMmyGX4/img/checkbox-on.svg",
}) => {
  return (
    <img
      className={`icon-checkbox ${className}`}
      alt="Checkbox on"
      src={checkboxOn}
    />
  );
};
