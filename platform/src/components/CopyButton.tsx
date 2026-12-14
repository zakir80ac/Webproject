"use client";
import { useState } from "react";

/** Copies text (a caption) to the clipboard. */
export default function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="btn sm" onClick={() => navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); })}>
      {done ? "✓" : "Copy"}
    </button>
  );
}
