// ✅ /src/hooks/usePaginatedContent.js
import { useEffect, useState } from "react";
import { ContentAPI } from "../api/apiService";

export const usePaginatedContent = ({ type = "posts", slug = "", page = 1 }) => {
  const [data, setData] = useState([]);
  const [meta, setMeta] = useState(null);
  const [title, setTitle] = useState("Our Blog");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError(null);

        let res;

        if (type === "category" && slug) {
          // ✅ Fetch category and its posts
          res = await ContentAPI.categoryBySlug(slug);
          const category = res?.data?.data;
          setData(category?.posts?.data || []);
          setMeta(category?.posts?.meta || null);
          setTitle(category?.name || slug);
        } else if (type === "tag" && slug) {
          // ✅ Fetch tag posts (API might differ, fallback if no tag API)
          const tagsRes = await ContentAPI.tags();
          const tagList = tagsRes?.data?.data || [];
          const tagObj = tagList.find((t) => t.slug === slug);
          setTitle(tagObj?.name || slug);

          const postRes = await ContentAPI.posts();
          const tagPosts = postRes?.data?.data?.filter((p) =>
            p.tags?.some((t) => t.slug === slug)
          );
          setData(tagPosts || []);
        } else {
          // ✅ All posts
          res = await ContentAPI.posts();
          setData(res?.data?.data || []);
          setMeta(res?.data?.meta || null);
          setTitle("Our Blog");
        }
      } catch (err) {
        console.error("usePaginatedContent error:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [type, slug, page]);

  return { data, meta, title, loading, error };
};
