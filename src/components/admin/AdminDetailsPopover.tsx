import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface AdminDetailsPopoverProps {
  title: string;
  trigger: React.ReactNode;
  children: React.ReactNode;
  triggerClassName?: string;
  triggerAriaLabel?: string;
  widthClassName?: string;
}

/**
 * Reusable accessible hover/focus (desktop) & tap (mobile/tablet) details popover.
 * Portaled to document.body with viewport-aware positioning so table overflow containers never clip it.
 */
export const AdminDetailsPopover: React.FC<AdminDetailsPopoverProps> = ({
  title,
  trigger,
  children,
  triggerClassName = '',
  triggerAriaLabel,
  widthClassName = 'w-64 max-w-[calc(100vw-24px)]',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placement: 'bottom' | 'top' }>({
    top: -9999,
    left: -9999,
    placement: 'bottom',
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 140);
  }, [clearCloseTimer]);

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const popEl = popoverRef.current;
    const popWidth = popEl?.offsetWidth || 256;
    const popHeight = popEl?.offsetHeight || 160;
    const gap = 8;
    const margin = 12;

    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openAbove = spaceBelow < popHeight + gap && spaceAbove > spaceBelow;

    const top = openAbove
      ? Math.max(margin, rect.top - popHeight - gap)
      : Math.min(rect.bottom + gap, Math.max(margin, window.innerHeight - popHeight - margin));

    const left = Math.max(
      margin,
      Math.min(rect.left, window.innerWidth - popWidth - margin)
    );

    setCoords({
      top,
      left,
      placement: openAbove ? 'top' : 'bottom',
    });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const rafId = window.requestAnimationFrame(updatePosition);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, updatePosition, children]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleViewportChange = (e: Event) => {
      if (e.type === 'scroll' && popoverRef.current?.contains(e.target as Node)) {
        return;
      }
      updatePosition();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={triggerAriaLabel}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') {
            clearCloseTimer();
            setIsOpen(true);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'touch') {
            scheduleClose();
          }
        }}
        onFocus={() => {
          clearCloseTimer();
          setIsOpen(true);
        }}
        onBlur={(e) => {
          const nextFocused = e.relatedTarget as Node | null;
          if (!popoverRef.current?.contains(nextFocused)) {
            scheduleClose();
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          clearCloseTimer();
          setIsOpen((prev) => !prev);
        }}
        className={triggerClassName}
      >
        {trigger}
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={title}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') {
                clearCloseTimer();
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') {
                scheduleClose();
              }
            }}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
            }}
            className={`z-[9998] ${widthClassName} bg-[#FFFDF8] border border-gold-400/80 rounded-xl shadow-[0_14px_34px_rgba(51,4,14,0.16)] p-3.5 text-left font-sans animate-fade-in`}
          >
            <div className="text-xs font-bold text-burgundy-950 border-b border-gold-300/60 pb-2 mb-2.5">
              {title}
            </div>
            <div className="max-h-56 overflow-y-auto pr-0.5 text-xs text-stone-700">
              {children}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
