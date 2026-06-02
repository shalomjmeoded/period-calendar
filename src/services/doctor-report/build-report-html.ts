import { format, isValid, parseISO } from "date-fns";
import { DISCLAIMERS } from "@/content/disclaimers";
import { formatConfidenceForReport, type DoctorReportData } from "./types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(iso: string): string {
  const d = parseISO(iso);
  if (!isValid(d)) return iso;
  return format(d, "MMM d, yyyy");
}

function cell(value: string): string {
  return `<td>${escapeHtml(value)}</td>`;
}

export function buildDoctorReportHtml(data: DoctorReportData): string {
  const generated = formatDate(data.generatedAtIso.slice(0, 10));
  const rangeLabel = escapeHtml(data.range.label);

  if (!data.hasAnyDataEver) {
    return wrapDocument({
      title: "Cycle Journal",
      body: `
        <header class="head">
          <p class="brand">Cycle Journal</p>
          <h1>Clinician summary</h1>
          <p class="meta">Generated ${escapeHtml(generated)} · ${rangeLabel}</p>
        </header>
        <section class="empty">
          <h2>No data logged yet</h2>
          <p>You have not recorded any periods or daily logs in this app. Once you start tracking, you can export a summary to share with a healthcare professional.</p>
        </section>
        ${footerDisclaimer()}
      `,
    });
  }

  if (data.isEmptyForRange) {
    return wrapDocument({
      title: "Cycle Journal",
      body: `
        <header class="head">
          <p class="brand">Cycle Journal</p>
          <h1>Clinician summary</h1>
          <p class="meta">Generated ${escapeHtml(generated)} · ${rangeLabel}</p>
        </header>
        <section class="empty">
          <h2>Nothing in this date range</h2>
          <p>There are no periods or daily logs between ${escapeHtml(formatDate(data.range.startIso))} and ${escapeHtml(formatDate(data.range.endIso))}. Try a wider range or choose <strong>All time</strong>.</p>
        </section>
        ${footerDisclaimer()}
      `,
    });
  }

  const stats: string[] = [];
  stats.push(`<div class="stat"><span class="stat-label">Life stage</span><span class="stat-value">${escapeHtml(data.lifeStageLabel)}</span></div>`);
  if (data.avgCycleLengthDays != null) {
    stats.push(
      `<div class="stat"><span class="stat-label">Avg cycle</span><span class="stat-value">${data.avgCycleLengthDays} days</span></div>`,
    );
  }
  if (data.avgPeriodLengthDays != null) {
    stats.push(
      `<div class="stat"><span class="stat-label">Avg period</span><span class="stat-value">${data.avgPeriodLengthDays} days</span></div>`,
    );
  }
  if (data.insights) {
    stats.push(
      `<div class="stat"><span class="stat-label">Cycles logged</span><span class="stat-value">${data.insights.completedCycleCount}</span></div>`,
    );
    if (data.insights.cycleVariabilityDays != null) {
      stats.push(
        `<div class="stat"><span class="stat-label">Variability</span><span class="stat-value">±${data.insights.cycleVariabilityDays} days</span></div>`,
      );
    }
  }

  let predictionHtml = "";
  if (data.prediction) {
    const p = data.prediction;
    const periodEstimate =
      p.range_start && p.range_end
        ? `${formatDate(p.range_start)} – ${formatDate(p.range_end)}`
        : formatDate(p.next_period_start);
    predictionHtml = `
      <section class="block">
        <h2>Current estimates</h2>
        <p class="note">Estimates only — not for contraception or diagnosis.</p>
        <ul class="lines">
          <li><strong>Next period:</strong> ${escapeHtml(periodEstimate)}</li>
          <li><strong>Confidence:</strong> ${escapeHtml(formatConfidenceForReport(p.confidence_level))}</li>
          ${p.fertile_start && p.fertile_end ? `<li><strong>Fertile window:</strong> ${escapeHtml(formatDate(p.fertile_start))} – ${escapeHtml(formatDate(p.fertile_end))}</li>` : ""}
        </ul>
      </section>`;
  }

  const periodRows = data.periods
    .map(
      (p) =>
        `<tr>${cell(formatDate(p.startDate))}${cell(formatDate(p.endDate))}${cell(String(p.lengthDays))}</tr>`,
    )
    .join("");

  const logRows = data.logs
    .map(
      (l) =>
        `<tr>${cell(formatDate(l.date))}${cell(l.flow)}${cell(l.mood)}${cell(l.symptoms)}${cell(l.notes)}</tr>`,
    )
    .join("");

  return wrapDocument({
    title: "Cycle Journal",
    body: `
      <header class="head">
        <p class="brand">Cycle Journal</p>
        <h1>Clinician summary</h1>
        <p class="meta">Generated ${escapeHtml(generated)} · ${rangeLabel}</p>
        <p class="meta subtle">Exported from this device only</p>
      </header>

      <section class="stats">${stats.join("")}</section>

      ${predictionHtml}

      <section class="block">
        <h2>Periods (${data.periods.length})</h2>
        <table>
          <thead><tr><th>Start</th><th>End</th><th>Days</th></tr></thead>
          <tbody>${periodRows}</tbody>
        </table>
      </section>

      <section class="block">
        <h2>Daily logs (${data.logs.length})</h2>
        <table class="logs">
          <thead><tr><th>Date</th><th>Flow</th><th>Mood</th><th>Symptoms</th><th>Notes</th></tr></thead>
          <tbody>${logRows}</tbody>
        </table>
      </section>

      ${footerDisclaimer()}
    `,
  });
}

function footerDisclaimer(): string {
  return `
    <footer class="foot">
      <p>${escapeHtml(DISCLAIMERS.notMedicalAdvice)}</p>
      <p>${escapeHtml(DISCLAIMERS.predictionsEstimate)} ${escapeHtml(DISCLAIMERS.seekCare)}</p>
    </footer>`;
}

function wrapDocument({ title, body }: { title: string; body: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { margin: 20mm 16mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 11pt;
      line-height: 1.5;
      color: #1c1917;
      margin: 0;
      padding: 32px 28px;
      background: #fff;
    }
    .head { margin-bottom: 28px; padding-bottom: 16px; border-bottom: 1px solid #e7e5e4; }
    .brand {
      font-size: 9pt;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #c45c7a;
      margin: 0 0 6px;
      font-weight: 600;
    }
    h1 { font-size: 22pt; font-weight: 600; margin: 0 0 8px; letter-spacing: -0.02em; }
    h2 { font-size: 11pt; font-weight: 600; margin: 0 0 10px; color: #44403c; text-transform: uppercase; letter-spacing: 0.06em; }
    .meta { margin: 0; font-size: 10pt; color: #78716c; }
    .meta.subtle { margin-top: 4px; font-size: 9pt; }
    .stats {
      display: flex;
      flex-wrap: wrap;
      gap: 12px 24px;
      margin-bottom: 28px;
    }
    .stat { min-width: 100px; }
    .stat-label { display: block; font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #a8a29e; }
    .stat-value { display: block; font-size: 13pt; font-weight: 600; color: #1c1917; }
    .block { margin-bottom: 28px; page-break-inside: avoid; }
    .note { font-size: 9pt; color: #78716c; margin: 0 0 8px; }
    .lines { margin: 0; padding-left: 18px; }
    .lines li { margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
    th {
      text-align: left;
      font-weight: 600;
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #78716c;
      padding: 8px 10px 8px 0;
      border-bottom: 1px solid #e7e5e4;
    }
    td {
      padding: 8px 10px 8px 0;
      border-bottom: 1px solid #f5f5f4;
      vertical-align: top;
    }
    table.logs td:nth-child(5) { max-width: 140px; word-break: break-word; }
    .empty {
      text-align: center;
      padding: 48px 16px;
      margin: 24px 0 40px;
      background: #fafaf8;
      border-radius: 12px;
    }
    .empty h2 { text-transform: none; letter-spacing: 0; font-size: 14pt; margin-bottom: 12px; color: #1c1917; }
    .empty p { max-width: 360px; margin: 0 auto; color: #57534e; font-size: 11pt; line-height: 1.55; }
    .foot {
      margin-top: 36px;
      padding-top: 16px;
      border-top: 1px solid #e7e5e4;
      font-size: 8.5pt;
      color: #78716c;
      line-height: 1.45;
    }
    .foot p { margin: 0 0 8px; }
  </style>
</head>
<body>
  ${body}
</body>
</html>`;
}
