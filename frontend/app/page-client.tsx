"use client";

import { useRouter } from "next/navigation";
import LandingPage from "../components/LandingPage";

export default function LandingClient() {
  const router = useRouter();
  return (
    <LandingPage
      onGetStarted={() => router.push("/signup")}
      onSeeDemo={() => router.push("/login")}
    />
  );
}
