import React, { useEffect, useState } from "react";
import { ContentAPI } from "../../api/apiService";
import "./style.css";

export const Faqs = () => {
  const [faqs, setFaqs] = useState([]);
  const [openIndex, setOpenIndex] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFaqs = async () => {
      try {
        const res = await ContentAPI.getFaqs();
        const data = res?.data?.data || res?.data || [];
        setFaqs(data);
      } catch (err) {
        console.error("Error loading FAQs:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    loadFaqs();
  }, []);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  if (loading) {
    return <div className="faq-loading">Loading FAQs...</div>;
  }

  if (!faqs.length) {
    return (
      <div className="faq-empty">
        <h2>No FAQs Found</h2>
        <p>Please check back later — we’re updating our help articles.</p>
      </div>
    );
  }

  return (
    <section className="faq-section">
      <div className="faq-container">
        <h1 className="faq-title">Frequently Asked Questions</h1>
        <p className="faq-subtitle">
          Find quick answers to common questions about orders, payments, and
          shipping.
        </p>

        <div className="faq-list">
          {faqs.map((item, index) => (
            <div
              className={`faq-item ${openIndex === index ? "open" : ""}`}
              key={item.id}
            >
              <button
                className="faq-question"
                onClick={() => toggleFAQ(index)}
                aria-expanded={openIndex === index}
              >
                <span>{item.question}</span>
                <span className="faq-icon">{openIndex === index ? "−" : "+"}</span>
              </button>
              <div
                className="faq-answer"
                style={{
                  maxHeight: openIndex === index ? "500px" : "0px",
                }}
              >
                <p dangerouslySetInnerHTML={{ __html: item.answer }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
