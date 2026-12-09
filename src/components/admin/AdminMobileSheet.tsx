import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { AdminModalPortal } from './AdminModalPortal';

export interface AdminSheetAction {
  key: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
}

export interface AdminSheetDetailRow {
  label: string;
  value: React.ReactNode;
}

interface AdminMobileSheetBaseProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
}

/**
 * Shared mobile bottom-sheet container for Admin actions and item details.
 * Locks body scrolling while open and closes on backdrop click or Escape.
 */
export const AdminMobileSheetContainer: React.FC<
  AdminMobileSheetBaseProps & { children: React.ReactNode }
> = ({ open, onClose, title, subtitle, children }) => {
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <AdminModalPortal>
      <div
        className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl border-t sm:border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[86dvh] animate-bottom-sheet"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mobile drag handle */}
          <div className="pt-2.5 pb-1 flex justify-center sm:hidden shrink-0">
            <span className="w-10 h-1 rounded-full bg-stone-300" aria-hidden="true" />
          </div>

          {/* Sheet Header */}
          <div className="px-4 py-3 border-b border-stone-200 flex items-start justify-between gap-3 shrink-0">
            <div className="min-w-0 flex-1">
              <h3 className="font-sans font-semibold text-[15px] text-burgundy-950 leading-snug break-words">
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs text-stone-600 mt-0.5 break-words">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-stone-500 hover:text-burgundy-950 hover:bg-stone-100 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto flex-1">{children}</div>
        </div>
      </div>
    </AdminModalPortal>
  );
};

interface AdminMobileActionSheetProps extends AdminMobileSheetBaseProps {
  actions: AdminSheetAction[];
}

export const AdminMobileActionSheet: React.FC<AdminMobileActionSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  actions,
}) => {
  return (
    <AdminMobileSheetContainer
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
    >
      <div className="p-2 divide-y divide-stone-100">
        {actions.map((action) => (
          <button
            key={action.key}
            type="button"
            disabled={action.disabled}
            onClick={() => {
              onClose();
              action.onClick();
            }}
            className={`w-full min-h-[48px] px-3.5 py-2.5 flex items-center gap-3 text-left text-[15px] font-medium rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              action.destructive
                ? 'text-red-600 hover:bg-red-50 active:bg-red-100'
                : 'text-stone-800 hover:bg-stone-50 active:bg-stone-100'
            }`}
          >
            <span
              className={`w-5 h-5 inline-flex items-center justify-center shrink-0 ${
                action.destructive ? 'text-red-600' : 'text-burgundy-900'
              }`}
            >
              {action.icon}
            </span>
            <span>{action.label}</span>
          </button>
        ))}
      </div>
      <div className="p-3 border-t border-stone-200 bg-stone-50">
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white text-stone-700 text-sm font-semibold hover:bg-stone-100"
        >
          Cancel
        </button>
      </div>
    </AdminMobileSheetContainer>
  );
};

interface AdminMobileDetailsSheetProps extends AdminMobileSheetBaseProps {
  rows: AdminSheetDetailRow[];
  footer?: React.ReactNode;
}

export const AdminMobileDetailsSheet: React.FC<AdminMobileDetailsSheetProps> = ({
  open,
  onClose,
  title,
  subtitle,
  rows,
  footer,
}) => {
  return (
    <AdminMobileSheetContainer
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
    >
      <dl className="divide-y divide-stone-100 px-4">
        {rows.map((row, idx) => (
          <div key={idx} className="py-3 flex items-start justify-between gap-4 text-[13px]">
            <dt className="text-stone-600 font-medium shrink-0">{row.label}</dt>
            <dd className="text-stone-900 font-semibold text-right break-words min-w-0">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
      {footer ? (
        <div className="p-3 border-t border-stone-200 bg-stone-50 flex flex-wrap gap-2">
          {footer}
        </div>
      ) : (
        <div className="p-3 border-t border-stone-200 bg-stone-50">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl bg-burgundy-900 text-gold-200 text-sm font-semibold hover:bg-burgundy-800"
          >
            Close
          </button>
        </div>
      )}
    </AdminMobileSheetContainer>
  );
};
