import React from "react";
import { Banner } from "./sections/Banner";
import { Cetagory } from "./sections/Cetagory";
import { FeaturedProducts } from "./sections/FeaturedProducts";
import { OurStore } from "./sections/OurStore";
import { Service } from "./sections/Service";
import { ShortBanner } from "./sections/ShortBanner";
import { Testimonial } from "./sections/Testimonial";
import { Blog } from "../../Sections/Blog";
import { InstagramFeed } from "../../Sections/InstagramFeed";
import { Brand } from "../../Sections/Brand";

import "./style.css";

export const Home = () => {
  return (
    <div className="home" data-model-id="1:4432">
      <div className="div-2">
        <ShortBanner />
        <FeaturedProducts />
        <Cetagory />
        <Banner />
        <OurStore />
        <Service />
        <Testimonial />
        <Blog />
        <Brand />
        <InstagramFeed />
      </div>
    </div>
  );
};
