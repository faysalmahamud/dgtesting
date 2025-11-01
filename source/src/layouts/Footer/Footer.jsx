import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import "../../styles/grid.css";
import "./style.css";
import { SettingsAPI, ContentAPI } from "../../api/apiService";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const Footer = () => {
  const [siteInfo, setSiteInfo] = useState({});
  const [informationMenu, setInformationMenu] = useState([]);
  const [socialMenu, setSocialMenu] = useState([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const appUrl = window.location.origin; // ✅ your React app URL (e.g. http://172.17.0.5:5173)

  // ✅ Load site info
  useEffect(() => {
    (async () => {
      try {
        const res = await SettingsAPI.siteInfo();
        setSiteInfo(res?.data?.data || {});
      } catch (err) {
        console.warn("Footer site-info load failed:", err);
      }
    })();
  }, []);

  // ✅ Load menus
  useEffect(() => {
    (async () => {
      try {
        const [infoRes, socialRes] = await Promise.all([
          ContentAPI.menuBySlug("information"),
          ContentAPI.menuBySlug("social-network"),
        ]);
        setInformationMenu(infoRes?.data?.items || []);
        setSocialMenu(socialRes?.data?.items || []);
      } catch (err) {
        console.warn("Footer menus load failed:", err);
      }
    })();
  }, []);

  // ✅ Newsletter subscription
  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.warning("⚠️ Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await SettingsAPI.subscribeNewsletter({ email });
      if (res?.data?.success || !res?.data?.error) {
        toast.success("✅ Subscribed successfully!");
        setEmail("");
      } else {
        toast.error("❌ Subscription failed. Please try again later.");
      }
    } catch (err) {
      console.error("Newsletter subscription failed:", err);
      toast.error("❌ Subscription failed. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fix menu URLs: convert backend URLs to frontend routes
  const normalizeUrl = (url) => {
    if (!url) return "#";

    // Remove backend domain if exists (Botble returns absolute or relative)
    const cleaned = url
      .replace(siteInfo.site_url || "", "")
      .replace(/^https?:\/\/[^/]+/i, "") // strip domain if any
      .replace(/^\/+/, ""); // remove extra slashes

    // Return frontend route
    return `${appUrl}/${cleaned}`;
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="row top">
          {/* ---------- Logo + Description ---------- */}
          <div className="col col-3 col-md-6 col-sm-12">
            {siteInfo.logo_url && (
              <img className="logo" alt="Logo" src={siteInfo.logo_url} />
            )}
            {siteInfo.site_description && (
              <p className="text">{siteInfo.site_description}</p>
            )}
          </div>

          {/* ---------- Information Menu ---------- */}
          <div className="col col-3 col-md-6 col-sm-12">
            <h4>Explore</h4>
            {informationMenu.map((link) => (
              <NavLink
                key={link.id}
                to={normalizeUrl(link.url)}
                className="footer-link"
              >
                {link.title}
              </NavLink>
            ))}
          </div>

          {/* ---------- Social Network Menu ---------- */}
          <div className="col col-3 col-md-6 col-sm-12">
            <h4>Social Network</h4>
            {socialMenu.map((link) => (
              <a
                key={link.id}
                href={normalizeUrl(link.url)}
                className="footer-link"
              >
                {link.title}
              </a>
            ))}
          </div>

          {/* ---------- Contact Info + Newsletter ---------- */}
          <div className="col col-3 col-md-6 col-sm-12">
            <h4>Sign up for newsletter</h4>
            <form className="form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit" className="hidden" disabled={loading}>
                {loading ? "Sending..." : "Send"}
              </button>
            </form>

            {siteInfo.email && <p>{siteInfo.email}</p>}
            {siteInfo.phone && <p>{siteInfo.phone}</p>}
            {siteInfo.address && <p>{siteInfo.address}</p>}
          </div>
        </div>

        {/* ---------- Bottom ---------- */}
        <div className="bottom">
          <p className="copyright">
            <span className="text-wrapper-53">
              Copyright © {new Date().getFullYear()}.{" "}
            </span>
            <span className="text-wrapper-54">
              {siteInfo.site_title || "Fiurnistar"}
            </span>
            <span className="text-wrapper-53"> All rights reserved.</span>
          </p>
        </div>
      </div>

      {/* ✅ Global Toast Container */}
      <ToastContainer position="bottom-right" autoClose={3000} />
    </footer>
  );
};

export default Footer;
