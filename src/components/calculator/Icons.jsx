import React from 'react';

const iconProps = (className = 'w-4 h-4') => ({
  className,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

export function DropletIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5Z" />
    </svg>
  );
}

export function SettingsIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09c-.74-.02-1.25.4-1.51 1Z" />
    </svg>
  );
}

export function TreesIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M12 22v-9" />
      <path d="M12 13c-3 0-5.5-2-6.5-5 2.5-.5 4.8.3 6.5 2 1.7-1.7 4-2.5 6.5-2-1 3-3.5 5-6.5 5Z" />
      <path d="M12 9c-2.2-1.8-3.8-4-4-6.5 2 .5 3.4 1.6 4 3.5.6-1.9 2-3 4-3.5-.2 2.5-1.8 4.7-4 6.5Z" />
      <path d="M8 22h8" />
    </svg>
  );
}

export function WavesIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0 2 1 2 1" />
      <path d="M2 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0 2 1 2 1" />
      <path d="M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0 2 1 2 1" />
    </svg>
  );
}

export function FactoryIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M2 20h20" />
      <path d="M4 20V10l6 4V10l6 4V4h4v16" />
      <path d="M8 17h1" />
      <path d="M13 17h1" />
    </svg>
  );
}

export function ScaleIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M12 3v18" />
      <path d="M5 7h14" />
      <path d="M8 21h8" />
      <path d="M5 7 2.5 13h5L5 7Z" />
      <path d="M19 7l-2.5 6h5L19 7Z" />
    </svg>
  );
}

export function ClockIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function CalendarIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
    </svg>
  );
}

export function PondIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 11c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0 2.5-.5 3 0" />
    </svg>
  );
}

export function TrendIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M17 7h4v4" />
    </svg>
  );
}

export function DownloadIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 19h16" />
    </svg>
  );
}

export function UploadIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M12 15V3" />
      <path d="m7 8 5-5 5 5" />
      <path d="M4 19h16" />
    </svg>
  );
}

export function SheetIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M3 15h18" />
      <path d="M9 3v18" />
    </svg>
  );
}

export function PlusIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function CopyIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function TrashIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M6 6l1 14h10l1-14" />
    </svg>
  );
}

export function AlertTriangleIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="m10.29 3.86-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.71-3.14l-8-14a2 2 0 0 0-3.42 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export function CheckCircleIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function RotateCcwIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function LockIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function UnlockIcon({ className }) {
  return (
    <svg {...iconProps(className)}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
    </svg>
  );
}
