import { publicSitemap } from "@/lib/publicSitemap";

// A single URL set fits comfortably at the root. No second fetch is needed.
export const dynamic = "force-static";
export const GET = publicSitemap;
