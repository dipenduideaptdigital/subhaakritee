import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Snowflake } from 'lucide-react';
import Snowfall from 'react-snowfall';

const STORAGE_KEY = 'subhaakritee_admin_snowfall';

const getInitialValue = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === 'true' || saved === 'false') {
      return saved === 'true';
    }
  } catch {
    // Storage unavailable
  }

  return !window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
};

const AdminSnowfall = ({ isDarkMode }) => {
  const [enabled, setEnabled] = useState(getInitialValue);

  const handleToggle = () => {
    const next = !enabled;

    setEnabled(next);

    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Toggle remains functional without localStorage
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Snowfall"
        aria-pressed={enabled}
        title={enabled ? 'Turn snowfall off' : 'Turn snowfall on'}
        className={`inline-flex shrink-0 items-center gap-1.5
          rounded-lg border px-2 py-2 text-xs font-medium
          transition-colors cursor-pointer focus-visible:outline-2
          focus-visible:outline-offset-2 focus-visible:outline-blue-500
          ${
            enabled
              ? 'border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400'
              : 'border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800'
          }`}
      >
        <Snowflake
          className="hidden h-4 w-4 sm:block"
          aria-hidden="true"
        />

        <span>{enabled ? 'On' : 'Off'}</span>
      </button>

      {enabled &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[40]"
          >
            <Snowfall
            color={
                isDarkMode
                ? 'rgba(255, 255, 255, 0.70)'
                : 'rgba(96, 165, 250, 0.85)'
            }
            snowflakeCount={isDarkMode ? 60 : 90}
            radius={isDarkMode ? [0.6, 2.2] : [1.2, 3.2]}
            speed={[0.4, 1.2]}
            wind={[-0.4, 0.8]}
            style={{ pointerEvents: 'none' }}
            />
          </div>,
          document.body
        )}
    </>
  );
};

export default AdminSnowfall;