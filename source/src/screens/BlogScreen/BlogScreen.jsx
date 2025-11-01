// src/screens/Blog/BlogScreen.jsx
import React from "react";
import { BlogListSection } from "../../components/BlogListSection/BlogListSection";
import { SideBar } from "./sections/SideBar";
import "./style.css"; // unified CSS

export const BlogScreen = () => (
  <section className="blog-page blog-screen">
    <div className="container">
      <div className="layout-row">
        {/* === Blog Content === */}
        <div className="main-content">
          <BlogListSection type="all" />
        </div>

        {/* === Sidebar === */}
        <div className="blog-sidebar">
          <SideBar />
        </div>
      </div>
    </div>
  </section>
);
