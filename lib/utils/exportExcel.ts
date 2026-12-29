import * as XLSX from "xlsx";
import { toast } from "sonner";

export interface ExportColumn<T> {
  header: string;
  accessor: (row: T) => string | number | boolean | null | undefined;
}

interface ExportToExcelOptions<T> {
  data: T[];
  columns: ExportColumn<T>[];
  filename: string;
  sheetName?: string;
}

export function exportToExcel<T>({
  data,
  columns,
  filename,
  sheetName = "Sheet1",
}: ExportToExcelOptions<T>) {
  if (!data || data.length === 0) {
    toast.error("No data available to export");
    return;
  }

  try {
    const rows = data.map((row) => {
      const record: Record<string, string | number | boolean | null | undefined> = {};
      for (const col of columns) {
        record[col.header] = col.accessor(row);
      }
      return record;
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);

    // Auto-fit column widths
    worksheet["!cols"] = columns.map((col) => ({
      wch: Math.max(col.header.length + 4, 16),
    }));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    XLSX.writeFile(workbook, `${filename}.xlsx`);
  } catch (error) {
    console.error("Export failed:", error);
    toast.error("Failed to export data");
  }
}