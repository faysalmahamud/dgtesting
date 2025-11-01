import React, { createContext, useContext, useEffect, useState } from "react";
import { EcommerceAPI } from "../api/apiService";
import { toast } from "react-toastify";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cartId, setCartId] = useState(localStorage.getItem("cart_id") || null);

  /* ---------------------------------
   * Local Storage Helpers
   * --------------------------------- */
  const saveCartLocal = (data) => {
    if (!data) return;
    try {
      localStorage.setItem("cart_data", JSON.stringify(data));
      if (data.id) {
        localStorage.setItem("cart_id", data.id);
        setCartId(data.id);
      }
    } catch (e) {
      console.warn("LocalStorage save error:", e);
    }
  };

  const readCartLocal = () => {
    try {
      const raw = localStorage.getItem("cart_data");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  /* ---------------------------------
   * Initial Load
   * --------------------------------- */
  useEffect(() => {
    const cached = readCartLocal();
    if (cached) setCart(cached);
    if (cartId) loadCart(cartId);
    loadWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------------------------
   * Utilities
   * --------------------------------- */
  const currentQtyOf = (productId) => {
    const items = cart?.cart_items ? Object.values(cart.cart_items) : [];
    const found = items.find((it) => String(it.id) === String(productId));
    return parseInt(found?.quantity ?? found?.qty ?? 0, 10) || 0;
  };

  /* ---------------------------------
   * Load Cart by ID
   * --------------------------------- */
  const loadCart = async (id = cartId) => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await EcommerceAPI.getCart(id); // GET /api/v1/ecommerce/cart/{id}
      const data = res?.data?.data || res?.data;
      if (data?.id) {
        setCart(data);
        saveCartLocal(data);
      }
    } catch (err) {
      console.warn("Cart load failed:", err?.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------
   * Add to Cart
   * --------------------------------- */
  const addToCart = async (productId, qty = 1) => {
    if (!productId) return toast.error("Invalid product.");
    setLoading(true);

    try {
      const payload = { product_id: Number(productId), qty: Number(qty) || 1 };

      const res = cartId
        ? await EcommerceAPI.addToExistingCart(cartId, payload) // POST /ecommerce/cart/{id}
        : await EcommerceAPI.addToCart(payload);                // POST /ecommerce/cart

      const data = res?.data?.data || res?.data;

      if (data?.id) {
        setCart(data);
        saveCartLocal(data);
        toast.success("🛒 Added to cart!");
      } else {
        // some builds respond without wrapping; still save if shaped like cart
        if (data?.cart_items) {
          setCart(data);
          saveCartLocal(data);
          toast.success("🛒 Added to cart!");
        } else {
          toast.error("Could not add to cart.");
        }
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to add to cart.";
      toast.error(msg);
      console.error("Add to cart error:", err?.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------
   * Update quantity (PUT)
   * --------------------------------- */
  const updateCartItem = async (productId, qty) => {
    if (!productId || !cartId) {
      toast.warn("Cart or product not found.");
      return;
    }

    setLoading(true);
    try {
      const res = await EcommerceAPI.updateCart(cartId, {
        product_id: Number(productId),
        qty: Number(qty),
      }); // PUT /ecommerce/cart/{id}

      const data = res?.data?.data || res?.data;
      if (data?.cart_items) {
        setCart(data);
        saveCartLocal(data);
        toast.success("✅ Quantity updated!");
      } else {
        // some builds put cart directly in res.data
        if (data?.id) {
          setCart(data);
          saveCartLocal(data);
          toast.success("✅ Quantity updated!");
        } else {
          toast.error("Failed to update quantity.");
        }
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to update quantity.";
      toast.error(msg);
      console.error("❌ Update failed:", err?.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------
   * Remove line (DELETE)
   * Botble requires BOTH product_id AND qty in request body.
   * --------------------------------- */
  const removeCartItem = async (productId) => {
    if (!productId || !cartId) {
      toast.warn("Cart or product not found.");
      return;
    }

    const qty = currentQtyOf(productId);
    if (qty <= 0) {
      toast.warn("Item not found in cart.");
      return;
    }

    setLoading(true);
    try {
      const res = await EcommerceAPI.removeFromCart(cartId, {
        product_id: Number(productId),
        qty: Number(qty),
      }); // DELETE /ecommerce/cart/{id}  with {data:{product_id,qty}}

      const data = res?.data?.data || res?.data;
      if (data?.cart_items || data?.id) {
        setCart(data);
        saveCartLocal(data);
        toast.info("🗑️ Item removed successfully!");
      } else {
        // Some responses only emit a message; re-fetch to sync
        await loadCart();
        toast.info("🗑️ Item removed.");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Error removing item.";
      toast.error(msg);
      console.error("❌ Remove failed:", err?.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------
   * Clear whole cart (custom route)
   * --------------------------------- */
  const clearCart = async () => {
    setLoading(true);
    try {
      await EcommerceAPI.clearCart(); // POST /api/v1/clear-cart
      setCart({});
      localStorage.removeItem("cart_data");
      localStorage.removeItem("cart_id");
      setCartId(null);
      toast.info("🧹 Cart cleared successfully!");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Error clearing cart.";
      toast.error(msg);
      console.error("❌ Clear cart failed:", err?.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------
   * Coupons
   * --------------------------------- */
  const applyCoupon = async (code) => {
    if (!code) return toast.warn("Please enter a coupon code.");
    if (!cartId) return toast.warn("Cart not found.");
    setLoading(true);

    try {
      const res = await EcommerceAPI.applyCoupon({
        coupon_code: code,
        cart_id: cartId,
      });
      const data = res?.data?.data || res?.data;
      if (data?.id || data?.cart_items) {
        setCart(data);
        saveCartLocal(data);
        toast.success("🎟️ Coupon applied!");
      } else {
        toast.error("Failed to apply coupon.");
      }
    } catch {
      toast.error("Invalid or expired coupon.");
    } finally {
      setLoading(false);
    }
  };

  const removeCoupon = async () => {
    if (!cartId) return toast.warn("Cart not found.");
    setLoading(true);
    try {
      const res = await EcommerceAPI.removeCoupon({ cart_id: cartId });
      const data = res?.data?.data || res?.data;
      if (data?.id || data?.cart_items) {
        setCart(data);
        saveCartLocal(data);
        toast.info("Coupon removed.");
      } else {
        await loadCart();
        toast.info("Coupon removed.");
      }
    } catch {
      toast.error("Error removing coupon.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------
   * Wishlist (left as-is; uses your API)
   * --------------------------------- */
  const loadWishlist = async () => {
    try {
      // If you use wishlistId flow, pass it here. Keeping loose per your app.
      const res = await EcommerceAPI.wishlist?.();
      const data = res?.data?.data || res?.data || [];
      setWishlistItems(Array.isArray(data) ? data : Object.values(data?.items || {}));
    } catch (err) {
      // silent
    }
  };

  /* ---------------------------------
   * Provide
   * --------------------------------- */
  return (
    <CartContext.Provider
      value={{
        cart,
        cartItems: Object.values(cart?.cart_items || {}),
        cartCount:
          cart?.count ??
          Object.values(cart?.cart_items || {}).reduce(
            (a, it) => a + (parseInt(it.quantity ?? it.qty ?? 1, 10) || 0),
            0
          ),
        wishlistItems,
        wishlistCount: wishlistItems.length,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        loadCart,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
