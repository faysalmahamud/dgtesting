// src/screens/Blog/BlogCategoryScreen.jsx
import React from "react";
import { BlogListSection } from "../../components/BlogListSection/BlogListSection";
import { SideBar } from "./sections/SideBar";
import "./style.css";

export const BlogCategoryScreen = () => (
  <section className="blog-page blog-screen">
    <div className="container">
      <div className="layout-row">
        {/* === Blog Content === */}
        <div className="main-content">
          <BlogListSection type="category" />
        </div>

        {/* === Sidebar === */}
        <div className="blog-sidebar">
          <SideBar />
        </div>
      </div>
    </div>
  </section>  
);
