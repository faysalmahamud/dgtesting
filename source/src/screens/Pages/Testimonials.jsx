import React, { useEffect, useState } from "react";
import { ContentAPI } from "../../api/apiService";
import "./style.css";

export const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Base API URL from .env
  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://dgtech.fmt:6082";

  useEffect(() => {
    const loadTestimonials = async () => {
      try {
        const res = await ContentAPI.getTestimonials();
        const data = res?.data?.data || res?.data || [];
        setTestimonials(data);
      } catch (err) {
        console.error("Error loading testimonials:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    loadTestimonials();
  }, []);

  // ✅ Build correct image URL (auto-fix missing /storage)
  const getImageUrl = (item) => {
    if (!item) return `${baseUrl}/storage/default-avatar.jpg`;

    let raw =
      item.image_url ||
      item.image ||
      item.photo ||
      item.avatar ||
      (item.metadata && item.metadata.image) ||
      "";

    if (!raw) return `${baseUrl}/storage/default-avatar.jpg`;

    // ✅ Add /storage prefix if missing
    if (!raw.startsWith("storage/") && !raw.startsWith("/storage/")) {
      raw = `storage/${raw.replace(/^\/+/, "")}`;
    }

    // ✅ If already absolute (http/https), return directly
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      return raw;
    }

    // ✅ Combine with base URL
    return `${baseUrl.replace(/\/$/, "")}/${raw.replace(/^\/+/, "")}`;
  };

  if (loading) return <div className="testimonial-loading">Loading testimonials...</div>;

  if (!testimonials.length)
    return (
      <div className="testimonial-empty">
        <h2>No testimonials available yet</h2>
        <p>Check back later to see what our happy customers have to say!</p>
      </div>
    );

  return (
    <section className="testimonial-section">
      <div className="testimonial-container">
        <h1 className="testimonial-title">What Our Customers Say</h1>
        <p className="testimonial-subtitle">
          Real stories from our satisfied clients and loyal customers.
        </p>

        <div className="testimonial-grid">
          {testimonials.map((item, i) => (
            <div className="testimonial-card" key={item.id || i}>
              <div className="testimonial-avatar-wrapper">
                <img
                  src={getImageUrl(item)}
                  alt={item.name || "Customer"}
                  className="testimonial-avatar"
                  onError={(e) =>
                    (e.currentTarget.src = `${baseUrl}/storage/default-avatar.jpg`)
                  }
                />
              </div>

              <div className="testimonial-content">
                <p className="testimonial-message">
                  “{item.content || item.message || "Excellent product and service!"}”
                </p>

                <div className="testimonial-user">
                  <strong className="testimonial-name">{item.name || "Anonymous"}</strong>
                  {item.company && (
                    <span className="testimonial-company">, {item.company}</span>
                  )}
                </div>

                {item.position && (
                  <div className="testimonial-position">{item.position}</div>
                )}

                {item.rating && (
                  <div className="testimonial-rating">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`star ${idx < item.rating ? "filled" : ""}`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
