import './TransportButton.css';

type ButtonVariant = 'prev' | 'rewind' | 'play' | 'pause' | 'stop' | 'ff' | 'next' | 'eject' | 'shuffle' | 'repeat' | 'eq' | 'pl' | 'mini';

interface TransportButtonProps {
  variant: ButtonVariant;
  active?: boolean;
  onClick?: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ICONS: Record<ButtonVariant, string> = {
  prev:    '⏮',
  rewind:  '⏪',
  play:    '▶',
  pause:   '⏸',
  stop:    '⏹',
  ff:      '⏩',
  next:    '⏭',
  eject:   '⏏',
  shuffle: '⇄',
  repeat:  '↻',
  eq:      'EQ',
  pl:      'PL',
  mini:    '▾',
};

export function TransportButton({ variant, active, onClick, title, size = 'md' }: TransportButtonProps) {
  return (
    <button
      className={`amp-btn amp-btn--${size} ${active ? 'active' : ''}`}
      onClick={onClick}
      title={title ?? variant}
      aria-label={title ?? variant}
    >
      <span className="amp-btn__icon">{ICONS[variant]}</span>
    </button>
  );
}
