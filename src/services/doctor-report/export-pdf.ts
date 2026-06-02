import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { format } from "date-fns";
import { buildDoctorReportHtml } from "./build-report-html";
import { loadDoctorReportData } from "./load-report-data";
import type { DoctorReportDateRange } from "./report-range";
import type { DoctorReportExportResult } from "./types";

async function exportPdfWeb(html: string): Promise<DoctorReportExportResult> {
  if (typeof window === "undefined") {
    return { ok: false, message: "PDF export is only available in the browser." };
  }

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    return {
      ok: false,
      message: "Allow pop-ups for this site, then try again. Use Print → Save as PDF.",
    };
  }

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();

  const triggerPrint = () => {
    printWindow.focus();
    printWindow.print();
  };

  if (printWindow.document.readyState === "complete") {
    setTimeout(triggerPrint, 250);
  } else {
    printWindow.addEventListener("load", () => setTimeout(triggerPrint, 250));
  }

  return { ok: true, uri: "" };
}

export async function exportDoctorReportPdf(range: DoctorReportDateRange): Promise<DoctorReportExportResult> {
  try {
    const data = await loadDoctorReportData(range);
    const html = buildDoctorReportHtml(data);

    if (Platform.OS === "web") {
      return exportPdfWeb(html);
    }

    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    const fileName = `cycle-journal-${format(new Date(), "yyyy-MM-dd-HHmm")}.pdf`;
    const destDir = FileSystem.documentDirectory;
    if (!destDir) {
      return { ok: false, message: "Could not access app storage to save the PDF." };
    }

    const destUri = `${destDir}${fileName}`;
    const existing = await FileSystem.getInfoAsync(destUri);
    if (existing.exists) {
      await FileSystem.deleteAsync(destUri, { idempotent: true });
    }
    await FileSystem.copyAsync({ from: uri, to: destUri });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(destUri, {
        mimeType: "application/pdf",
        dialogTitle: "Share clinician summary",
        UTI: "com.adobe.pdf",
      });
    }

    return { ok: true, uri: destUri };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create PDF";
    return { ok: false, message };
  }
}
