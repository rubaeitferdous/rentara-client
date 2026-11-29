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
      <div className="rounded-[20px] bg-card border border-border p-12 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-accent text-accent-foreground flex items-center justify-center mx-auto">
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
    <div className="rounded-[20px] bg-card border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-border bg-secondary text-muted-foreground text-[11px] uppercase tracking-wider">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`py-3.5 px-5 font-bold whitespace-nowrap ${col.className || ""}`}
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
                className="hover:bg-muted/35 transition-colors"
              >
                {columns.map((col, cIdx) => (
                  <td
                    key={cIdx}
                    className={`py-3.5 px-5 text-foreground ${col.className || ""}`}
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
