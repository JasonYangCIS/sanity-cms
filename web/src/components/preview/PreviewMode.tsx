"use client";
import { useSyncExternalStore } from "react";
import { VisualEditing } from "next-sanity/visual-editing";

const subscribe = () => () => {};

/** Click-to-edit overlays, plus a way out when previewing outside the Studio. */
export default function PreviewMode() {
  const standalone = useSyncExternalStore(
    subscribe,
    () => window.self === window.top && !window.opener,
    () => false,
  );
  return (
    <>
      <VisualEditing />
      {standalone && (
        // A plain link: leaving preview must not be prefetched.
        // eslint-disable-next-line @next/next/no-html-link-for-pages
        <a
          href="/api/draft-mode/disable"
          className="fixed bottom-4 right-4 z-50 border bg-card px-4 py-2 font-mono text-xs"
        >
          Showing drafts · Exit preview
        </a>
      )}
    </>
  );
}
