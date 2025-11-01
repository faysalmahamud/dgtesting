import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import { ContentAPI } from "../../../../api/apiService";
import "./style.css";

export const Team = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const BASE_URL = import.meta.env.VITE_API_BASE_URL || window.location.origin;

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await ContentAPI.getTeams();
        const data = res?.data?.data || res?.data || [];
        setTeamMembers(data);
      } catch (err) {
        console.error("Failed to load team members:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return "/placeholder-user.png";
    return path.startsWith("http") ? path : `${BASE_URL}/storage/${path}`;
  };

  if (loading) return <div className="team team-loading">Loading team members...</div>;
  if (!teamMembers.length) return <div className="team-empty">No team members found.</div>;

  const settings = {
    dots: false,
    infinite: true,
    speed: 600,
    slidesToShow: 4,
    slidesToScroll: 1,
    arrows: true,
    autoplay: true,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    responsive: [
      { breakpoint: 1200, settings: { slidesToShow: 3 } },
      { breakpoint: 992, settings: { slidesToShow: 2 } },
      { breakpoint: 600, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section className="team">
      <div className="tittle-2">
        <div className="text-wrapper-22">Our Team</div>
        <div className="text-wrapper-23">Meet With Team</div>
      </div>

      <Slider {...settings} className="team-slider">
        {teamMembers.map((member, i) => (
          <div className="team-card" key={i}>
            <div className="team-inner">
              <img
                src={getImageUrl(member.image || member.photo || member.avatar)}
                alt={member.name}
                className="team-photo"
              />
              <div className="overlay">
                <h4 className="team-name">{member.name}</h4>
                <p className="team-role">{member.role || member.position || "Team Member"}</p>
                <div className="social-icons">
                  {["facebook", "twitter", "instagram", "linkedin"].map((platform) => (
                    <a
                      key={platform}
                      href={member[platform] || "#"}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <i className={`fab fa-${platform}`}></i>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </Slider>
    </section>
  );
};
