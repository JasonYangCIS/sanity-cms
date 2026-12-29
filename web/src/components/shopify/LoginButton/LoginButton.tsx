import { Button } from "@jasonyangcis/core-ui";

export default function LoginButton({ label = "Log in" }: { label?: string | null }) {
  return (
    <Button asChild variant="outline">
      {/* A plain link: prefetching this route would start a Shopify sign-in. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/api/auth/login">{label ?? "Log in"}</a>
    </Button>
  );
}
