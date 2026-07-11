/**
 * CSV export of a per-org report — the artifact grant writers hand to
 * funders (nonprofit.md, Feature 2). CSV first because every funder can open
 * it; a styled PDF can be layered on later (e.g. react-pdf) using the same
 * OrgReport input.
 */
import type { OrgReport } from "./orgReport";

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function rows(...lines: (string | number)[][]): string {
  return lines.map((l) => l.map(csvCell).join(",")).join("\n");
}

/** Build the full CSV text for a funding report. */
export function reportToCsv(report: OrgReport): string {
  const sections = [
    rows(
      ["Belonging Collective — Organization Report"],
      ["Organization", report.orgId],
      ["Period", `${report.from} to ${report.to}`],
      [],
      ["Metric", "Value"],
      ["Opportunities posted", report.totalOpportunitiesPosted],
      ["Card impressions (reach)", report.totalImpressions],
      ["Opportunity views", report.totalViews],
      ["CTA clicks (Register / Learn More / Contact)", report.totalCtaClicks]
    ),
    rows(
      [],
      ["Top opportunities"],
      ["Event ID", "Views", "CTA clicks"],
      ...report.topOpportunities.map((o) => [o.eventId, o.views, o.ctaClicks])
    ),
    rows(
      [],
      ["Views by region (coarse)"],
      ["Region", "Views"],
      ...Object.entries(report.regionBreakdown).map(([r, n]) => [r, n])
    ),
    rows(
      [],
      ["Quiz interests"],
      ["Interest", "Count"],
      ...Object.entries(report.interestBreakdown).map(([i, n]) => [i, n])
    ),
  ];
  return sections.join("\n") + "\n";
}

/** Trigger a browser download of the CSV (client-side only). */
export function downloadReportCsv(report: OrgReport): void {
  const blob = new Blob([reportToCsv(report)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${report.orgId}-report-${report.from}-to-${report.to}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
