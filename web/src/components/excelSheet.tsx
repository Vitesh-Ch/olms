import * as XLSX from "xlsx";

interface Column {
  key: string;
  label: string;
}

interface ExportToExcelParams<T> {
  data: T[];
  columns: Column[];
  fileName: string;
  sheetName?: string;
  filterMetadata?: { 'Filter Applied': string; Value: string | null }[];
}

export function exportToExcel<T>({
  data,
  columns,
  fileName,
  sheetName = "Sheet1",
  filterMetadata = [],
}: ExportToExcelParams<T>) {
  // Transform data to match column labels
  const exportData = data.map((item) =>
    columns.reduce((acc, col) => {
      acc[col.label] = (item as any)[col.key] ?? '';
      return acc;
    }, {} as { [key: string]: any })
  );

  // Create worksheet from data
  const worksheet = XLSX.utils.json_to_sheet(exportData);

  // Auto-size columns
  const maxWidths = columns.map((col) => ({
    wch: Math.max(
      col.label.length,
      ...exportData.map((row) => String(row[col.label] || "").length)
    ),
  }));
  worksheet["!cols"] = maxWidths;

  // Create workbook and append data sheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  // Add filter metadata sheet if provided
  if (filterMetadata.length > 0) {
    // Convert null values to empty strings for metadata
    const safeMetadata = filterMetadata.map((meta) => ({
      'Filter Applied': meta['Filter Applied'],
      Value: meta.Value ?? 'None',
    }));
    const metadataWorksheet = XLSX.utils.json_to_sheet(safeMetadata);
    XLSX.utils.book_append_sheet(workbook, metadataWorksheet, "Filter Details");
  }

  // Generate and download the Excel file
  XLSX.writeFile(workbook, `${fileName}_${new Date().toISOString().split('T')[0]}.xlsx`);
}