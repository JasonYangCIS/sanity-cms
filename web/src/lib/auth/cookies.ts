import "server-only";
import { env } from "@/lib/env";

export const COOKIE_NAMES = { cartId: "cart_id" } as const;

export const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: env.NODE_ENV === "production",
  path: "/",
};
