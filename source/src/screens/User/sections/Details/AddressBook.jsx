import React, { useEffect, useState } from "react";
import { EcommerceAPI } from "../../../../api/apiService";
import "./style.css";

export const AddressBook = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
    country: "",
    state: "",
    city: "",
    address: "",
    zip_code: "",
    is_default: false,
  });
  const [editing, setEditing] = useState(false);

  // ✅ Load addresses
  const loadAddresses = async () => {
    try {
      const res = await EcommerceAPI.userAddresses();
      setAddresses(res?.data?.data || []);
    } catch (err) {
      console.error("Failed to load addresses:", err);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  // ✅ Handle form change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  // ✅ Validate before save
  const validateForm = () => {
    const requiredFields = [
      "name",
      "email",
      "phone",
      "country",
      "state",
      "city",
      "address",
    ];

    for (const field of requiredFields) {
      if (!form[field]?.trim()) {
        alert(`⚠️ ${field.charAt(0).toUpperCase() + field.slice(1)} is required.`);
        return false;
      }
    }
    return true;
  };

  // ✅ Add or update address
  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      if (editing) {
        await EcommerceAPI.updateAddress(form.id, form);
        alert("✅ Address updated successfully!");
      } else {
        await EcommerceAPI.createAddress(form);
        alert("✅ Address added successfully!");
      }
      resetForm();
      loadAddresses();
    } catch (err) {
      console.error("Save failed:", err);
      alert("⚠️ Failed to save address. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete address
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      await EcommerceAPI.deleteAddress(id);
      alert("✅ Address deleted!");
      loadAddresses();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  // ✅ Edit address
  const handleEdit = (addr) => {
    setForm({ ...addr, is_default: !!addr.is_default });
    setEditing(true);
  };

  // ✅ Reset form
  const resetForm = () => {
    setForm({
      id: null,
      name: "",
      email: "",
      phone: "",
      country: "",
      state: "",
      city: "",
      address: "",
      zip_code: "",
      is_default: false,
    });
    setEditing(false);
  };

  return (
    <div className="address-book-wrapper">
      {/* Address list */}
      <div className="address-list">
        {addresses.length === 0 ? (
          <p className="empty">No saved addresses yet.</p>
        ) : (
          addresses.map((addr) => (
            <div
              key={addr.id}
              className={`address-card ${addr.is_default ? "default" : ""}`}
            >
              <div>
                <h4>{addr.name}</h4>
                <p>{addr.full_address || addr.address}</p>
                <p>
                  {addr.city}, {addr.state}, {addr.country}
                </p>
                <p>{addr.phone}</p>
                <p>{addr.email}</p>
              </div>
              <div className="address-actions">
                <button
                  className="edit-btn"
                  onClick={() => handleEdit(addr)}
                >
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(addr.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Form */}
      <div className="address-form">
        <h4>{editing ? "Edit Address" : "Add New Address"}</h4>

        <div className="form-grid">
          <input
            name="name"
            placeholder="Full Name *"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Email *"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            name="phone"
            placeholder="Phone *"
            value={form.phone}
            onChange={handleChange}
            required
          />
          <input
            name="country"
            placeholder="Country *"
            value={form.country}
            onChange={handleChange}
            required
          />
          <input
            name="state"
            placeholder="State *"
            value={form.state}
            onChange={handleChange}
            required
          />
          <input
            name="city"
            placeholder="City *"
            value={form.city}
            onChange={handleChange}
            required
          />
          <input
            name="address"
            placeholder="Street Address *"
            value={form.address}
            onChange={handleChange}
            required
          />
          <input
            name="zip_code"
            placeholder="Zip Code"
            value={form.zip_code}
            onChange={handleChange}
          />
          <label className="checkbox">
            <input
              type="checkbox"
              name="is_default"
              checked={form.is_default}
              onChange={handleChange}
            />
            Set as default address
          </label>
        </div>

        <div className="form-footer">
          <button
            className="save-btn"
            onClick={handleSave}
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : editing
              ? "Update Address"
              : "Add Address"}
          </button>
          {editing && (
            <button className="cancel-btn" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
