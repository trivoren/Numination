import type { Metadata } from "next";
import { Landing } from "./landing/Landing";

export const metadata: Metadata = {
  alternates: { canonical: "https://numination.app/" },
  other: {
    "business-profile-verification": "4R8kCllVLTgvLP9LgAeEeNkxzEBOMs0Y1a8qOQUHFeI",
  },
};

export default function Home() {
  return <Landing />;
}
