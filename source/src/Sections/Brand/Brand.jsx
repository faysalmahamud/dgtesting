import React, { useEffect, useState } from "react";
import { EcommerceAPI } from "../../api/apiService";
import "./style.css";

export const Brand = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await EcommerceAPI.productBrands();
        const allBrands = res?.data?.data || [];

        const featuredBrands = allBrands
          .filter((b) => b.is_featured)
          .slice(-5)
          .reverse();

        setBrands(featuredBrands);
      } catch (err) {
        console.error("❌ Failed to load brands:", err);
        setBrands([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="loading">Loading brands...</p>;
  if (!brands.length) return <p>No featured brands found.</p>;

  return (
    <section className="brand-section">
      <div className="container">
        <div className="row brand-row">
          {brands.map((brand) => (
            <div
              key={brand.id}
              className="col-2 col-sm-6 col-md-4 col-lg-2 brand-col"
            >
              <img
                src={
                  brand.logo_with_sizes?.medium ||
                  brand.logo ||
                  "/assets/image/placeholder.png"
                }
                alt={brand.name}
                className="brand-logo"
                onError={(e) => (e.target.src = "/assets/image/placeholder.png")}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
