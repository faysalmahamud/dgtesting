import React, { useEffect, useState } from "react";
import { ContentAPI } from "../../api/apiService";
import "./style.css";

export const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://dgtech.fmt:6082";

  useEffect(() => {
    const loadTeams = async () => {
      try {
        const res = await ContentAPI.getTeams();
        const data = res?.data?.data || res?.data || [];
        setTeams(data);
      } catch (err) {
        console.error("Error loading teams:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    loadTeams();
  }, []);

  // ✅ Build full image URL
  const getImageUrl = (member) => {
    if (!member) return `${baseUrl}/storage/default-avatar.jpg`;

    let raw =
      member.image_url ||
      member.image ||
      member.photo ||
      member.avatar ||
      (member.metadata && member.metadata.image) ||
      "";

    if (!raw) return `${baseUrl}/storage/default-avatar.jpg`;

    if (!raw.startsWith("storage/") && !raw.startsWith("/storage/")) {
      raw = `storage/${raw.replace(/^\/+/, "")}`;
    }

    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      return raw;
    }

    return `${baseUrl.replace(/\/$/, "")}/${raw.replace(/^\/+/, "")}`;
  };

  // ✅ Fancy loading skeletons
  if (loading) {
    return (
      <section className="team-loading-section">
        <h2 className="team-loading-title">Meet Our Team</h2>
        <div className="team-loading-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div className="team-loading-card" key={i}>
              <div className="team-loading-img shimmer"></div>
              <div className="team-loading-line shimmer"></div>
              <div className="team-loading-line short shimmer"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!teams.length)
    return (
      <div className="team-empty">
        <h2>No team members found</h2>
        <p>We’re currently updating our team list. Check back soon!</p>
      </div>
    );

  return (
    <section className="team-section">
      <div className="team-container">
        <h1 className="team-title">Meet Our Team</h1>
        <p className="team-subtitle">
          The people who make everything possible — our talented professionals.
        </p>

        <div className="team-grid">
          {teams.map((member, i) => (
            <div className="team-card" key={member.id || i}>
              <div className="team-image-wrapper">
                <img
                  src={getImageUrl(member)}
                  alt={member.name || "Team Member"}
                  className="team-image"
                  onError={(e) =>
                    (e.currentTarget.src = `${baseUrl}/storage/default-avatar.jpg`)
                  }
                />
                <div className="team-overlay">
                  {member.social_links ? (
                    Object.entries(member.social_links).map(([platform, url]) => (
                      <a
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="team-social-link"
                      >
                        <i className={`fab fa-${platform.toLowerCase()}`}></i>
                      </a>
                    ))
                  ) : (
                    <></>
                  )}
                </div>
              </div>

              <div className="team-info">
                <h3 className="team-name">{member.name || "Anonymous"}</h3>
                <p className="team-position">{member.position || "Team Member"}</p>
                {member.description && (
                  <p className="team-description">{member.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
