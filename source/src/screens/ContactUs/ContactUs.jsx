import React, { useEffect, useState } from "react";
import { Contact } from "./sections/Contact";
import { InstagramFeed } from "../../Sections/InstagramFeed";
import { SettingsAPI } from "../../api/apiService";
import "./style.css";

export const ContactUs = () => {
  const [mapUrl, setMapUrl] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await SettingsAPI.siteInfo();
        const info = res?.data?.data || {};
        const address = info?.address || "Dhaka, Bangladesh"; // fallback
        // build google embed url dynamically from address
        const encodedAddress = encodeURIComponent(address);
        const generatedMapUrl = `https://www.google.com/maps?q=${encodedAddress}&output=embed`;
        setMapUrl(generatedMapUrl);
      } catch (err) {
        console.error("Failed to load site info:", err);
        // fallback map location (Appstick)
        setMapUrl(
          "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3649.7480654113064!2d89.54590657451878!3d22.80909017933373!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ff9b051af2a5a3%3A0x4d3a7d2c18253a5a!2sAppstick!5e0!3m2!1sen!2sbd!4v1696257406693!5m2!1sen!2sbd"
        );
      }
    })();
  }, []);

  return (
    <div className="contact-us">
      {/* Contact form + info */}
      <Contact />

      {/* Google Map Embed */}
      <section className="map-section">
        <div className="map-container">
          {mapUrl ? (
            <iframe
              title="Location Map"
              src={mapUrl}
              width="100%"
              height="480"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          ) : (
            <p className="loading-text">Loading map...</p>
          )}
          <div className="map-overlay"></div>
        </div>
      </section>

      {/* Instagram Feed */}
      <InstagramFeed />
    </div>
  );
};

export default ContactUs;
