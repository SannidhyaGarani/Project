"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

interface LeafCursorProps {
  disabled?: boolean;
}

function subscribePointer(callback: () => void) {
  const mq = window.matchMedia("(pointer: fine)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getPointerSnapshot(): boolean {
  return window.matchMedia("(pointer: fine)").matches;
}

export function LeafCursor({ disabled = false }: LeafCursorProps) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const isFinePointer = useSyncExternalStore(
    subscribePointer,
    getPointerSnapshot,
    () => false
  );
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  const active = !disabled && isFinePointer;

  useEffect(() => {
    if (!active) return;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const interactiveSelector =
      'a, button, input, select, textarea, [role="button"], [data-interactive="true"]';

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);
      const target = e.target as HTMLElement | null;
      setHovered(Boolean(target?.closest(interactiveSelector)));
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      curX += (mouseX - curX) * 0.22;
      curY += (mouseY - curY) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [active]);

  if (!active || !visible) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 -translate-x-1/2 -translate-y-1/2 transition-[opacity] duration-200"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <svg
        width={hovered ? 38 : 26}
        height={hovered ? 38 : 26}
        viewBox="0 0 36 36"
        className="transition-all duration-200 ease-out"
      >
        <path
          d="M9 27 C8 16, 15 8, 28 7 C27 20, 19 27, 9 27 Z"
          fill={hovered ? "rgba(45, 106, 79, 0.12)" : "transparent"}
          stroke={hovered ? "#132A1E" : "#2D6A4F"}
          strokeWidth={hovered ? "1.5" : "1.25"}
        />
        <circle cx="18" cy="18" r={hovered ? "2.2" : "1.5"} fill="#C5A55A" />
      </svg>
    </div>
  );
}
