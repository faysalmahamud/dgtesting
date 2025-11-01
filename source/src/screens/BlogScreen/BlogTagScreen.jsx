// src/screens/Blog/BlogTagScreen.jsx
import React from "react";
import { BlogListSection } from "../../components/BlogListSection/BlogListSection";
import { SideBar } from "./sections/SideBar";
import "./style.css";

export const BlogTagScreen = () => (
  <div className="blog-screen">
    <div className="blog-container">
      <BlogListSection type="tag" />
      <SideBar />
    </div>
  </div>
);
