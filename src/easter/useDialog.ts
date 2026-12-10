import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * What a modal dialog owes keyboard and screen-reader users: the page behind
 * it is inert, Escape closes it wherever focus is, Tab stays inside it, and
 * focus goes back where it was when it closes. Dialogs are portaled to <body>,
 * outside #root, so making #root inert leaves the dialog reachable.
 *
 * Call it before any effect that moves focus into the dialog, so the focus it
 * saves is the one from before the dialog opened.
 */
export function useDialog(ref: RefObject<HTMLElement | null>, onClose: () => void): void {
  // Callers pass a fresh function each render; re-running the effect below
  // would hand focus back mid-dialog.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const page = document.getElementById('root');
    if (page) page.inert = true;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close.current();
        return;
      }
      const d = ref.current;
      if (e.key !== 'Tab' || !d) return;
      const items = [...d.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = d.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first || document.activeElement === d)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      // Before restoring focus: nothing inside an inert tree can take it.
      if (page) page.inert = false;
      if (prev?.isConnected) prev.focus();
    };
  }, [ref]);
}
