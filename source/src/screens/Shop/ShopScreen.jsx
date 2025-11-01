// src/screens/Shop/ShopScreen.jsx
import React from "react";
import { ProductListSection } from "../../components/ProductListSection/ProductListSection";
import { SideBar } from "./sections/SideBar";
import "./style.css";

// src/screens/Shop/ShopScreen.jsx
export const ShopScreen = () => (
  <div className="shop-screen">
    <div className="shop-container">{/* acts like your page container */}
      {/* order in JSX no longer matters thanks to grid-areas, but this mirrors the design */}
      <SideBar />
      <ProductListSection type="all" />
    </div>
  </div>
);

