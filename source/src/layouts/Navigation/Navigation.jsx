import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import "./style.css";
import { ContentAPI } from "../../api/apiService";

const Navigation = () => {
  const [openMenu, setOpenMenu] = useState(null);
  const [menuItems, setMenuItems] = useState([]);

  const handleHover = (menu) => setOpenMenu(menu);
  const handleLeave = () => setOpenMenu(null);

  // ✅ Load main menu from API
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const currentLang = localStorage.getItem("site_lang") || "en";
        const slug =
          currentLang === "de"
            ? "main-menu-de_DE"
            : "main-menu"; // fallback to English

        const res = await ContentAPI.menuBySlug(slug);
        const items = res?.data?.items || [];
        setMenuItems(items);
      } catch (err) {
        console.error("Menu load failed:", err);
      }
    };
    fetchMenu();
  }, []);

  // ✅ Utility: make safe path
  const getPath = (url) => {
    if (!url) return "/";
    try {
      // if absolute URL → extract pathname
      return url.startsWith("http") ? new URL(url).pathname : url;
    } catch {
      return "/";
    }
  };

  return (
    <nav className="nav-center">
      <ul className="menu">
        {menuItems.map((item) => (
          <li
            key={item.id}
            className={item.children?.length ? "dropdown" : ""}
            onMouseEnter={() =>
              item.children?.length && handleHover(item.title)
            }
            onMouseLeave={handleLeave}
          >
            {!item.children?.length ? (
              <NavLink
                to={getPath(item.url)}
                className={({ isActive }) =>
                  isActive ? "active nav-link" : "nav-link"
                }
              >
                {item.title}
              </NavLink>
            ) : (
              <>
                <span className="nav-link dropdown-toggle">
                  {item.title} <span className="caret">▾</span>
                </span>
                <ul
                  className={`dropdown-menu ${
                    openMenu === item.title ? "show" : ""
                  }`}
                >
                  {item.children.map((child) => (
                    <li key={child.id}>
                      <NavLink
                        to={getPath(child.url)}
                        className={({ isActive }) =>
                          isActive ? "active nav-link" : "nav-link"
                        }
                      >
                        {child.title}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navigation;
