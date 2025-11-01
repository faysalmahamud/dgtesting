import React from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./layouts/Layout";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Screens
import { Home } from "./screens/Home";
import { About } from "./screens/About";
import { DynamicPage } from "./screens/Pages/DynamicPage";
import { Faqs } from "./screens/Pages/Faqs";
import { Testimonials } from "./screens/Pages/Testimonials";
import { Teams } from "./screens/Pages/Teams";


import { BlogScreen } from "./screens/BlogScreen";
import { BlogSearchScreen } from "./screens/BlogScreen/BlogSearchScreen";
import { BlogCategoryScreen } from "./screens/BlogScreen/BlogCategoryScreen";
import { BlogDetail } from "./screens/BlogScreen/BlogDetail";
import { ContactUs } from "./screens/ContactUs";
import { ProductCart } from "./screens/ProductCart";
import { ProductDetails } from "./screens/Shop/ProductDetails";
import { Wishlist } from "./screens/Wishlist";
import { User } from "./screens/User";

import { Checkout } from "./screens/Checkout";
import { ThankYou } from "./screens/Checkout/ThankYou";
import { NotFound } from "./screens/NotFound";

import { ShopScreen } from "./screens/Shop/ShopScreen";
import { ShopCategoryScreen } from "./screens/Shop/ShopCategoryScreen";
import { ShopTagScreen } from "./screens/Shop/ShopTagScreen";
import { ShopSearchScreen } from "./screens/Shop/ShopSearchScreen";

import OrdersPage from "./screens/User/pages/OrdersPage";
import OrderDetailsPage from "./screens/User/pages/OrderDetailsPage";
import CancellationsPage from "./screens/User/pages/CancellationsPage";
import ReviewsPage from "./screens/User/pages/ReviewsPage";


export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        
        <Route path="/shop" element={<ShopScreen />} />
        <Route path="/shop/category/:slug" element={<ShopCategoryScreen />} />
        <Route path="/shop/tag/:slug" element={<ShopTagScreen />} />
        <Route path="/shop/search" element={<ShopSearchScreen />} />

        <Route path="/blog" element={<BlogScreen />} />
        <Route path="/blog/:slug" element={<BlogDetail />} />
        <Route path="/blog/search" element={<BlogSearchScreen />} />
        <Route path="/blog/category/:slug" element={<BlogCategoryScreen />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/cart" element={<ProductCart />} />
        <Route path="/product/:slug" element={<ProductDetails />} />

        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/user/profile" element={<User />} />

        <Route path="/checkout" element={<Checkout />} />
        <Route path="/thank-you" element={<ThankYou />} />        
        <Route path="/faqs" element={<Faqs />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/teams" element={<Teams />} />

        <Route path="/user/orders" element={<OrdersPage />} />
        <Route path="/user/orders/:id" element={<OrderDetailsPage />} />
        <Route path="/user/cancellations" element={<CancellationsPage />} />
        <Route path="/user/reviews" element={<ReviewsPage />} />        
        {/* ✅ Catch-all for CMS pages */}
        <Route path="/:slug" element={<DynamicPage />} />        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
