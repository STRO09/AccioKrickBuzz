"use client";

import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Search } from "@/components/common/search";
import { Button } from "@/components/common/button";
import { Skeleton } from "@/components/common/skeleton/Skeleton";
import { cn } from "@/lib/utils";

/**
 * Reusable TanStack React Table base component.
 *
 * Supports sorting, global search filtering, client-side pagination,
 * optional row selection, loading skeletons, and responsive horizontal scroll.
 */
export function ReactTable({
  columns,
  data = [],
  getRowId,
  searchable = true,
  searchPlaceholder = "Search records...",
  toolbarLeft = null,
  toolbarRight = null,
  enableSorting = true,
  enablePagination = true,
  initialPageSize = 10,
  pageSizeOptions = [10, 20, 50],
  enableRowSelection = false,
  onRowSelectionChange,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filters, or create a new record.",
  className,
}) {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState({});
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  const resolvedColumns = useMemo(() => {
    if (!enableRowSelection) return columns;
    const selectColumn = {
      id: "__select__",
      header: ({ table }) => (
        <input
          type="checkbox"
          aria-label="Select all rows on page"
          checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
          className="h-4 w-4 rounded border-border accent-primary"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          aria-label="Select row"
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onChange={row.getToggleSelectedHandler()}
          className="h-4 w-4 rounded border-border accent-primary"
        />
      ),
      enableSorting: false,
      enableGlobalFilter: false,
      size: 40,
    };
    return [selectColumn, ...columns];
  }, [columns, enableRowSelection]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: resolvedColumns,
    getRowId,
    enableSorting,
    enableRowSelection,
    state: {
      sorting,
      globalFilter,
      rowSelection,
      ...(enablePagination ? { pagination } : {}),
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: (next) => {
      setGlobalFilter(next);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    onRowSelectionChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(rowSelection) : updater;
      setRowSelection(next);
      onRowSelectionChange?.(next);
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    ...(enablePagination
      ? { getPaginationRowModel: getPaginationRowModel() }
      : {}),
  });

  const rows = table.getRowModel().rows;
  const totalFiltered = table.getFilteredRowModel().rows.length;
  const pageCount = table.getPageCount();

  return (
    <div
      className={cn(
        "min-w-0 space-y-3 rounded-xl border border-border bg-background p-4 shadow-sm",
        className,
      )}
    >
      {/* Toolbar */}
      {(searchable || toolbarLeft || toolbarRight) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {searchable && (
              <Search
                value={globalFilter ?? ""}
                onChange={(val) => table.setGlobalFilter(val)}
                placeholder={searchPlaceholder}
                className="w-full sm:max-w-xs"
              />
            )}
            {toolbarLeft}
          </div>

          {toolbarRight && (
            <div className="flex flex-wrap items-center gap-2">
              {toolbarRight}
            </div>
          )}
        </div>
      )}

      {/* Table Container */}
      <div className="w-full overflow-x-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border bg-surface/40 text-xs uppercase tracking-wide text-muted-foreground">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      aria-sort={
                        sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : canSort
                              ? "none"
                              : undefined
                      }
                      className={cn(
                        "h-10 whitespace-nowrap px-3.5 font-semibold",
                        header.column.columnDef.meta?.headerClassName,
                      )}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1.5 text-left transition-colors hover:text-foreground"
                        >
                          <span>
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                          </span>
                          {sorted === "asc" ? (
                            <ArrowUp className="h-3.5 w-3.5 text-primary" />
                          ) : sorted === "desc" ? (
                            <ArrowDown className="h-3.5 w-3.5 text-primary" />
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
                          )}
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr
                  key={idx}
                  className="border-b border-border/70 last:border-b-0"
                >
                  {resolvedColumns.map((col, colIdx) => (
                    <td
                      key={col.id || col.accessorKey || colIdx}
                      className="px-3.5 py-3"
                    >
                      <Skeleton className="h-5 w-full max-w-[160px]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={resolvedColumns.length}
                  className="px-4 py-10 text-center"
                >
                  <p className="text-sm font-medium text-foreground">
                    {emptyTitle}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {emptyDescription}
                  </p>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className={cn(
                    "border-b border-border/70 transition-colors last:border-b-0 hover:bg-surface/30",
                    row.getIsSelected() && "bg-surface/45",
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn(
                        "px-3.5 py-3 align-middle text-foreground",
                        cell.column.columnDef.meta?.cellClassName,
                      )}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {enablePagination && !loading && totalFiltered > 0 && (
        <div className="flex flex-col gap-2 pt-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="tabular-nums">
              Showing{" "}
              <strong className="text-foreground">
                {pagination.pageIndex * pagination.pageSize + 1}
              </strong>
              –
              <strong className="text-foreground">
                {Math.min(
                  (pagination.pageIndex + 1) * pagination.pageSize,
                  totalFiltered,
                )}
              </strong>{" "}
              of <strong className="text-foreground">{totalFiltered}</strong>
            </span>

            <label className="inline-flex items-center gap-1.5">
              <span>Rows:</span>
              <select
                value={pagination.pageSize}
                onChange={(e) => table.setPageSize(Number(e.target.value))}
                className="h-8 rounded-md border border-border bg-background px-2 font-mono text-xs text-foreground outline-none focus:ring-2 focus:ring-primary"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums">
              Page {pagination.pageIndex + 1} of {Math.max(1, pageCount)}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 px-2.5"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
