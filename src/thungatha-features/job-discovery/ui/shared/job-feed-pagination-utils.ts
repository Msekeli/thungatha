export function getJobPaginationPages(page: number, totalPages: number) {
const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, Math.max(page + 2, 5));
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return { start, end, pages };
}
