"use client";

import { useEffect } from "react";
import { useConvexAuth, useMutation } from "convex/react";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { api } from "@/convex/_generated/api";

/**
 * Convex 認証が成立した直後に WorkOS の user 情報を Convex の users テーブルに同期する。
 * 子コンポーネントは描画しない。
 */
export function UserBootstrap() {
  const { isAuthenticated } = useConvexAuth();
  const { user } = useAuth();
  const getOrCreateMe = useMutation(api.users.getOrCreateMe);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    getOrCreateMe({
      email: user.email,
      firstName: user.firstName ?? undefined,
      lastName: user.lastName ?? undefined,
      profilePictureUrl: user.profilePictureUrl ?? undefined,
    }).catch((err) => {
      console.error("Failed to sync user to Convex", err);
    });
  }, [isAuthenticated, user, getOrCreateMe]);

  return null;
}
