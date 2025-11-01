// src/screens/Shop/ShopCategoryScreen.jsx
import React from "react";
import { ProductListSection } from "../../components/ProductListSection/ProductListSection";
import { SideBar } from "./sections/SideBar";
import "./style.css";

export const ShopCategoryScreen = () => (
  <div className="shop-screen">
    <div className="shop-container">
      <SideBar />
      <ProductListSection type="category" />
    </div>
  </div>
);
