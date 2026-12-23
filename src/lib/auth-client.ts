import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
  /\/+$/,
  "",
);

export const authClient = createAuthClient({
  baseURL:
    configuredSiteUrl ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000"),
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

