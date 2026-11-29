import { ReactNode } from "react";
import { PackageOpen } from "lucide-react";

export interface Column<T> {
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  emptyMessage?: string;
}

export default function DataTable<T extends { _id?: string }>({
  columns,
  rows,
  emptyMessage = "No records found.",
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl bg-card border border-border p-12 text-center space-y-3">
        <div className="w-12 h-12 rounded-xl r-primary-soft flex items-center justify-center mx-auto">
          <PackageOpen className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-foreground">{emptyMessage}</p>
        <p className="text-xs text-muted-foreground">
          New records will automatically appear here once activity occurs.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-card border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-muted border-b border-border text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`p-3.5 whitespace-nowrap ${col.className || ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row, rIdx) => (
              <tr
                key={row._id || rIdx}
                className="hover:bg-muted/40 transition-colors"
              >
                {columns.map((col, cIdx) => (
                  <td
                    key={cIdx}
                    className={`p-3.5 text-foreground ${col.className || ""}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
