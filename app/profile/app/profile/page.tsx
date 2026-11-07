import type { Metadata } from "next";
import ProfileClient from "../../ProfileClient";
import "./profile.css";

export const metadata: Metadata = {
  title: "Perfil y configuración | Numination",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return <ProfileClient />;
}
