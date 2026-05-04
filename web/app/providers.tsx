"use client";

import { ReactNode, useCallback, useMemo } from "react";
import { ConvexReactClient, ConvexProviderWithAuth } from "convex/react";
import { AuthKitProvider, useAuth, useAccessToken } from "@workos-inc/authkit-nextjs/components";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

function useAuthForConvex() {
  const { user, loading } = useAuth();
  const { accessToken, getAccessToken, loading: tokenLoading } = useAccessToken();

  const fetchAccessToken = useCallback(
    async ({ forceRefreshToken }: { forceRefreshToken: boolean }) => {
      if (forceRefreshToken) {
        const refreshed = await getAccessToken();
        return refreshed ?? null;
      }
      return accessToken ?? (await getAccessToken()) ?? null;
    },
    [accessToken, getAccessToken],
  );

  return useMemo(
    () => ({
      isLoading: loading || tokenLoading,
      isAuthenticated: !!user,
      fetchAccessToken,
    }),
    [loading, tokenLoading, user, fetchAccessToken],
  );
}

function ConvexAuthBridge({ children }: { children: ReactNode }) {
  return (
    <ConvexProviderWithAuth client={convex} useAuth={useAuthForConvex}>
      {children}
    </ConvexProviderWithAuth>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthKitProvider>
      <ConvexAuthBridge>{children}</ConvexAuthBridge>
    </AuthKitProvider>
  );
}
