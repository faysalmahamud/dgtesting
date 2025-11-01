import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ContentAPI } from "../../api/apiService";
import { NotFound } from "../NotFound/NotFound";
import "./style.css";

export const DynamicPage = () => {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await ContentAPI.getPageByIdOrSlug(slug);
        const data = res?.data?.data || res?.data;

        if (!data || (!data.content && !data.raw_content)) {
          setNotFound(true);
          return;
        }

        // ✅ Normalize API response safely
        const normalize = (value) => {
          if (!value) return "";
          if (typeof value === "string") return value.trim();
          if (typeof value === "object") {
            // if the API sends object with HTML in a field, try to extract it
            if (Object.keys(value).length === 1 && typeof Object.values(value)[0] === "string") {
              return Object.values(value)[0];
            }
            return "";
          }
          return String(value);
        };

        data.content = normalize(data.content);
        data.raw_content = normalize(data.raw_content);

        setPage(data);
        setNotFound(false);
      } catch (err) {
        console.error("Failed to load page:", err.response?.data || err.message);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) return <p className="loading">Loading page...</p>;
  if (notFound) return <NotFound />;

  const hasHTML = (html) =>
    html && typeof html === "string" && html.replace(/<[^>]*>/g, "").trim().length > 0;

  return (
    <div className="dynamic-page container">
      <h1 className="page-title">{page?.name || page?.title}</h1>

      {/* ✅ Main Content: render HTML */}
      {hasHTML(page?.content) && (
        <div
          className="page-content"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      )}

      {/* ✅ Raw Content: render only if valid */}
      {hasHTML(page?.raw_content) && (
        <div
          className="raw-content"
          dangerouslySetInnerHTML={{ __html: page.raw_content }}
        />
      )}
    </div>
  );
};
