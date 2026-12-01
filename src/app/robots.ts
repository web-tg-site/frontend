import type { MetadataRoute } from "next";

const DOMAIN = "https://sway-media.ru";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/admin/", "/api/", "/personal-selection/"],
        },
        sitemap: `${DOMAIN}/sitemap.xml`,
    };
}
