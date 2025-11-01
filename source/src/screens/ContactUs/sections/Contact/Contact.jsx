import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { SettingsAPI, ContentAPI } from "../../../../api/apiService";
import "./style.css";

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    consent: false,
  });
  const [loading, setLoading] = useState(false);
  const [siteInfo, setSiteInfo] = useState({});
  const [pageContent, setPageContent] = useState("");

  // ✅ Load site info (email, phone, address)
  useEffect(() => {
    (async () => {
      try {
        const res = await SettingsAPI.siteInfo();
        setSiteInfo(res?.data?.data || {});
      } catch (err) {
        console.error("Failed to load site info:", err);
      }
    })();
  }, []);

  // ✅ Load contact page (via pageById)
  useEffect(() => {
    (async () => {
      try {
        const res = await ContentAPI.pageById("contact"); // ← correct endpoint
        const data = res?.data?.data || res?.data;
        setPageContent(data?.raw_content || "");
      } catch (err) {
        console.warn("Contact page content not found:", err);
      }
    })();
  }, []);

  // ✅ Check SMTP (mail settings)
  useEffect(() => {
    (async () => {
      try {
        const mailRes = await SettingsAPI.mailSettings();
        const mailData = mailRes?.data?.data || {};
        if (!mailData?.mail_host || !mailData?.mail_from_address) {
          toast.warning("⚠️ SMTP email settings not configured properly.");
        }
      } catch (err) {
        console.warn("Mail settings check failed:", err);
        toast.warning("⚠️ Could not verify mail settings.");
      }
    })();
  }, []);

  // ✅ Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ✅ Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await SettingsAPI.postContact({
        name: formData.name,
        email: formData.email,
        message: formData.message,
      });

      toast.success("✅ Message sent successfully!");
      setFormData({ name: "", email: "", message: "", consent: false });
    } catch (err) {
      console.error("Contact form submission failed:", err);
      toast.error("❌ Failed to send message. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="contact-section">
      <div className="container contact-grid">
        {/* === LEFT SIDE === */}
        <div className="contact-left">
          <div className="quote-tag">
            <div className="line"></div>
            <span className="quote-title">GET A QUOTE</span>
          </div>

          <h2 className="contact-heading">
            Send a message to get your free quote
          </h2>

          {/* ✅ Dynamic content from CMS */}
          <div
            className="contact-subtext"
            dangerouslySetInnerHTML={{
              __html: pageContent || "<p>We would love to hear from you.</p>",
            }}
          ></div>

          <div className="contact-info-list">
            <div className="contact-item">
              <div className="icon-box">
                <img
                  src="https://c.animaapp.com/RnyncfDt/img/icon-2@2x.png"
                  alt="Email Icon"
                />
              </div>
              <div>
                <h4>Email us</h4>
                <p>{siteInfo.email || "info@example.com"}</p>
              </div>
            </div>

            <div className="contact-item">
              <div className="icon-box">
                <img
                  src="https://c.animaapp.com/RnyncfDt/img/icontyl-plus-light-bold-outcoming-call-1.svg"
                  alt="Phone Icon"
                />
              </div>
              <div>
                <h4>Contact us</h4>
                <p>{siteInfo.phone || "+000 000 000"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* === RIGHT SIDE === */}
        <div className="contact-right">
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Ex. Jone Alex"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Ex. jone@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Message</label>
              <textarea
                name="message"
                placeholder="What can we help you with?"
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            <div className="form-check">
              <input
                type="checkbox"
                name="consent"
                checked={formData.consent}
                onChange={handleChange}
              />
              <p>
                I’d like to occasionally receive other communication from
                Stellar, such as contact and product news.
              </p>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Sending..." : "Submit"}
            </button>
          </form>
        </div>
      </div>

      {/* ✅ Toast Container */}
      <ToastContainer />
    </section>
  );
};

export default Contact;
