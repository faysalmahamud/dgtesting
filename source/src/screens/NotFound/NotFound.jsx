import React from "react";
import { useNavigate } from "react-router-dom";
import "./style.css";

export const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="not-found">
      <img
        className="not-found-image"
        alt="404 Not Found"
        src="https://c.animaapp.com/a8y2I2ez/img/image-942.png"
      />

      <p className="not-found-text">
        Sorry! <br />
        We can’t find the page you’re looking for.
      </p>

      <button className="not-found-button" onClick={() => navigate("/")}>
        Back Home Page
      </button>
    </div>
  );
};
