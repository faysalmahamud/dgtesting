// src/screens/Shop/ShopTagScreen.jsx
import React from "react";
import { ProductListSection } from "../../components/ProductListSection/ProductListSection";
import { SideBar } from "./sections/SideBar";
import "./style.css";

export const ShopTagScreen = () => (
  <div className="shop-screen">
    <div className="shop-container">
      <ProductListSection type="tag" />
      <SideBar />
    </div>
  </div>
);
