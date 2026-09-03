"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthPages from "../../components/AuthPages";
import { setAuthToken, setRefreshToken } from "../../lib/api";

const roleHome: Record<string, string> = {
  ADMIN: "/dashboard",
  STAFF: "/dashboard/leads",
  ACCOUNTANT: "/dashboard/invoices",
  SITE_SUPERVISOR: "/dashboard/projects",
  LABOUR_MANAGER: "/dashboard/labour",
  EMPLOYEE: "/dashboard"
};

export default function AuthPageClient({ initialScreen }: { initialScreen: "login" | "signup" }) {
  const router = useRouter();
  const [screen, setScreen] = useState(initialScreen);

  const handleSuccess = (payload: any) => {
    setAuthToken(payload.accessToken);
    if (payload.refreshToken) {
      setRefreshToken(payload.refreshToken);
    }
    localStorage.setItem("interior_erp_user", JSON.stringify(payload.user));
    router.push(roleHome[payload.user?.role] || "/dashboard");
  };

  return (
    <AuthPages
      activeScreen={screen}
      setActiveScreen={setScreen}
      onLoginSuccess={handleSuccess}
      onSignupSuccess={() => undefined}
      onBackToLanding={() => router.push("/")}
    />
  );
}
