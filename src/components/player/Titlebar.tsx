import { useRef, useCallback } from 'react';
import { usePlayerStore } from '../../store/playerStore';
import './Titlebar.css';

interface TitlebarProps {
  windowId: 'main' | 'eq' | 'playlist';
  title: string;
  children?: React.ReactNode;
}

export function Titlebar({ windowId, title, children }: TitlebarProps) {
  const { windows, setWindow, toggleFold, toggleWindow } = usePlayerStore();
  const win = windows[windowId];
  const dragging = useRef(false);
  const startPos = useRef({ mx: 0, my: 0, wx: 0, wy: 0 });

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      e.preventDefault();
      dragging.current = true;
      startPos.current = { mx: e.clientX, my: e.clientY, wx: win.x, wy: win.y };

      const onMove = (ev: MouseEvent) => {
        if (!dragging.current) return;
        setWindow(windowId, {
          x: startPos.current.wx + ev.clientX - startPos.current.mx,
          y: startPos.current.wy + ev.clientY - startPos.current.my,
        });
      };
      const onUp = () => {
        dragging.current = false;
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    },
    [win.x, win.y, windowId, setWindow],
  );

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      const t = e.touches[0];
      dragging.current = true;
      startPos.current = { mx: t.clientX, my: t.clientY, wx: win.x, wy: win.y };

      const onMove = (ev: TouchEvent) => {
        if (!dragging.current) return;
        const touch = ev.touches[0];
        setWindow(windowId, {
          x: startPos.current.wx + touch.clientX - startPos.current.mx,
          y: startPos.current.wy + touch.clientY - startPos.current.my,
        });
      };
      const onUp = () => {
        dragging.current = false;
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('touchend', onUp);
      };
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('touchend', onUp);
    },
    [win.x, win.y, windowId, setWindow],
  );

  return (
    <div
      className="amp-titlebar"
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
    >
      <span className="amp-titlebar__title">{title}</span>
      <div className="amp-titlebar__controls">
        {children}
        <button
          className="amp-titlebar__btn"
          onClick={() => toggleFold(windowId)}
          title={win.folded ? 'Expand' : 'Fold'}
        >
          {win.folded ? '▲' : '▼'}
        </button>
        <button
          className="amp-titlebar__btn amp-titlebar__btn--close"
          onClick={() => toggleWindow(windowId)}
          title="Close"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
