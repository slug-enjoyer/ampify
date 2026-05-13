import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Titlebar } from './Titlebar';
import { useEQVisualizer } from '../../hooks/useEQVisualizer';
import { usePlayerStore } from '../../store/playerStore';
import './EQWindow.css';

const BANDS = ['60', '170', '310', '600', '1K', '3K', '6K', '12K', '14K', '16K'];

export function EQWindow() {
  const { windows } = usePlayerStore();
  const win = windows.eq;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEQVisualizer(canvasRef);

  if (!win.open) return null;

  return (
    <motion.div
      className="amp-window amp-eq-window"
      style={{ left: win.x, top: win.y }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.15 }}
    >
      <Titlebar windowId="eq" title="▐ EQUALIZER" />

      <AnimatePresence>
        {!win.folded && (
          <motion.div
            className="amp-eq-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <canvas
              ref={canvasRef}
              className="amp-eq-canvas"
              width={275}
              height={80}
            />
            <div className="amp-eq-labels">
              {BANDS.map((b) => (
                <span key={b} className="amp-eq-label">
                  {b}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
