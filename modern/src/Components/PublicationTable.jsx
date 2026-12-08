// Sortable, filterable publications table for the modern CV app.
//
// A data-table view over the same entries as the card list, built on the
// headless @tanstack/react-table v9 feature registry: click a column to
// sort, type to filter across every field, page through long lists, copy a
// single BibTeX entry, and export the current filtered view to CSV.
import { useMemo, useState } from "react";
import {
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { FaChevronLeft, FaChevronRight, FaCopy, FaExternalLinkAlt, FaSort, FaSortDown, FaSortUp } from "react-icons/fa";
import { toast } from "sonner";

import { BuildBibTeXEntry, BuildCSVFromRows, CopyToClipboard, DownloadTextFile } from "@/Utils/Exports";

import { useLang } from "@/Data/LanguageContext";

// Register the table features used by this table (module scope, per the
// TanStack v9 contract: features, row models, and function registries).
const features = tableFeatures({
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filterFns: { includesString: filterFn_includesString },
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
  sortedRowModel: createSortedRowModel(),
});

// The row model shared by the table and the CSV export. Every DOI link
// is collected (an entry can carry a DOI plus a DOI correction), so the
// table can show the full link set the cards view shows.
function ToRow(Entry, TypeLabel) {
  const link = (Entry.Links || []).find((item) => (item.Url || "").startsWith("http"));
  const dois = (Entry.Links || []).filter((item) => (item.Url || "").includes("doi.org"));
  const doiLink = dois[0];
  const yearMatch = String(Entry.Time || "").match(/(19|20)\d{2}/);
  return {
    Doi: doiLink ? doiLink.Url : "",
    DoiLinks: dois,
    Entry,
    Title: Entry.Title,
    Type: TypeLabel,
    Url: link ? link.Url : "",
    Venue: Entry.Venue,
    Year: yearMatch ? yearMatch[0] : "",
  };
}

// The column helper at module scope.
const columnHelper = createColumnHelper();

// Export the publication table component.
export default function PublicationTable({ Entries, TypeLabel }) {
  const { t } = useLang();
  // Hold the filter text and the sorting state.
  const [filter, setFilter] = useState("");
  const [sorting, setSorting] = useState([{ desc: true, id: "Year" }]);

  // Flatten the entries once into table rows.
  const data = useMemo(() => Entries.map((entry) => ToRow(entry, TypeLabel)), [Entries, TypeLabel]);

  // Describe the columns once (the module-scope helper is stable).
  const columns = useMemo(() => columnHelper.columns([
    columnHelper.accessor("Year", {
      cell: (info) => info.getValue(),
      header: "Year",
    }),
    columnHelper.accessor("Title", {
      cell: (info) => (
        <span className="table-title">
          {info.getValue()}
          {info.row.original.Doi ? (
            info.row.original.DoiLinks && info.row.original.DoiLinks.length > 1 ? (
              /* Multiple DOI links: the primary plus the corrections. */
              <span className="table-doi-links">
                {info.row.original.DoiLinks.map((doiLink, doiIndex) => (
                  <a
                      aria-label={t("Open DOI link") + " " + (doiIndex + 1)}
                      href={doiLink.Url}
                      key={doiLink.Url}
                      rel="noopener noreferrer"
                      title={doiLink.Label || doiLink.Url}
                      target="_blank"
                  >
                    <FaExternalLinkAlt aria-hidden="true" size={10}/>
                  </a>
                ))}
              </span>
            ) : (
              <a
                  aria-label={t("Open the DOI of this publication")}
                  href={info.row.original.Doi}
                  rel="noopener noreferrer"
                  target="_blank"
              >
                <FaExternalLinkAlt aria-hidden="true" size={10}/>
              </a>
            )
          ) : null}
        </span>
      ),
      header: "Title",
    }),
    columnHelper.accessor("Venue", {
      cell: (info) => <span className="table-venue">{info.getValue()}</span>,
      header: "Venue",
    }),
    columnHelper.accessor("Type", {
      cell: (info) => <span className="table-type">{info.getValue()}</span>,
      header: "Type",
    }),
    columnHelper.display({
      cell: (info) => (
        <button
            aria-label={t("Copy the BibTeX entry for: ") + info.row.original.Title}
            className="icon-button table-bib-btn"
            onClick={async () => {
              const ok = await CopyToClipboard(BuildBibTeXEntry(info.row.original.Entry, info.row.original.Type));
              toast[ok ? "success" : "error"](ok ? "BibTeX entry copied." : "Could not copy the BibTeX entry.");
            }}
            title={t("Copy BibTeX")}
            type="button"
        >
          <FaCopy aria-hidden="true" size={12}/>
        </button>
      ),
      header: "",
      id: "actions",
    }),
  ]), [t]);

  // Wire the table instance with the controlled filter and sorting state.
  const table = useTable({
    columns,
    data,
    features,
    globalFilterFn: "includesString",
    onGlobalFilterChange: setFilter,
    onSortingChange: setSorting,
    state: { globalFilter: filter, sorting },
  });

  // Export the currently filtered rows to CSV.
  function ExportFilteredCSV() {
    const rows = table.getFilteredRowModel().rows.map((row) => row.original);
    DownloadTextFile("Hossam_Magdy_Balaha_Publications_Filtered.csv", BuildCSVFromRows(rows), "text/csv;charset=utf-8");
    toast.success("CSV exported (" + rows.length + " rows).");
  }

  // Render the filter bar, the table, and the pagination controls.
  return (
    <div className="pub-table-wrap">
      <div className="filter-bar">
        <input
            aria-label={t("Filter by keyword…")}
            className="filter-input"
            onChange={(event) => setFilter(event.target.value)}
            placeholder={t("Filter by keyword…")}
            type="search"
            value={filter}
        />
        <span className="filter-count">{table.getFilteredRowModel().rows.length} entries</span>
        <button className="filter-export-btn" onClick={ExportFilteredCSV} type="button">
          {t("Export CSV")}
        </button>
      </div>

      <div className="table-scroll">
        <table className="pub-table">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  return (
                    <th key={header.id}>
                      {header.column.getCanSort() ? (
                        <button
                            className="table-sort-btn"
                            onClick={header.column.getToggleSortingHandler()}
                            type="button"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === "asc" ? <FaSortUp aria-hidden="true" size={12}/> :
                            sorted === "desc" ? <FaSortDown aria-hidden="true" size={12}/> :
                              <FaSort aria-hidden="true" size={12} className="table-sort-idle"/>}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {table.getFilteredRowModel().rows.length === 0 ? (
          <div className="search-empty">{t("No entries match the current filter.")}</div>
        ) : null}
      </div>

      <div className="table-pagination">
        <span>
          Page {table.state.pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
        </span>
        <span>
          <button
              aria-label={t("Previous page")}
              className="icon-button"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
              type="button"
          >
            <FaChevronLeft aria-hidden="true" size={12}/>
          </button>
          <select
              aria-label={t("Rows per page")}
              onChange={(event) => table.setPageSize(Number(event.target.value))}
              value={table.state.pagination.pageSize}
          >
            {[10, 25, 50, 100].map((size) => (
              <option key={size} value={size}>{size} / page</option>
            ))}
          </select>
          <button
              aria-label={t("Next page")}
              className="icon-button"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
              type="button"
          >
            <FaChevronRight aria-hidden="true" size={12}/>
          </button>
        </span>
      </div>
    </div>
  );
}
