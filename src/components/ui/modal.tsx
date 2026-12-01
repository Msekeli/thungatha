"use client";

import { useEffect, useId, type ReactNode } from "react";

type ModalProps = {
  title: string;
  description?: string;
  labelledBy?: string;
  onClose: () => void;
  children: ReactNode;
  variant?: "default" | "compact" | "detail";
};

export function Modal({
  title,
  description,
  labelledBy,
  onClose,
  children,
  variant = "default",
}: ModalProps) {
  const generatedTitleId = useId();
  const descriptionId = useId();
  const isCompact = variant === "compact";
  const isDetail = variant === "detail";

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 z-[200] flex items-center justify-center p-4 ${isCompact || isDetail ? "bg-black/25" : "bg-black/70 sm:p-6"}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`flex min-h-0 w-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl ${isCompact ? "max-h-[calc(100dvh-2rem)] max-w-md" : isDetail ? "max-h-[70dvh] max-w-3xl" : "h-[calc(100dvh-1rem)] max-h-[calc(100dvh-1rem)] max-w-2xl sm:h-auto sm:max-h-[calc(100dvh-3rem)]"}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy ?? generatedTitleId}
        aria-describedby={description ? descriptionId : undefined}
      >
        <header className={`flex shrink-0 items-start justify-between gap-4 border-b border-border ${isCompact || isDetail ? "px-4 py-3" : "px-4 py-3 sm:px-6 sm:py-4"}`}>
          <div className="min-w-0">
            <h2
              id={labelledBy ?? generatedTitleId}
              className="text-base font-semibold leading-6 text-foreground sm:text-lg"
            >
              {title}
            </h2>
            {description && (
              <p
                id={descriptionId}
                className="mt-1 text-sm leading-5 text-muted-foreground"
              >
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close dialog"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className={`min-h-0 overflow-y-auto overscroll-contain ${isCompact || isDetail ? "px-4 py-3" : "flex-1 px-4 py-4 sm:px-6 sm:py-5"}`}>
          {children}
        </div>
      </section>
    </div>
  );
}
