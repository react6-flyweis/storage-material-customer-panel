import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/Pagination";

interface PaginationCompProps {
  totalItems: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export function PaginationComp({
  totalItems,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  pageSizeOptions = [5, 10, 20, 50],
}: PaginationCompProps) {
  const totalPages = Math.ceil(totalItems / rowsPerPage);

  if (totalItems <= 0) return null;
  if (totalPages <= 1 && !onRowsPerPageChange) return null;

  const getPages = () => {
    const pages: (number | "...")[] = [];
    const delta = 1;

    const start = Math.max(2, page - delta);
    const end = Math.min(totalPages - 1, page + delta);

    pages.push(1);

    if (start > 2) pages.push("...");

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < totalPages - 1) pages.push("...");

    pages.push(totalPages);

    return pages;
  };

  return (
    <div className="flex flex-wrap items-center md:justify-between gap-4 px-3 py-2 bg-white rounded-lg">
      {/* LEFT — Rows per page */}
      {onRowsPerPageChange && (
        <div className="flex items-center gap-2 text-sm text-gray-600 min-w-[250px]">
          <p className="w-fit">Row Per Page</p>
          <select
            value={rowsPerPage}
            onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
            className="border rounded-md px-2 py-1 text-sm"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <span>Entries</span>
        </div>
      )}

      {/* RIGHT — Pagination */}
      {totalPages > 1 && (
        <Pagination className="flex md:justify-end md:w-fit w-full md:ml-auto md:mx-0">
          <PaginationContent>
            {/* Previous */}
            <PaginationItem>
              <PaginationPrevious
                onClick={() => page > 1 && onPageChange(page - 1)}
                className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>

            {/* Page numbers */}
            {getPages().map((p, index) =>
              p === "..." ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={p}>
                  <PaginationLink
                    isActive={p === page}
                    onClick={() => onPageChange(p)}
                    className={
                      p === page
                        ? "font-bold text-black rounded-md cursor-pointer"
                        : "rounded-md font-normal cursor-pointer"
                    }
                  >
                    {p}
                  </PaginationLink>
                </PaginationItem>
              )
            )}

            {/* Next */}
            <PaginationItem>
              <PaginationNext
                onClick={() => page < totalPages && onPageChange(page + 1)}
                className={
                  page === totalPages
                    ? "pointer-events-none opacity-50 font-normal"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
