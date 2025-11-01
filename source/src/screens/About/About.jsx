import React from "react";
import { AboutUs } from "./sections/AboutUs";
import { GetInTouch } from "./sections/GetInTouch";
import { IconSection } from "./sections/IconSection";
import { SecurePayments } from "./sections/SecurePayments";
import { Team } from "./sections/Team";
import { Testimonial } from "./sections/Testimonial";
import { InstagramFeed } from "../../Sections/InstagramFeed";
import { Brand } from "../../Sections/Brand";
import { Blog } from "../../Sections/Blog";
import "./style.css";

export const About = () => {
  return (
    <div className="about">
      {/* Top Section */}
      <div className="section about-top">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <AboutUs />
          </div>
        </div>
      </div>
      </div>

      {/* Icon Section */}
      <div className="section about-icons">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <IconSection />
          </div>
        </div>
      </div>
      </div>

      {/* Team Section */}
      <div className="section about-team">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <Team />
          </div>
        </div>
      </div>
      </div>

      {/* Get In Touch */}
      <div className="section about-contact">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <GetInTouch />
          </div>
        </div>
      </div>
      </div>

      {/* Secure Payments */}
      <div className="section about-secure">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <SecurePayments />
          </div>
        </div>
      </div>
      </div>

      {/* Testimonial */}
      <div className="section about-testimonial">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <Testimonial />
          </div>
        </div>
      </div>
      </div>

      {/* Blog */}
      <div className="section about-blog">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <Blog />
          </div>
        </div>
      </div>
      </div>

      {/* Brand */}
      <div className="section about-brand">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <Brand />
          </div>
        </div>
      </div>
      </div>

      {/* Instagram Feed */}
      <div className="section about-instagram">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <InstagramFeed />
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};
