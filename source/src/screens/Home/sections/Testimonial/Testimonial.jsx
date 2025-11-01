import React, { useState } from "react";
import "./style.css";

export const Testimonial = () => {
  const testimonials = [
    {
      id: 1,
      name: "Mary Jane",
      message:
        "I’m very satisfied with the team at Lawreto Attorneys. They are so professional and outstanding. I’m especially grateful for my handling attorney. They take so much care of my cases that I am very grateful to them.",
      image: "/assets/images/44.jpg",
      rating: 4,
    },
    {
      id: 2,
      name: "John Doe",
      message:
        "Amazing service and super quick delivery. The customer support team was very helpful throughout my purchase experience.",
      image: "/assets/images/32.jpg",
      rating: 5,
    },
  ];

  const [current, setCurrent] = useState(0);
  const active = testimonials[current];

  return (
    <section className="testimonial-section">
      {/* Left Background Image */}
      <div className="testimonial-image-side">
        <img
          src="/assets/images/testimonial-big-image.png"
          alt="Interior"
        />
      </div>

      {/* Right Testimonial Side */}
      <div className="testimonial-content-side">
        <div className="testimonial-wrapper">
          {/* Customer Photo */}
          <div className="customer-photo">
            <img src={active.image} alt={active.name} />
            <div className="quote-icon">”</div>
          </div>

          {/* Stars */}
          <div className="stars">
            {[...Array(5)].map((_, i) => (
              <img
                key={i}
                src="/assets/icons/star.svg"
                alt="star"
                className={`star ${i < active.rating ? "filled" : ""}`}
              />
            ))}
          </div>

          {/* Message */}
          <p className="testimonial-text">{active.message}</p>

          {/* Name */}
          <div className="testimonial-name">
            <span className="line"></span>
            <h4>{active.name}</h4>
          </div>

          {/* Dots */}
          <div className="slider-dots">
            {testimonials.map((_, i) => (
              <span
                key={i}
                className={`dot ${i === current ? "active" : ""}`}
                onClick={() => setCurrent(i)}
              ></span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
