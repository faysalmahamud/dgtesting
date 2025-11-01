import React, { useEffect, useState, useRef } from "react";
import { ContentAPI } from "../../../../api/apiService";
import "./style.css";

const DEFAULT_SLIDER_KEY = "slider-home-1";

export const Banner = () => {
  const [slides, setSlides] = useState([]);
  const [index, setIndex] = useState(0);
  const timerRef = useRef(null);

  // Fetch slides
  useEffect(() => {
    (async () => {
      try {
        const res = await ContentAPI.simpleSliders([DEFAULT_SLIDER_KEY]);
        const raw = res?.data?.data || [];
        const firstSlider =
          raw.find((s) => s.key === DEFAULT_SLIDER_KEY) || raw[0] || {};
        const items = Array.isArray(firstSlider?.items)
          ? firstSlider.items
          : [];

        const normalized = items.map((it) => ({
          id: it.id,
          subtitle: it.subtitle || "",
          description: it.description || "",
          image:
            it.image ||
            it.image_url ||
            (it.image_with_sizes && it.image_with_sizes.origin) ||
            "",
          label: it.action_label || "Shop Now",
          link: it.link || "#",
        }));

        setSlides(normalized);
        setIndex(0);
      } catch (err) {
        console.error("Failed to load banner slider:", err);
        setSlides([]);
      }
    })();
  }, []);

  // Auto-slide
  useEffect(() => {
    if (slides.length <= 1) return;
    timerRef.current = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      6000
    );
    return () => clearInterval(timerRef.current);
  }, [slides]);

  if (!slides.length) return null;
  const active = slides[index];

  const goPrev = () => {
    clearInterval(timerRef.current);
    setIndex((i) => (i - 1 + slides.length) % slides.length);
  };
  const goNext = () => {
    clearInterval(timerRef.current);
    setIndex((i) => (i + 1) % slides.length);
  };

  return (
    <section className="banner-hero">
      <div
        className="banner-slide"
        style={{
          backgroundImage: active.image ? `url(${active.image})` : "none",
        }}
      >
        <div className="banner-inner container">
          <div className="banner-content">
            {active.subtitle && (
              <h2 className="banner-subtitle">{active.subtitle}</h2>
            )}
            {active.description && (
              <p className="banner-description">{active.description}</p>
            )}
            {active.label && (
              <a href={active.link} className="banner-cta">
                {active.label}
              </a>
            )}
          </div>
        </div>

        {/* Arrows */}
        {slides.length > 1 && (
          <>
            <button className="banner-arrow banner-prev" onClick={goPrev}>
              ‹
            </button>
            <button className="banner-arrow banner-next" onClick={goNext}>
              ›
            </button>
          </>
        )}

        {/* Dots */}
        {slides.length > 1 && (
          <div className="banner-dots">
            {slides.map((_, i) => (
              <span
                key={i}
                className={`dot ${i === index ? "active" : ""}`}
                onClick={() => setIndex(i)}
              ></span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Banner;
