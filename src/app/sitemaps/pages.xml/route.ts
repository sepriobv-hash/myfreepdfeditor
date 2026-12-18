import { publicSitemap } from "@/lib/publicSitemap";

// Preserve the previously submitted address for crawlers that still use it.
export const dynamic = "force-static";
export const GET = publicSitemap;
