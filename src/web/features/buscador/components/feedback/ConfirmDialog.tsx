import React, { useRef } from 'react';
import { TriangleAlert } from 'lucide-react';
import { DialogShell } from '../ui/DialogShell';

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  variant: 'default' | 'danger';
  isBusy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  variant,
  isBusy,
  onConfirm,
  onCancel,
}) => {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = 'confirmation-dialog-title';
  const descriptionId = 'confirmation-dialog-description';

  return (
    <DialogShell
      isOpen={isOpen}
      titleId={titleId}
      descriptionId={descriptionId}
      onClose={onCancel}
      closeOnBackdrop={!isBusy}
      closeOnEscape={!isBusy}
      initialFocusRef={cancelRef}
      size="sm"
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          <TriangleAlert className={`mt-0.5 h-5 w-5 ${variant === 'danger' ? 'text-[var(--danger)]' : 'text-[var(--warning)]'}`} />
          <div>
            <h2 id={titleId} className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">{title}</h2>
            <p id={descriptionId} className="mt-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">{description}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="rounded-lg border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-50 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            className={`rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer transition-colors ${
              variant === 'danger' ? 'bg-[#b91c1c] hover:bg-[#dc2626]' : 'bg-[#047857] hover:bg-[#059669]'
            }`}
          >
            {isBusy ? 'Aguarde...' : confirmLabel}
          </button>
        </div>
      </div>
    </DialogShell>
  );
};
