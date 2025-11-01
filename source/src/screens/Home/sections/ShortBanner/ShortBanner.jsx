import React, { useEffect, useState } from "react";
import { ContentAPI } from "../../../../api/apiService";
import "./style.css";

export const ShortBanner = () => {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await ContentAPI.simpleSliders(["home-top-ad"]);
        const raw = res?.data?.data || [];
        const slider = Array.isArray(raw) && raw[0]?.items ? raw[0].items : [];
        const sorted = [...slider].sort((a, b) => (a.order || 0) - (b.order || 0));
        setBanners(sorted);
      } catch (err) {
        console.error("❌ Failed to load short banners:", err);
      }
    })();
  }, []);

  if (!banners.length) return null;

  return (
    <section className="short-banner container">
      {banners.map((item, index) => (
        <div className={`banner-box ${index === 0 ? "left-banner" : "right-banner"}`} key={item.id || index}>
          <div className="banner-text">
            <h3 className="banner-subtitle">{item.subtitle}</h3>
            <h2 className="banner-title">{item.title}</h2>
            <a href={item.link || "/shop"} className="banner-btn">
              {item.action_label || "Shop Now"}
            </a>
          </div>

          <div className="banner-image">
            <img src={item.image} alt={item.title} />
          </div>
        </div>
      ))}
    </section>
  );
};
