import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pageMeta } from "../data/content.js";

export default function Seo() {
  const { pathname } = useLocation();
  const meta = pageMeta[pathname] || pageMeta["/"];

  useEffect(() => {
    document.title = meta.title;
    const update = (selector, value, attribute = "content") => {
      const element = document.querySelector(selector);
      if (element) element.setAttribute(attribute, value);
    };
    update('meta[name="description"]', meta.description);
    update('meta[property="og:title"]', meta.title);
    update('meta[property="og:description"]', meta.description);
    update('meta[property="og:url"]', `https://excelmedia.in${pathname}`);
    update('link[rel="canonical"]', `https://excelmedia.in${pathname}`, "href");
  }, [meta, pathname]);

  return null;
}
