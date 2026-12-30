import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Inbox, Loader2, X } from 'lucide-react';
import { dynamicFormsApi } from '../../api/dynamicForms';

const POLL_INTERVAL = 30_000;
const PANEL_WIDTH = 360;

const LeadNotificationBell = () => {
  const location = useLocation();
  const panelId = useId();
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [position, setPosition] = useState(null);

  const updatePosition = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(PANEL_WIDTH, window.innerWidth - 24);
    const top = rect.bottom + 8;
    setPosition({
      top,
      left: Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12)),
      width,
      maxHeight: Math.max(0, Math.min(440, window.innerHeight - top - 12))
    });
  };

  const close = () => setIsOpen(false);

  const toggle = () => {
    if (isOpen) { close(); return; }
    updatePosition();
    setLoading(true);
    setError(false);
    setIsOpen(true);
  };

  useEffect(() => {
    setIsOpen(false);
  }, [location.key]);

  useEffect(() => {
    if (!isOpen) return;
    panelRef.current?.focus();

    const onPointerDown = event => {
      if (!buttonRef.current?.contains(event.target) &&
          !panelRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', updatePosition);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const controller = new AbortController();
      setLoading(true);
      setError(false);

      dynamicFormsApi.openLeadNotifications(controller.signal)
        .then(result => {
          if (controller.signal.aborted) return;
          setItems(result.data?.items || []);
          setUnreadCount(0);
        })
        .catch(() => {
          if (!controller.signal.aborted) setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });

      return () => controller.abort();
    }

    let disposed = false;
    let pending = null;
    const poll = async () => {
      if (disposed || pending || document.visibilityState !== 'visible') return;
      const controller = new AbortController();
      pending = controller;
      try {
        const result = await dynamicFormsApi.getLeadNotificationCount(controller.signal);
        if (!disposed && !controller.signal.aborted) {
          setUnreadCount(result.data?.unreadCount ?? 0);
        }
      } catch {
      } finally {
        pending = null;
      }
    };

    void poll();
    const timer = window.setInterval(poll, POLL_INTERVAL);
    document.addEventListener('visibilitychange', poll);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', poll);
      pending?.abort();
    };
  }, [isOpen, retryKey]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={unreadCount && !isOpen ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        title="Notifications"
        className={`relative shrink-0 rounded-xl p-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
          isOpen
            ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
            : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
        }`}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {!isOpen && unreadCount > 0 && (
          <span aria-hidden="true" className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-red-600 px-1 text-center text-[10px] font-bold leading-[18px] tabular-nums text-white ring-2 ring-white dark:ring-zinc-950">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && position && createPortal(
        <section
          id={panelId}
          ref={panelRef}
          aria-label="Lead notifications"
          tabIndex={-1}
          className="outline-none fixed z-[200] flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white text-zinc-900 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          style={position}
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
            <div>
              <h2 className="text-sm font-semibold">Notifications</h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Recent form submissions</p>
            </div>
            <button
              type="button"
              onClick={() => { close(); buttonRef.current?.focus(); }}
              aria-label="Close notifications"
              className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {loading ? (
              <div role="status" className="flex items-center justify-center gap-2 p-8 text-sm text-zinc-500 dark:text-zinc-400">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading...
              </div>
            ) : error ? (
              <div className="space-y-2 p-6 text-center text-sm">
                <p role="alert" className="text-zinc-500 dark:text-zinc-400">Could not load notifications.</p>
                <button type="button" onClick={() => { setLoading(true); setRetryKey(v => v + 1); }} className="font-medium text-blue-600 hover:underline dark:text-blue-400">Retry</button>
              </div>
            ) : !items.length ? (
              <div className="flex flex-col items-center gap-2 p-8 text-center">
                <Inbox className="h-7 w-7 text-zinc-400" />
                <p className="text-sm font-medium">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {items.map(item => (
                  <Link
                    key={item.id}
                    to={`/admin/contacts/inbox/${encodeURIComponent(item.formId)}?entry=${encodeURIComponent(item.id)}`}
                    onClick={close}
                    className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-zinc-50 focus-visible:bg-zinc-50 dark:hover:bg-zinc-800/70 dark:focus-visible:bg-zinc-800/70"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      <Inbox className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">Form submission</span>
                      <span className="mt-0.5 block truncate text-xs text-zinc-600 dark:text-zinc-400">{item.form?.name || 'Contact form'}</span>
                      <time dateTime={item.createdAt} className="mt-1 block text-xs text-zinc-500 dark:text-zinc-400">
                        {new Date(item.createdAt).toLocaleString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'
                        })}
                      </time>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/admin/contacts/inbox" onClick={close} className="shrink-0 border-t border-zinc-200 px-4 py-3 text-center text-sm font-semibold text-blue-600 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:text-blue-400 dark:hover:bg-zinc-800">
            View all form entries
          </Link>
        </section>,
        document.body
      )}
    </>
  );
};

export default LeadNotificationBell;