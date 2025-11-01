import React, { useEffect, useState } from "react";
import { Details } from "./sections/Details";
import { EcommerceAPI } from "../../api/apiService"; // adjust path
import "./style.css";

export const User = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Simulated API call
        const res = await EcommerceAPI.userProfile();
        setUser(res?.data || {});
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  if (loading) return <div className="user-loading">Loading...</div>;

  return (
    <section className="user-account-section">
      <div className="container">
        <Details user={user} />
      </div>
    </section>
  );
};
