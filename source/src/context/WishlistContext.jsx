// src/context/WishlistContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { EcommerceAPI } from "../api/apiService";
import { toast } from "react-toastify";

// ✅ Always initialize context with `null` (avoids mismatched exports)
const WishlistContext = createContext(null);

export const WishlistProvider = React.memo(function WishlistProvider({ children }) {
  const [wishlistId, setWishlistId] = useState(
    localStorage.getItem("wishlist_id") || null
  );
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // 🌀 Refresh wishlist (GET /wishlist/{id})
  const refreshWishlist = async (id = wishlistId) => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await EcommerceAPI.cwishlist(id);
      const itemsObj = res?.data?.data?.items || {};
      const items = Object.values(itemsObj);
      setWishlistItems(items);
      setWishlistCount(items.length);
    } catch (err) {
      console.warn("Wishlist fetch failed:", err.response?.data || err.message);

      if (err?.response?.status === 404 || err?.response?.status === 422) {
        console.log("🩹 Wishlist invalid — clearing local ID");
        localStorage.removeItem("wishlist_id");
        setWishlistId(null);
      }

      setWishlistItems([]);
      setWishlistCount(0);
    } finally {
      setLoading(false);
    }
  };

  // ❤️ Add item (POST /wishlist or /wishlist/{id})
  const addToWishlist = async (productId) => {
    if (!productId) return;

    try {
      setLoading(true);
      const res = await EcommerceAPI.caddWishlist(productId, wishlistId);
      const newId = res?.data?.id;

      if (newId && newId !== wishlistId) {
        localStorage.setItem("wishlist_id", newId);
        setWishlistId(newId);
      }

      toast.success("❤️ Added to wishlist!");
      window.dispatchEvent(new Event("wishlist-updated"));
      await refreshWishlist(newId || wishlistId);
      return res;
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to add to wishlist.";
      toast.error(msg);
      console.error("❌ Add wishlist error:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🤍 Remove item (DELETE /wishlist/{id})
  const removeFromWishlist = async (productId) => {
    if (!wishlistId || !productId) {
      toast.warn("Wishlist or product not found.");
      return;
    }

    try {
      setLoading(true);
      await EcommerceAPI.cremoveWishlist(wishlistId, productId);
      toast.info("🤍 Removed from wishlist!");
      window.dispatchEvent(new Event("wishlist-updated"));
      await refreshWishlist(wishlistId);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to remove wishlist item.";
      toast.error(msg);
      console.error("❌ Remove wishlist error:", err?.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  // 🔁 Sync wishlist with storage + events
  useEffect(() => {
    if (wishlistId) refreshWishlist(wishlistId);

    const handleStorageChange = (e) => {
      if (e.key === "wishlist_id") setWishlistId(e.newValue);
    };

    const handleWishlistUpdate = () => refreshWishlist(wishlistId);

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("wishlist-updated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("wishlist-updated", handleWishlistUpdate);
    };
  }, [wishlistId]);

  return (
    <WishlistContext.Provider
      value={{
        wishlistId,
        wishlistItems,
        wishlistCount,
        loading,
        refreshWishlist,
        addToWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
});

// ✅ Stable hook export (never re-created on HMR)
export const useWishlist = () => useContext(WishlistContext);
