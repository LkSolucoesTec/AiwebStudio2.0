import { useEffect } from "react";

function ensureMeta(name: string, attribute: "name" | "property") {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}='${name}']`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, name);
    document.head.appendChild(tag);
  }
  return tag;
}

export function useSeo({ title, description, lang }: { title: string; description: string; lang?: string }) {
  useEffect(() => {
    document.title = title;
    if (lang) document.documentElement.lang = lang;

    ensureMeta("description", "name").setAttribute("content", description);
    ensureMeta("og:title", "property").setAttribute("content", title);
    ensureMeta("og:description", "property").setAttribute("content", description);
    ensureMeta("twitter:title", "name").setAttribute("content", title);
    ensureMeta("twitter:description", "name").setAttribute("content", description);

    let canonical = document.head.querySelector<HTMLLinkElement>("link[rel='canonical']");
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.href;
  }, [description, title]);
}
