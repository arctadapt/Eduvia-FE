import { formatDay, formatTime } from "../../utils/dates";
import { reportStatus, monthlyReport } from "../../utils/reports";
const columns = [
  "Tanggal",
  "Jam",
  "Materi",
  "Kelas",
  "Jurusan",
  "Guru",
  "Status",
];
const makeRows = (rows, now) =>
  rows.map((p) =>
    [
      formatDay(p.jadwal),
      formatTime(p.jadwal),
      p.judul_materi,
      p.kelas,
      p.jurusan,
      p.owner_name || "Belum ditetapkan",
      reportStatus(p, now),
    ].map((v) => String(v ?? "")),
  );
function download(blob, name) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
export async function exportPdf(rows, month, now) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(19);
  doc.text("Eduvia — Laporan kehadiran " + month, 14, 16);
  const { counts, percentage } = monthlyReport(rows, month, "", now);
  doc.setFontSize(10);
  doc.text(
    "Total: " +
      counts.total +
      "  |  Hadir: " +
      counts.attended +
      "  |  Tidak hadir: " +
      counts.absent +
      "  |  Terjadwal: " +
      counts.upcoming +
      "  |  Kehadiran: " +
      (percentage === null ? "-" : percentage + "%"),
    14,
    23,
  );
  autoTable(doc, {
    startY: 30,
    head: [columns],
    body: makeRows(rows, now),
    headStyles: { fillColor: [101, 33, 65] },
    styles: { fontSize: 9, overflow: "linebreak" },
  });
  doc.save("eduvia-laporan-" + month + ".pdf");
}
export async function exportExcel(rows, month, now) {
  const { default: ExcelJS } = await import("exceljs");
  const book = new ExcelJS.Workbook();
  const { counts, percentage } = monthlyReport(rows, month, "", now);
  const summary = book.addWorksheet("Ringkasan");
  summary.addRows([
    ["Bulan", month],
    ["Total jadwal", counts.total],
    ["Dihadiri", counts.attended],
    ["Tidak dihadiri", counts.absent],
    ["Terjadwal", counts.upcoming],
    ["Belum dicatat", counts.pending],
    ["Kehadiran", percentage === null ? "-" : percentage + "%"],
  ]);
  summary.getColumn(1).width = 24;
  summary.getColumn(2).width = 18;
  const sheet = book.addWorksheet("Kehadiran");
  sheet.addRow(columns);
  sheet.addRows(makeRows(rows, now));
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF652141" },
  };
  [30, 12, 44, 14, 22, 27, 20].forEach((width, index) => {
    sheet.getColumn(index + 1).width = width;
  });
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  sheet.autoFilter = "A1:G1";
  download(
    new Blob([await book.xlsx.writeBuffer()], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    "eduvia-laporan-" + month + ".xlsx",
  );
}
