import { useRef, useCallback } from 'react';
import './SeekBar.css';

interface SeekBarProps {
  value: number;      // 0–1
  onChange: (v: number) => void;
  className?: string;
  vertical?: boolean;
}

export function SeekBar({ value, onChange, className = '', vertical = false }: SeekBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const getValueFromEvent = useCallback((e: MouseEvent | Touch): number => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    if (vertical) {
      const raw = 1 - (e.clientY - rect.top) / rect.height;
      return Math.max(0, Math.min(1, raw));
    }
    const raw = (e.clientX - rect.left) / rect.width;
    return Math.max(0, Math.min(1, raw));
  }, [vertical]);

  const startDrag = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    dragging.current = true;

    const clientEvent = 'touches' in e ? e.touches[0] : e;
    onChange(getValueFromEvent(clientEvent as Touch));

    const onMove = (ev: MouseEvent | TouchEvent) => {
      if (!dragging.current) return;
      const c = 'touches' in ev ? ev.touches[0] : ev as MouseEvent;
      onChange(getValueFromEvent(c as Touch));
    };
    const onUp = () => {
      dragging.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchend', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchend', onUp);
  }, [getValueFromEvent, onChange]);

  const pct = `${Math.max(0, Math.min(1, value)) * 100}%`;

  return (
    <div
      ref={trackRef}
      className={`seekbar ${vertical ? 'seekbar--vertical' : ''} ${className}`}
      onMouseDown={startDrag}
      onTouchStart={startDrag}
    >
      <div
        className="seekbar__filled"
        style={vertical ? { height: pct, bottom: 0 } : { width: pct }}
      />
      <div
        className="seekbar__thumb"
        style={vertical ? { bottom: pct } : { left: pct }}
      />
    </div>
  );
}
