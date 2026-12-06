"use client";

import { useEffect, useState } from "react";
import { useMotionPrefs } from "@/lib/useMotionPrefs";

/**
 * Types text in character by character (kinetic type). Screen readers get the
 * full text at once. Under reduced motion the text appears all at once.
 */
export function Typewriter({
  text,
  msPerChar = 18,
  start = true,
}: {
  text: string;
  msPerChar?: number;
  start?: boolean;
}) {
  const { allowDecorative } = useMotionPrefs();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start || !allowDecorative) return;
    let n = 0;
    const id = setInterval(() => {
      n++;
      setCount(n);
      if (n >= text.length) clearInterval(id);
    }, msPerChar);
    return () => {
      clearInterval(id);
      setCount(0);
    };
  }, [text, msPerChar, start, allowDecorative]);

  const shown = !allowDecorative ? (start ? text.length : 0) : count;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        <span className="invisible">{text.slice(shown)}</span>
      </span>
    </>
  );
}
