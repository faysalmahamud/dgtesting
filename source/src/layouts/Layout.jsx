// src/layouts/Layout/Layout.jsx
import React from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
// If you want sidebar
// import Sidebar from "./Sidebar"; // optional, only if you added Sidebar

import "./style.css";

const Layout = ({ children }) => {
  return (
    <div className="app-layout">
      <Header />
      {/*<Navigation />*/}
      {/*<HeroSection /> */}{/* Optional: could be per page, or global */}
      <div className="layout-content">
        {/* Sidebar can be toggleable */}
        {/* <Sidebar /> */}
        <main>{children}</main>
      </div>
      <Footer />
    </div>
  );
};

export default Layout;
