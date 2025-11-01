import React, { useEffect, useState } from "react";
import { ContentAPI } from "../../../../api/apiService";
import "./style.css";

export const Testimonial = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [current, setCurrent] = useState(0);
  const BASE_URL = import.meta.env.VITE_API_BASE_URL || window.location.origin;

  // Fetch testimonials
  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const res = await ContentAPI.getTestimonials();
        const data = res?.data?.data || res?.data || [];
        setTestimonials(data);
      } catch (err) {
        console.error("Error loading testimonials:", err);
      }
    };
    fetchTestimonials();
  }, []);

  // Auto-slide every 5 s
  useEffect(() => {
    if (!testimonials.length) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials]);

  if (!testimonials.length)
    return <div className="testimonial-loading">Loading testimonials...</div>;

  const nextSlide = () =>
    setCurrent((prev) => (prev + 1) % testimonials.length);
  const prevSlide = () =>
    setCurrent((prev) =>
      prev === 0 ? testimonials.length - 1 : prev - 1
    );

  const currentTestimonial = testimonials[current];

  const getImageUrl = (path) => {
    if (!path) return "/placeholder-user.png";
    return path.startsWith("http") ? path : `${BASE_URL}/storage/${path}`;
  };

  return (
    <section className="testimonial-full">
      <div className="testimonial-wrapper fade-in">
        {/* Arrows */}
        <button className="arrow left" onClick={prevSlide}>❮</button>
        <button className="arrow right" onClick={nextSlide}>❯</button>

        {/* Image */}
        <div className="testimonial-image">
          <img
            src={getImageUrl(currentTestimonial.image || currentTestimonial.photo)}
            alt={currentTestimonial.name}
          />
        </div>

        {/* Stars */}
        <div className="testimonial-stars">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`star ${i < (currentTestimonial.rating || 5) ? "filled" : ""}`}
            >
              ★
            </span>
          ))}
        </div>

        {/* Text */}
        <p className="testimonial-text">
          {currentTestimonial.content || currentTestimonial.message}
        </p>

        {/* Name */}
        <div className="testimonial-name">
          <hr />
          <strong>{currentTestimonial.name}</strong>
        </div>

        {/* Dots */}
        <div className="testimonial-dots">
          {testimonials.map((_, i) => (
            <span
              key={i}
              className={`dot ${i === current ? "active" : ""}`}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
