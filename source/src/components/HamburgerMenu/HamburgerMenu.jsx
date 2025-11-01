import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import "./HamburgerMenu.css";
import { EcommerceAPI } from "../../api/apiService";

const HamburgerMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const toggleMenu = () => {
  setIsOpen(!isOpen);
  const container = document.querySelector(".hamburger-container");
    if (container) container.classList.toggle("open", !isOpen);
  };

  // ✅ Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await EcommerceAPI.productCategories();
        const cats = res?.data?.data || res?.data || [];
        const tree = buildTree(cats);
        setCategories(tree);
      } catch (err) {
        console.error("Failed to load categories:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // ✅ Convert flat category list into tree
  const buildTree = (list) => {
    const map = {};
    list.forEach((item) => (map[item.id] = { ...item, children: [] }));
    const roots = [];
    list.forEach((item) => {
      if (item.parent_id && map[item.parent_id]) {
        map[item.parent_id].children.push(map[item.id]);
      } else {
        roots.push(map[item.id]);
      }
    });
    return roots;
  };

  // ✅ Recursive render
  const renderCategories = (cats) => (
    <ul>
      {cats.map((cat) => (
        <li key={cat.id} className={cat.children?.length ? "has-children" : ""}>
          <NavLink
            to={`/shop/category/${cat.slug}`}
            className="nav-link"
            onClick={() => setIsOpen(false)}
          >
            {cat.name}
          </NavLink>

          {/* 🔁 Submenu */}
          {cat.children && cat.children.length > 0 && (
            <div className="submenu">{renderCategories(cat.children)}</div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="hamburger-container">
      {/* 🍔 Burger Icon */}
      <div className="burger-icon" onClick={toggleMenu}>
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* 📋 Dropdown Menu */}
      <div className={`dropdown-menu ${isOpen ? "open" : ""}`}>
        {loading ? (
          <div className="hm-loading">Loading categories...</div>
        ) : (
          renderCategories(categories)
        )}
      </div>
    </div>
  );
};

export default HamburgerMenu;
