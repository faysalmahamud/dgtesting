  // src/layouts/Header/Header.jsx
  import React, { useState, useRef, useEffect } from "react";
  import { useLocation, Link } from "react-router-dom";
  import "./style.css";

  import Navigation from "../Navigation";
  import HamburgerMenu from "../../components/HamburgerMenu/HamburgerMenu";
  import HomeSlider from "../../components/HomeSlider/HomeSlider";

  import WishlistIcon from "../../../assets/icons/wishlist.svg";
  import CartIcon from "../../../assets/icons/cart.svg";
  import UserIcon from "../../../assets/icons/user.svg";
  import UserPlaceholder from "../../../assets/icons/user-placeholder.svg";
  import SearchIcon from "../../../assets/icons/search.svg";
  import DefaultLogo from "../../../assets/logo.png";

  // Popups
  import { LoginPopup } from "../../components/LoginPopup/LoginPopup";
  import { RegisterPopup } from "../../components/RegisterPopup/RegisterPopup";
  import { ForgotPasswordPopup } from "../../components/ForgotPasswordPopup/ForgotPasswordPopup";

  import { useAuth } from "../../context/AuthContext";
  import { ContentAPI, LanguageAPI, SettingsAPI } from "../../api/apiService";
  import { useCart } from "../../context/CartContext";
  import { useWishlist } from "../../context/WishlistContext";

  export const Header = () => {
    const location = useLocation();
    const { user, logout } = useAuth();

    // ✅ fetch cartCount from CartContext
    const { cartCount } = useCart();

    // ✅ fetch wishlistCount from WishlistContext
    const { wishlistCount } = useWishlist();

    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);
    const [showForgot, setShowForgot] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);

    const [announcements, setAnnouncements] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);

    const [languages, setLanguages] = useState([]);
    const [currentLang, setCurrentLang] = useState(null);

    const [siteInfo, setSiteInfo] = useState(null);

    const dropdownRef = useRef(null);

    // close dropdown when clicking outside
    useEffect(() => {
      function handleDocClick(e) {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
          setShowDropdown(false);
        }
      }
      document.addEventListener("click", handleDocClick);
      return () => document.removeEventListener("click", handleDocClick);
    }, []);

    const handleLogoutAndRefresh = async () => {
      await logout();
      window.location.reload();
    };

    // fetch announcements
    useEffect(() => {
      let mounted = true;
      (async () => {
        try {
          const res = await ContentAPI.announcements();
          const items = res?.data?.data ?? res?.data ?? [];
          const now = new Date();
          const active = (items || []).filter((item) => {
            try {
              const start = item.start_date ? new Date(item.start_date) : null;
              const end = item.end_date ? new Date(item.end_date) : null;
              if (start && start > now) return false;
              if (end && end <= now) return false;
              return true;
            } catch (e) {
              return false;
            }
          });
          if (mounted) {
            setAnnouncements(active);
            setActiveIndex(0);
          }
        } catch {
          // silent
        }
      })();
      return () => {
        mounted = false;
      };
    }, []);

    // auto-rotate
    useEffect(() => {
      if (!announcements || announcements.length <= 1) return;
      const t = setInterval(() => {
        setActiveIndex((i) => (i + 1) % announcements.length);
      }, 5000);
      return () => clearInterval(t);
    }, [announcements]);

    // load site info (title, description, phone, logo, favicon, language_hide_languages)
    useEffect(() => {
      let mounted = true;
      (async () => {
        try {
          const res = await SettingsAPI.siteInfo();
          const body = res?.data?.data ?? res?.data ?? res;
          if (!mounted) return;
          setSiteInfo(body || null);

          // title & meta description
          const title = (body && body.site_title) || document.title;
          document.title = title;

          const desc = (body && body.site_description) || "";
          let meta = document.querySelector('meta[name="description"]');
          if (!meta) {
            meta = document.createElement("meta");
            meta.name = "description";
            document.head.appendChild(meta);
          }
          meta.content = desc;

          // favicon
          const faviconUrl = body?.favicon_url;
          if (faviconUrl) {
            let link =
              document.querySelector("link[rel~='icon']") ||
              document.querySelector("link[rel='shortcut icon']");
            if (!link) {
              link = document.createElement("link");
              link.rel = "icon";
              document.head.appendChild(link);
            }
            link.href = faviconUrl;
          }
        } catch {
          // silent
        }
      })();

      return () => {
        mounted = false;
      };
    }, []);

    // Languages: load and apply language_hide_languages rules from siteInfo
    useEffect(() => {
      let mounted = true;
      (async () => {
        try {
          const [langsRes, currentRes] = await Promise.allSettled([
            LanguageAPI.all(),
            LanguageAPI.current(),
          ]);

          let langs = [];
          if (langsRes.status === "fulfilled") langs = langsRes.value?.data ?? [];

          let currentFromApi = null;
          if (currentRes.status === "fulfilled") {
            const cur = currentRes.value?.data ?? null;
            currentFromApi = cur;
          }

          // parse hide list from siteInfo (if available)
          const hideRaw =
            siteInfo?.language_hide_languages ??
            siteInfo?.language_hide_languages ??
            "[]";
          let hideList = [];
          try {
            hideList = JSON.parse(hideRaw);
            if (!Array.isArray(hideList)) hideList = [];
          } catch (e) {
            // if not JSON, try comma separated
            if (typeof hideRaw === "string" && hideRaw.trim().length > 0) {
              hideList = hideRaw.split(",").map((s) => s.trim()).filter(Boolean);
            } else {
              hideList = [];
            }
          }
          // normalize hideList to strings for comparison
          const hideSet = new Set(hideList.map((v) => String(v)));

          // Filter out hidden languages (if hideList includes lang_id or lang_locale)
          const visibleLangs = (langs || []).filter((l) => {
            const id = l.lang_id ?? l.id ?? l.id ?? "";
            const locale = l.lang_locale ?? l.locale ?? l.lang_code ?? "";
            if (hideSet.has(String(id))) return false;
            if (hideSet.has(String(locale))) return false;
            return true;
          });

          // Determine selected language
          let selected = null;
          const savedLocale = localStorage.getItem("site_lang");
          if (savedLocale) {
            selected = visibleLangs.find((l) => (l.lang_locale || "") === savedLocale);
          }
          if (!selected && currentFromApi) {
            // match by locale or id
            const curLocale = currentFromApi.lang_locale ?? currentFromApi.locale ?? null;
            const curId = currentFromApi.lang_id ?? currentFromApi.id ?? null;
            selected =
              visibleLangs.find((l) => (l.lang_locale || "") === curLocale) ||
              visibleLangs.find((l) => String(l.lang_id) === String(curId));
          }
          if (!selected) {
            selected = visibleLangs.find((l) => l.lang_is_default) || visibleLangs[0] || null;
          }

          if (mounted) {
            setLanguages(visibleLangs);
            setCurrentLang(selected);
          }
        } catch {
          // silent
        }
      })();
      return () => (mounted = false);
      // re-run when siteInfo changes because hide list may be in settings
    }, [siteInfo]);

    // Language change handler
    const handleLanguageChange = (e) => {
      const locale = e.target.value;
      const selected = languages.find((l) => (l.lang_locale || "") === locale);
      if (!selected) return;
      setCurrentLang(selected);
      // persist selection
      localStorage.setItem("site_lang", selected.lang_locale);
      // optionally reload to apply language server-side or re-fetch content
      window.location.reload();
    };

    const pathParts = location.pathname.split("/").filter(Boolean);
    const isHome = location.pathname === "/";
    const title =
      pathParts.length > 0
        ? pathParts[pathParts.length - 1]
            .replace(/-/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase())
        : "";

    const getWelcomeName = () => {
      if (!user) return "";
      if (user.name && user.name.trim().length > 0) return user.name;
      if (user.first_name || user.last_name)
        return `${user.first_name || ""} ${user.last_name || ""}`.trim();
      return user.email || "";
    };

    const phoneText = (siteInfo && siteInfo.phone) || "+1 235 645 326";
    const phoneHref = `tel:${String(phoneText).replace(/\s+/g, "")}`;

    const safeWishlist = Number.isFinite(+wishlistCount) ? +wishlistCount : 0;
    const safeCart = Number.isFinite(+cartCount) ? +cartCount : 0;


    return (
      <>
        <header className="site-header dg-header">
          {/* Top thin bar */}
          <div className="top-header">
            <div className="container">
              <div className="row">
                <div className="col-8 col-sm-12 top-left">
                  {announcements && announcements.length > 0 ? (
                    announcements.length === 1 ? (
                      <span className="promo" dangerouslySetInnerHTML={{ __html: announcements[0].content }} />
                    ) : (
                      <div className="promo-slider" role="region" aria-label="Announcements">
                        <button
                          type="button"
                          className="promo-prev"
                          onClick={() => setActiveIndex((i) => (i - 1 + announcements.length) % announcements.length)}
                          aria-label="Previous announcement"
                        >
                          ‹
                        </button>

                        <div className="promo" key={announcements[activeIndex].id} dangerouslySetInnerHTML={{ __html: announcements[activeIndex].content }} />

                        <button
                          type="button"
                          className="promo-next"
                          onClick={() => setActiveIndex((i) => (i + 1) % announcements.length)}
                          aria-label="Next announcement"
                        >
                          ›
                        </button>
                      </div>
                    )
                  ) : null}

                  <Link className="shop-now" to="/shop">
                    Shop Now
                  </Link>
                </div>

                <div className="col-4 col-sm-12 top-right">
                  {/* show language select only when there are more than 1 visible language */}
                  {languages && languages.length > 1 ? (
                    <div className="language">
                      <select aria-label="Language" value={currentLang?.lang_locale || ""} onChange={handleLanguageChange}>
                        {languages.map((lang) => (
                          <option key={lang.lang_id ?? lang.lang_locale} value={lang.lang_locale}>
                            {lang.lang_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  {/* Phone with inline icon (no extra import) */}
                  <span className="phone">
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      aria-hidden="true"
                      className="phone-svg"
                    >
                      <path
                        fill="currentColor"
                        d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24 11.36 11.36 0 003.56.57 1 1 0 011 1v3.61a1 1 0 01-1 1A18.78 18.78 0 013 5a1 1 0 011-1h3.61a1 1 0 011 1 11.36 11.36 0 00.57 3.56 1 1 0 01-.24 1.01z"
                      />
                    </svg>
                    <a href={phoneHref}>{phoneText}</a>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main navbar */}
          <div className="navbar">
            <div className="container nav-inner">
              <div className="nav-left">
                <HamburgerMenu />
                <Link to="/" className="logo-link" aria-label="Go to homepage">
                  {siteInfo?.logo_url ? (
                    <img
                      src={siteInfo.logo_url}
                      alt={siteInfo.site_title || "Site"}
                      className="logo-img"
                      onError={(e) => { e.currentTarget.src = DefaultLogo; }}
                    />
                  ) : (
                    <img
                      src={DefaultLogo}
                      alt={siteInfo?.site_title || "Site"}
                      className="logo-img"
                    />
                  )}
                </Link>
              </div>

              <div className="nav-center">
                <Navigation />
              </div>

              <div className="nav-right">
                <div className="search">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const q = e.target.elements.q.value.trim();
                      if (q) window.location.href = `/shop/search?q=${encodeURIComponent(q)}`;
                    }}
                  >
                    <input
                      type="text"
                      name="q"
                      className="search-input"
                      placeholder="I’m looking for ....."
                      aria-label="Search"
                      defaultValue={new URLSearchParams(window.location.search).get("q") || ""}
                    />
                    <button type="submit" className="search-btn" style={{ background: "transparent", border: "none", padding: 0 }}>
                      <img src={SearchIcon} alt="Search" className="search-icon" />
                    </button>
                  </form>
                </div>

                {/* ✅ Wishlist with live badge */}
                <div className="icon-wrap wishlist">
                  <Link to="/wishlist" aria-label={`Wishlist (${safeWishlist})`}>
                    <img src={WishlistIcon} alt="Wishlist" />
                    <span className="badge" aria-live="polite">
                      {safeWishlist}
                    </span>
                  </Link>
                </div>

                {/* ✅ Cart: always show badge (0 when empty) */}
                <div className="icon-wrap cart">
                  <Link to="/cart" aria-label={`Cart (${safeCart})`}>
                    <img src={CartIcon} alt="Cart" />
                    <span className="badge" aria-live="polite">{safeCart}</span>
                  </Link>
                </div>

                {/* USER */}
                <div className="user-menu-container" ref={dropdownRef}>
                  {!user ? (
                    <img
                      src={UserIcon}
                      alt="User"
                      className="user-icon"
                      onClick={(e) => {
                        e.stopPropagation();     // ✅ prevent outside handlers from swallowing the click
                        setShowLogin(true);
                      }}
                    />
                  ) : (
                    <img
                      src={user.avatar || UserPlaceholder}
                      alt={getWelcomeName() || "User"}
                      className="user-icon user-avatar"
                      onClick={(e) => {
                        e.stopPropagation();     // ✅ keep dropdown toggle reliable
                        setShowDropdown((s) => !s);
                      }}
                      onError={(ev) => { ev.currentTarget.src = UserPlaceholder; }}
                    />
                  )}

                  {user && showDropdown && (
                    <div className="user-dropdown" role="menu" aria-label="User menu">
                      <div className="dropdown-header">
                        <strong>Welcome {getWelcomeName()}</strong>
                      </div>

                      <Link to="/user/profile" onClick={() => setShowDropdown(false)} className="dropdown-item">
                        <span className="ico" aria-hidden="true">
                          <svg viewBox="0 0 24 24"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z"/></svg>
                        </span>
                        Manage My Account
                      </Link>

                      <Link to="/user/orders" onClick={() => setShowDropdown(false)} className="dropdown-item">
                        <span className="ico" aria-hidden="true">
                          <svg viewBox="0 0 24 24"><path d="M7 7V6a5 5 0 0 1 10 0v1h3v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7zm2 0h6V6a3 3 0 0 0-6 0z"/></svg>
                        </span>
                        My Orders
                      </Link>

                      <Link to="/user/cancellations" onClick={() => setShowDropdown(false)} className="dropdown-item">
                        <span className="ico" aria-hidden="true">
                          <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2zm3.71 13.29-1.42 1.42L12 13.41l-2.29 2.3-1.42-1.42L10.59 12 8.29 9.71l1.42-1.42L12 10.59l2.29-2.3 1.42 1.42L13.41 12z"/></svg>
                        </span>
                        My Cancellations
                      </Link>

                      <Link to="/user/reviews" onClick={() => setShowDropdown(false)} className="dropdown-item">
                        <span className="ico" aria-hidden="true">
                          <svg viewBox="0 0 24 24"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
                        </span>
                        My Reviews
                      </Link>

                      <button type="button" onClick={handleLogoutAndRefresh} className="logout-btn dropdown-item">
                        <span className="ico" aria-hidden="true">
                          <svg viewBox="0 0 24 24"><path d="M10 17l-1.41-1.41L12.17 12 8.59 8.41 10 7l5 5zm-6-12h8v2H6v14h6v2H4z"/></svg>
                        </span>
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Hero banner */}
          {isHome ? (
            <HomeSlider />
          ) : (
            <div className="top-banner">
              <div className="container top-banner-inner">
                <h1 className="top-title">{title}</h1>
                <div className="breadcrumb">
                  <Link to="/">Home</Link>
                  {pathParts.map((part, index) => {
                    const link = "/" + pathParts.slice(0, index + 1).join("/");
                    const label = part.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
                    return (
                      <span key={index}>
                        {" / "}
                        {index === pathParts.length - 1 ? <strong>{label}</strong> : <Link to={link}>{label}</Link>}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </header>

        {/* POPUPS */}
        <LoginPopup
          isOpen={showLogin}
          onClose={() => setShowLogin(false)}
          onOpenRegister={() => {
            setShowLogin(false);
            setShowRegister(true);
          }}
          onOpenForgot={() => {
            setShowLogin(false);
            setShowForgot(true);
          }}
        />

        <RegisterPopup
          isOpen={showRegister}
          onClose={() => setShowRegister(false)}
          onOpenLogin={() => {
            setShowRegister(false);
            setShowLogin(true);
          }}
        />

        <ForgotPasswordPopup
          isOpen={showForgot}
          onClose={() => setShowForgot(false)}
          onOpenLogin={() => {
            setShowForgot(false);
            setShowLogin(true);
          }}
        />
      </>
    );
  };

  export default Header;
