export function getJobPaginationPages(page: number, totalPages: number) {
const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, Math.max(page + 2, 5));
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return { start, end, pages };
}

  export const jobPaginationButtonClasses =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-[var(--th-line)] px-2.5 text-xs font-medium text-[var(--th-fg)] transition-colors hover:bg-[var(--th-bg-muted)] disabled:pointer-events-none disabled:opacity-40 sm:h-9 sm:min-w-9 sm:px-3 sm:text-sm";
  export const activeJobPaginationButtonClasses =
    "inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-[var(--th-accent)] bg-[var(--th-accent)] px-2.5 text-xs font-semibold text-white sm:h-9 sm:min-w-9 sm:px-3 sm:text-sm";
