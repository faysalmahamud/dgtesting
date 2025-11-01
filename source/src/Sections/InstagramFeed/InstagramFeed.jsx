import React, { useEffect, useState } from "react";
import "./style.css";
import { SettingsAPI } from "../../api/apiService"; // ✅ to load site-info

export const InstagramFeed = () => {
  const [feedImages, setFeedImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [siteInfo, setSiteInfo] = useState(null);

  // 🔹 Load site info (to get token)
  useEffect(() => {
    (async () => {
      try {
        const res = await SettingsAPI.settings(); // /api/v1/site-info
        const info = res?.data?.data || {};
        setSiteInfo(info);

        // in future: fetch real instagram feed using info.instragram_feed_token
        if (info.instragram_feed_token) {
          // example: call your own endpoint like `/api/v1/social/instagram-feed`
          // for now, simulate fetch
          const dynamicImages = [
            "https://picsum.photos/300?random=1",
            "https://picsum.photos/300?random=2",
            "https://picsum.photos/300?random=3",
            "https://picsum.photos/300?random=4",
            "https://picsum.photos/300?random=5",
            "https://picsum.photos/300?random=5",
          ];
          setFeedImages(dynamicImages);
        } else {
          // fallback demo images
          setFeedImages([
            "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
            "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
            "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
            "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
            "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
            "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
          ]);
        }
      } catch (err) {
        console.warn("Instagram feed load failed:", err);
        setFeedImages([
          "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
          "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
          "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
          "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
          "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
          "https://c.animaapp.com/7lPwusWy/img/rectangle-5823-1@2x.png",
        ]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="instagram-feed container">Loading feed...</div>;

  return (
    <section className="instagram-feed container">
      <div className="row">
        {feedImages.map((src, index) => (
          <div className="col-2 col-sm-6 col-md-4 col-lg-2" key={index}>
            <div className="insta-card">
              <img src={src} alt={`Instagram ${index}`} className="insta-img" />
              <div className="overlay">
                <div className="overlay-content">
                  <span>Follow On</span>
                  <img
                    src="https://c.animaapp.com/7lPwusWy/img/icon@2x.png"
                    alt="Instagram Icon"
                    className="insta-icon"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default InstagramFeed;
