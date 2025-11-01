import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../../../api/apiService";
import "./style.css";

const CommentsForm = ({ onCommentAdded }) => {
  const { slug } = useParams();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ success: "", error: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ success: "", error: "" });

    try {
      // ✅ Adjust endpoint to your backend
      const res = await api.post(`/api/v1/posts/${slug}/comments`, {
        name: form.name,
        email: form.email,
        content: form.message,
      });

      if (res.status === 200 || res.status === 201) {
        setStatus({ success: "✅ Comment submitted successfully!", error: "" });
        setForm({ name: "", email: "", message: "" });
        if (onCommentAdded) onCommentAdded();
      } else {
        setStatus({ success: "", error: "❌ Something went wrong." });
      }
    } catch (err) {
      console.error("❌ Comment submission failed:", err);
      setStatus({
        success: "",
        error: "Server error: Unable to submit your comment.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="comments-form">
      <h3>Leave a Comment</h3>

      {status.success && <p className="success-message">{status.success}</p>}
      {status.error && <p className="error-message">{status.error}</p>}

      <form onSubmit={handleSubmit}>
        <textarea
          name="message"
          placeholder="Write your comment..."
          value={form.message}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Your Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="name"
          placeholder="Your Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default CommentsForm;
