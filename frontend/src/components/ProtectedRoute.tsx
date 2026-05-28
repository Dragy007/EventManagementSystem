"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: Array<"STUDENT" | "ORGANIZER" | "ADMIN">;
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // 1. If not logged in at all, kick to login
    if (!user) {
      router.push("/login");
      return;
    }

    // 2. If logged in, but role is not in the allowed list, kick them to their own dashboard
    if (!allowedRoles.includes(user.role)) {
      if (user.role === "STUDENT") router.push("/student");
      else if (user.role === "ORGANIZER") router.push("/organizer");
      else if (user.role === "ADMIN") router.push("/admin");
      return;
    }

    // 3. If they passed both checks, they are authorized to view this page!
    setIsAuthorized(true);
  }, [user, allowedRoles, router]);

  // While checking, show a tiny loading state (or nothing) to prevent UI flickering
  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return <>{children}</>;
}
