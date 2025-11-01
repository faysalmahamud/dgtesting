// src/screens/Shop/sections/SideBar.jsx
import React, { useEffect, useState } from "react";
import { EcommerceAPI } from "../../../../api/apiService";
import { useNavigate, useLocation, Link } from "react-router-dom";
import "./style.css";

export const SideBar = () => {
  const [categories, setCategories] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [price, setPrice] = useState({ min: "", max: "" });

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    (async () => {
      try {
        const res = await EcommerceAPI.productCategories();
        setCategories(res?.data?.data || []);

        const all = await EcommerceAPI.products(1);
        const first = all?.data?.data?.[0];
        if (first?.id) {
          const varRes = await EcommerceAPI.productVariationsById(first.id);
          const vars = varRes?.data?.data || [];
          setColors([...new Set(vars.filter(v => v.key === "color").map(v => v.value))]);
          setSizes([...new Set(vars.filter(v => v.key === "size").map(v => v.value))]);
        }
      } catch (err) {
        console.error("Failed to load sidebar data:", err);
      }
    })();
  }, []);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(location.search);
    if (value) params.set(key, value);
    else params.delete(key);
    navigate({ pathname: location.pathname, search: params.toString() });
  };

  return (
    <aside className="shop-sidebar side-bar">
      <div className="filter-block">
        <h3>Categories</h3>
        <ul>
          {categories.map((c) => (
            <li key={c.id}>
              <Link to={`/shop/category/${c.slug}`}>{c.name}</Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="filter-block">
        <h3>Color</h3>
        <select onChange={(e) => updateFilter("color", e.target.value)}>
          <option value="">All</option>
          {colors.map((c, i) => (
            <option key={i} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-block">
        <h3>Size</h3>
        <select onChange={(e) => updateFilter("size", e.target.value)}>
          <option value="">All</option>
          {sizes.map((s, i) => (
            <option key={i} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-block">
        <h3>Price Range</h3>
        <div className="price-inputs">
          <input
            type="number"
            placeholder="Min"
            value={price.min}
            onChange={(e) => setPrice({ ...price, min: e.target.value })}
          />
          <input
            type="number"
            placeholder="Max"
            value={price.max}
            onChange={(e) => setPrice({ ...price, max: e.target.value })}
          />
          <button
            onClick={() => {
              updateFilter("min_price", price.min);
              updateFilter("max_price", price.max);
            }}
          >
            Apply
          </button>
        </div>
      </div>
    </aside>
  );
};
