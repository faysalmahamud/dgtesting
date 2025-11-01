import React, { useState } from "react";
import "./style.css";

export const Sort = ({ handleSort, currentSort }) => {
  const [open, setOpen] = useState(false);
  const options = [
    { value: "default", label: "Default" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
    { value: "rating", label: "Rating" },
  ];

  const activeLabel = options.find((o) => o.value === currentSort)?.label || "Default";

  return (
    <div className="sort-inline">
      <span className="sort-label">Showing results •</span>
      <div className="sort-dropdown" onClick={() => setOpen(!open)} tabIndex={0}>
        {activeLabel} <span className="caret">▾</span>
        {open && (
          <ul className="sort-options" onMouseLeave={() => setOpen(false)}>
            {options.map((o) => (
              <li
                key={o.value}
                className="sort-option"
                onClick={() => {
                  handleSort(o.value);
                  setOpen(false);
                }}
              >
                {o.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
