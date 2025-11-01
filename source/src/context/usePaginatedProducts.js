// ✅ /src/hooks/usePaginatedProducts.js
import { useEffect, useState } from "react";
import { EcommerceAPI } from "../api/apiService";

export const usePaginatedProducts = ({ type = "all", slug = "", page = 1 }) => {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [title, setTitle] = useState("Shop");
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    categories: [],
    colors: [],
    sizes: [],
    priceRange: [0, 0],
  });

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        // Fetch product categories and attributes (for filters)
        const [categoryRes, productRes] = await Promise.all([
          EcommerceAPI.productCategories(),
          type === "category" && slug
            ? EcommerceAPI.productCategoryBySlug(slug)
            : EcommerceAPI.products(),
        ]);

        const categories = categoryRes?.data?.data || [];
        const fetchedProducts =
          type === "category" && slug
            ? productRes?.data?.data?.products?.data ||
              productRes?.data?.data ||
              []
            : productRes?.data?.data || [];

        const allPrices = fetchedProducts.map((p) => p.price || 0);
        const minPrice = Math.min(...allPrices);
        const maxPrice = Math.max(...allPrices);

        // Extract sizes/colors dynamically if attributes exist
        const colors = Array.from(
          new Set(
            fetchedProducts
              .flatMap((p) => p.variations || [])
              .map((v) => v.color)
              .filter(Boolean)
          )
        );

        const sizes = Array.from(
          new Set(
            fetchedProducts
              .flatMap((p) => p.variations || [])
              .map((v) => v.size)
              .filter(Boolean)
          )
        );

        setFilters({
          categories,
          colors,
          sizes,
          priceRange: [minPrice || 0, maxPrice || 0],
        });

        setProducts(fetchedProducts);
        setMeta(productRes?.data?.meta || null);
        setTitle(
          type === "category"
            ? productRes?.data?.data?.name || slug
            : "All Products"
        );
      } catch (error) {
        console.error("❌ usePaginatedProducts error:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, [type, slug, page]);

  return { products, meta, filters, title, loading };
};
