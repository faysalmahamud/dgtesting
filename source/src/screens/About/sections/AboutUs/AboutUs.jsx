import React, { useEffect, useState } from "react";
import { ContentAPI } from "../../../../api/apiService";
import "./style.css";
import "../../../../styles/grid.css";

export const AboutUs = () => {
  const [aboutData, setAboutData] = useState(null);

  useEffect(() => {
    const fetchAbout = async () => {
      try {
        const res = await ContentAPI.getPageBySlug("about");
        console.log("✅ Full API response:", res);

        // ✅ Direct response object
        const page = res?.data;
        if (!page || !page.id) {
          console.warn("⚠️ About page data not found");
          return;
        }

        console.log("✅ Parsed About Page:", page);
        setAboutData(page);
      } catch (err) {
        console.error("❌ Failed to load About page:", err);
      }
    };

    fetchAbout();
  }, []);

  if (!aboutData) {
    return (
      <section className="about-us container">
        <p>Loading about page...</p>
      </section>
    );
  }

  return (
    <section className="about-us">
      <div className="container">
        <div className="row align-center about-container">
          {/* === LEFT: TEXT === */}
          <div className="col-12 col-md-6 about-text">
            {aboutData.name && <h4 className="subtitle">{aboutData.name}</h4>}
            <h2 className="heading">About Our Story</h2>

            {/* ✅ Render HTML directly */}
            {aboutData.raw_content && (
              <div
                className="paragraph"
                dangerouslySetInnerHTML={{ __html: aboutData.raw_content }}
              />
            )}

            <button className="btn-primary">Shop Now</button>
          </div>

          {/* === RIGHT: IMAGE === */}
          <div className="col-12 col-md-6 about-images">
            <div className="ellipse ellipse-1"></div>
            <div className="ellipse ellipse-2"></div>

            {aboutData.image && (
              <img
                className="image-main"
                src={aboutData.image}
                alt={aboutData.name || "About image"}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
