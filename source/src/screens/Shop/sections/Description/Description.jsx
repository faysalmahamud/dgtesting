import React from "react";
import "./style.css";

export const Description = ({ description }) => {
  if (!description) return null;

  return (
    <section className="pd-description">
      <h3>Description</h3>
      <div
        className="description-html"
        dangerouslySetInnerHTML={{ __html: description }}
      />
    </section>
  );
};
