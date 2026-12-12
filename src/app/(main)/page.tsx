import { LandingPage } from "@/components/landing/LandingPage";
import { pageMetadata } from "@/lib/pageMetadata";

export const metadata = pageMetadata("/");

export default function HomePage() {
  return <LandingPage locale="en" />;
}
