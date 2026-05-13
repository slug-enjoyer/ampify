import { useEffect, useRef, useState } from 'react';
import './LCDDisplay.css';

interface LCDDisplayProps {
  text: string;
  scroll?: boolean;
  className?: string;
}

export function LCDDisplay({ text, scroll = false, className = '' }: LCDDisplayProps) {
  const [offset, setOffset] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number>(0);
  const posRef = useRef(0);
  const pauseRef = useRef(0);

  useEffect(() => {
    if (!scroll) return;

    const container = containerRef.current;
    const textEl = textRef.current;
    if (!container || !textEl) return;

    const cW = container.offsetWidth;
    const tW = textEl.scrollWidth;

    if (tW <= cW) {
      setOffset(0);
      return;
    }

    const totalW = tW + 32; // gap before looping

    const animate = () => {
      if (pauseRef.current > 0) {
        pauseRef.current--;
        rafRef.current = requestAnimationFrame(animate);
        return;
      }

      posRef.current += 0.7;
      if (posRef.current >= totalW) {
        posRef.current = 0;
        pauseRef.current = 60;
      }
      setOffset(posRef.current);
      rafRef.current = requestAnimationFrame(animate);
    };

    pauseRef.current = 80;
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [text, scroll]);

  return (
    <div ref={containerRef} className={`lcd-display ${className}`}>
      <span
        ref={textRef}
        className="lcd-text"
        style={{ transform: scroll ? `translateX(-${offset}px)` : 'none' }}
      >
        {text}
      </span>
    </div>
  );
}

export function TimeDisplay({ ms }: { ms: number }) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return (
    <span className="lcd-time">
      {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
    </span>
  );
}
