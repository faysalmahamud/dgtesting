// src/screens/Shop/ShopSearchScreen.jsx
import React from "react";
import { ProductListSection } from "../../components/ProductListSection/ProductListSection";
import { SideBar } from "./sections/SideBar";
import "./style.css";

export const ShopSearchScreen = () => (
  <div className="shop-screen">
    <div className="shop-container">
      <ProductListSection type="search" />
      <SideBar />
    </div>
  </div>
);
