const BAR_WIDTHS = Array.from({ length: 58 }, (_, index) => {
  if (index % 7 === 0) return 'w-[2px]';
  if (index % 4 === 0) return 'w-[1.5px]';
  return 'w-px';
});

export interface DocumentBarcodeProps {
  className?: string;
}

/** Representação visual do código de barras (não funcional, apenas composição do documento). */
export function DocumentBarcode({ className = 'h-8' }: DocumentBarcodeProps) {
  return (
    <div
      className={`flex w-full items-stretch gap-[1.5px] overflow-hidden rounded-[2px] bg-white select-none danfe-no-select ${className}`}
      aria-hidden="true"
    >
      {BAR_WIDTHS.map((widthClass, index) => (
        <div key={index} className={`h-full shrink-0 bg-zinc-900 ${widthClass}`} />
      ))}
    </div>
  );
}
