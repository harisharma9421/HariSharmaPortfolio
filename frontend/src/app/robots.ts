import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Prevent search engines from indexing Vercel Preview (pre-production) deployments
  const isPreview = process.env.VERCEL_ENV === "preview";
  if (isPreview) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
  };
}
