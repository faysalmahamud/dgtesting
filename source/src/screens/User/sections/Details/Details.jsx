import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { EcommerceAPI } from "../../../../api/apiService";

import { AddressBook } from "./AddressBook";
import { WishlistTab } from "./WishlistTab";
import { OrdersTab } from "./OrdersTab";
import { CancellationsTab } from "./CancellationsTab";
import { ReviewsTab } from "./ReviewsTab";

import "./style.css";

export const Details = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // ✅ Get tab from URL (?tab=wishlist)
  const params = new URLSearchParams(location.search);
  const initialTab = params.get("tab") || "profile";
  const [activeTab, setActiveTab] = useState(initialTab);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  // ✅ Sync tab with URL
  useEffect(() => {
    const url = `/user/profile?tab=${activeTab}`;
    if (location.pathname + location.search !== url) {
      navigate(url, { replace: true });
    }
  }, [activeTab]);

  // ✅ Load user profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await EcommerceAPI.userProfile();
        const user = res?.data?.data || {};
        const [firstName, ...rest] = (user.name || "").trim().split(" ");
        const lastName = rest.join(" ");
        setFormData({
          first_name: firstName || "",
          last_name: lastName || "",
          email: user.email || "",
          current_password: "",
          new_password: "",
          confirm_password: "",
        });
      } catch (err) {
        console.error("❌ Failed to load user:", err);
      }
    };
    loadProfile();
  }, []);

  // ✅ Handle change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Save profile
  const handleSave = async () => {
    try {
      setLoading(true);
      const payload = {
        name: `${formData.first_name} ${formData.last_name}`.trim(),
      };
      await EcommerceAPI.updateProfile(payload);

      if (formData.current_password && formData.new_password) {
        if (formData.new_password !== formData.confirm_password) {
          alert("❌ Passwords do not match!");
          setLoading(false);
          return;
        }
        await EcommerceAPI.updatePassword({
          current_password: formData.current_password,
          new_password: formData.new_password,
          confirm_password: formData.confirm_password,
        });
      }

      alert("✅ Profile updated successfully!");
    } catch (err) {
      console.error("⚠️ Save failed:", err.response || err);
      alert("⚠️ Failed to save changes. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="account-wrapper">
      {/* ===== Sidebar ===== */}
      <aside className="account-sidebar">
        <p className="greeting">
          Hello, {formData.first_name || "User"} {formData.last_name}
        </p>

        <div className="sidebar-group">
          <h4 className="sidebar-title">Manage My Account</h4>
          <ul>
            {[
              { id: "profile", label: "My Profile" },
              { id: "address", label: "Address Book" },
              { id: "wishlist", label: "Wishlist" },
              { id: "orders", label: "My Orders" },
              { id: "cancel", label: "My Cancellations" },
              { id: "reviews", label: "My Reviews" },
            ].map((item) => (
              <li
                key={item.id}
                className={activeTab === item.id ? "active" : ""}
                onClick={() => setActiveTab(item.id)}
              >
                {item.label}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* ===== Main Content ===== */}
      <main className="account-content">
        {/* === PROFILE TAB === */}
        {activeTab === "profile" && (
          <div className="profile-card">
            <div className="card-header">
              <h3>Edit Your Profile</h3>
            </div>

            <div className="card-body">
              {/* Name & Email */}
              <div className="form-grid">
                <div className="form-row">
                  <label>First Name</label>
                  <input
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    placeholder="First Name"
                  />
                </div>
                <div className="form-row">
                  <label>Last Name</label>
                  <input
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    placeholder="Last Name"
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-row">
                  <label>Email</label>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    disabled
                  />
                </div>
              </div>

              {/* Password Section */}
              <div className="password-card">
                <h4>Password Changes</h4>
                <div className="password-fields">
                  <input
                    type="password"
                    name="current_password"
                    placeholder="Current Password"
                    onChange={handleChange}
                  />
                  <input
                    type="password"
                    name="new_password"
                    placeholder="New Password"
                    onChange={handleChange}
                  />
                  <input
                    type="password"
                    name="confirm_password"
                    placeholder="Confirm New Password"
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-footer">
                <button
                  className="save-btn"
                  onClick={handleSave}
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === ADDRESS TAB === */}
        {activeTab === "address" && (
          <div className="profile-card">
            <div className="card-header">
              <h3>My Address Book</h3>
            </div>
            <AddressBook />
          </div>
        )}

        {/* === WISHLIST TAB === */}
        {activeTab === "wishlist" && (
          <div className="profile-card">
            <div className="card-header">
              <h3>My Wishlist</h3>
            </div>
            <WishlistTab />
          </div>
        )}

        {/* === ORDERS TAB === */}
        {activeTab === "orders" && <OrdersTab />}

        {/* === CANCELLATIONS TAB === */}
        {activeTab === "cancel" && <CancellationsTab />}

        {/* === REVIEWS TAB === */}
        {activeTab === "reviews" && <ReviewsTab />}
      </main>
    </div>
  );
};
