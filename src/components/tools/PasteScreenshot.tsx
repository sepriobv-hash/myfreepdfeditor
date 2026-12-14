"use client";
import { useEffect, useRef, useState } from "react";
import { ClipboardPaste } from "lucide-react";
import type { ScreenCopy } from "@/lib/documents/screenCopy";
import { isScreenshot } from "@/lib/documents/screenshots";

// Never read a clipboard on mount, focus or file change. Only handle explicit
// paste actions while the empty file picker is on screen.
export function PasteScreenshot({
  copy,
  onFiles,
}: {
  copy: ScreenCopy;
  onFiles: (files: File[]) => void;
}) {
  const [supported, setSupported] = useState(false);
  const [failed, fail] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  useEffect(() => {
    setSupported(typeof navigator.clipboard?.read === "function");
    active.current = true;
    const paste = (event: ClipboardEvent) => {
      if (
        event.defaultPrevented ||
        (event.target instanceof HTMLElement &&
          event.target.closest(
            "input:not([type=file]), textarea, [contenteditable=true]",
          ))
      )
        return;
      const files = Array.from(event.clipboardData?.files ?? []).filter(
        isScreenshot,
      );
      if (files.length) {
        event.preventDefault();
        onFiles(files);
      }
    };
    document.addEventListener("paste", paste);
    return () => {
      active.current = false;
      document.removeEventListener("paste", paste);
    };
  }, [onFiles]);
  async function read() {
    fail(false);
    setBusy(true);
    try {
      const items = await navigator.clipboard.read();
      const images: File[] = [];
      for (const item of items) {
        const type = ["image/png", "image/jpeg", "image/webp"].find((t) =>
          item.types.includes(t),
        );
        if (!type) continue;
        const blob = await item.getType(type);
        images.push(
          new File(
            [blob],
            "screenshot-" + (images.length + 1) + "." + type.slice(6),
            { type },
          ),
        );
      }
      if (!images.length) throw new Error("IMAGE");
      if (active.current) onFiles(images);
    } catch {
      if (active.current) fail(true);
    } finally {
      if (active.current) setBusy(false);
    }
  }
  return (
    <div className="text-center text-sm">
      {supported ? (
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-white px-3 py-1.5 font-semibold hover:text-brand-700"
          disabled={busy}
          onClick={read}
        >
          <ClipboardPaste size={16} aria-hidden />
          {copy.paste}
        </button>
      ) : (
        <span className="hidden sm:inline">{copy.paste} · Ctrl / ⌘ + V</span>
      )}
      {failed && (
        <p role="alert" className="mt-1 text-brand-700">
          {copy.unavailable}
        </p>
      )}
    </div>
  );
}
