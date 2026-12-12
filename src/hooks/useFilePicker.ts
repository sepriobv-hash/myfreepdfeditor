"use client";

import { useEffect, useRef, useSyncExternalStore, type ChangeEvent } from "react";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// Server-rendered buttons should not accept a click until their handlers are attached.
export function useBrowserReady() {
  return useSyncExternalStore(subscribe, client, server);
}

function takeFiles(input: HTMLInputElement, onFiles: (files: File[]) => void) {
  const files = Array.from(input.files ?? []);
  if (!files.length) return;
  // Clear synchronously so a replayed change or a second effect cannot submit twice.
  input.value = "";
  onFiles(files);
}

export function useFilePicker(onFiles: (files: File[]) => void) {
  const ref = useRef<HTMLInputElement>(null);
  const ready = useBrowserReady();
  useEffect(() => {
    // Keyboard or browser file selection may finish before React attaches listeners.
    if (ref.current?.files?.length) takeFiles(ref.current, onFiles);
  }, [onFiles]);

  return {
    ref,
    ready,
    onChange: (event: ChangeEvent<HTMLInputElement>) => takeFiles(event.currentTarget, onFiles),
  };
}
