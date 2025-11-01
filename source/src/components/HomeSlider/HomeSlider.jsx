import React, { useEffect, useState } from "react";
import { ContentAPI } from "../../api/apiService";
import "./HomeSlider.css";

const HomeSlider = () => {
  const [slides, setSlides] = useState([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        // ✅ Fetch sliders from API
        const res = await ContentAPI.simpleSliders(["slider-furniture"]);

        // Some Botble APIs wrap items in data[0].items
        const rawData = res?.data?.data || res?.data || [];
        const firstSlider = Array.isArray(rawData) && rawData[0]?.items ? rawData[0].items : rawData;

        // ✅ Sort by "order"
        const sorted = [...firstSlider].sort((a, b) => (a.order || 0) - (b.order || 0));
        setSlides(sorted);
      } catch (err) {
        console.error("❌ Failed to load sliders:", err);
      }
    })();
  }, []);

  // Auto-slide every 5 seconds
  useEffect(() => {
    if (slides.length > 1) {
      const t = setInterval(() => {
        setIndex((prev) => (prev + 1) % slides.length);
      }, 5000);
      return () => clearInterval(t);
    }
  }, [slides]);

  if (!slides.length) return null;

  const current = slides[index];
  const img =
    current?.image ||
    current?.image_url ||
    current?.image_with_sizes?.origin ||
    "/assets/image/placeholder.png";

  return (
    <div className="home-slider-wrapper">
      <div className="home-slider-item fade-in">
        <img src={img} alt={current?.title || "Slide"} className="slider-bg" />

        <div className="slider-content text-center">
          {current?.title && (
            <h2
              className="slider-title"
              dangerouslySetInnerHTML={{ __html: current.title }}
            />
          )}
          {current?.subtitle && (
            <p className="slider-subtitle">{current.subtitle}</p>
          )}
          {current?.action_label && (
            <a href={current.link || "/products"} className="slider-btn">
              {current.action_label}
            </a>
          )}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="slider-nav">
          <button
            onClick={() =>
              setIndex((prev) => (prev - 1 + slides.length) % slides.length)
            }
          >
            ‹
          </button>
          <button
            onClick={() =>
              setIndex((prev) => (prev + 1) % slides.length)
            }
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
};

export default HomeSlider;
