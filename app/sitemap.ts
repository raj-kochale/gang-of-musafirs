import type { MetadataRoute } from "next";

const baseUrl = "https://www.gangofmusafirs.com";
const lastModified = new Date("2026-12-08T18:33:31.710Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Array<[
    path: string,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: number,
  ]> = [
    ["", "weekly", 1],
    ["/packages", "weekly", 0.9],
    ["/contact", "monthly", 0.8],
    ["/blog", "weekly", 0.7],
    ["/privacy-policy", "yearly", 0.3],
    ["/terms-and-conditions", "yearly", 0.3],
    ["/disclaimer", "yearly", 0.3],
    ["/packages/manali-adventure-escape", "weekly", 0.8],
    ["/packages/goa-beach-bonanza", "weekly", 0.8],
    ["/packages/rishikesh-adventure-rush", "weekly", 0.8],
    ["/packages/rajasthan-royal-journey", "weekly", 0.8],
    ["/packages/coorg-coffee-trails", "weekly", 0.8],
  ];

  return pages.map(([path, changeFrequency, priority]) => ({
    url: `${baseUrl}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
