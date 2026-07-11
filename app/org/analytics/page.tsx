"use client";

/**
 * /org/analytics — organization funding reports. Download CSV reports showing
 * reach, engagement, and outcomes for grant applications (Feature 2, nonprofit.md).
 */
import { useState, useEffect } from "react";
import Link from "next/link";
import type { OrgReport } from "@/analytics/orgReport";
import { reportToCsv, downloadReportCsv } from "@/analytics/exportReport";
import { DEMO_ORG_ID } from "@/intake/postingStore";

export default function AnalyticsPage() {
  const [orgId, setOrgId] = useState(DEMO_ORG_ID);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [report, setReport] = useState<OrgReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Set default date range to current month
  useEffect(() => {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];
    const to = now.toISOString().split("T")[0];
    setFromDate(from);
    setToDate(to);
  }, []);

  async function handleGenerateReport(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setReport(null);

    try {
      const params = new URLSearchParams({
        org_id: orgId,
        from: fromDate,
        to: toDate,
      });

      const res = await fetch(`/api/analytics/report?${params}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to load report");
      }

      const data: OrgReport = await res.json();
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  function handleDownloadCsv() {
    if (report) {
      downloadReportCsv(report);
    }
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
      <header>
        <h1 className="text-3xl font-bold text-zinc-900">Engagement reports</h1>
        <p className="mt-1 text-lg text-zinc-700">
          View and download engagement metrics for your opportunities.
        </p>
      </header>

      <form onSubmit={handleGenerateReport} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 rounded-2xl border-2 border-zinc-200 bg-white p-6">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="orgId"
              className="text-lg font-semibold text-zinc-900"
            >
              Organization
            </label>
            <input
              id="orgId"
              type="text"
              value={orgId}
              onChange={(e) => setOrgId(e.target.value)}
              placeholder="Your organization name"
              className="rounded-lg border-2 border-zinc-300 px-4 py-3 text-lg focus-visible:border-emerald-500 focus-visible:outline-none"
            />
            <p className="text-sm text-zinc-600">
              Enter your organization's name as it appears in the system.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="fromDate"
                className="text-lg font-semibold text-zinc-900"
              >
                Start date
              </label>
              <input
                id="fromDate"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
                className="rounded-lg border-2 border-zinc-300 px-4 py-3 text-lg focus-visible:border-emerald-500 focus-visible:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="toDate"
                className="text-lg font-semibold text-zinc-900"
              >
                End date
              </label>
              <input
                id="toDate"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                required
                className="rounded-lg border-2 border-zinc-300 px-4 py-3 text-lg focus-visible:border-emerald-500 focus-visible:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-emerald-600 px-8 py-4 text-lg font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500 disabled:opacity-50"
          >
            {loading ? "Loading report…" : "Generate report"}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-6">
          <p className="text-lg font-semibold text-red-900">Error</p>
          <p className="mt-2 text-base text-red-800">{error}</p>
        </div>
      )}

      {report && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-700">Report</p>
                <h2 className="text-2xl font-bold text-emerald-900">
                  {report.orgId}
                </h2>
                <p className="mt-1 text-base text-emerald-800">
                  {report.from} to {report.to}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="rounded-full bg-emerald-600 px-6 py-3 text-lg font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500"
              >
                📥 Download CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MetricCard
              label="Opportunities posted"
              value={report.totalOpportunitiesPosted}
              detail="in this period"
            />
            <MetricCard
              label="Total reach"
              value={report.totalImpressions}
              detail="card impressions"
            />
            <MetricCard
              label="People engaged"
              value={report.totalViews}
              detail="opened an opportunity"
            />
            <MetricCard
              label="Registrations"
              value={report.totalCtaClicks}
              detail="primary outcome metric"
            />
          </div>

          {report.topOpportunities.length > 0 && (
            <div className="flex flex-col gap-4 rounded-2xl border-2 border-zinc-200 bg-white p-6">
              <h3 className="text-xl font-bold text-zinc-900">
                Top opportunities
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-base">
                  <thead>
                    <tr className="border-b-2 border-zinc-200">
                      <th className="px-4 py-3 font-semibold text-zinc-900">
                        Event
                      </th>
                      <th className="px-4 py-3 font-semibold text-zinc-900">
                        Views
                      </th>
                      <th className="px-4 py-3 font-semibold text-zinc-900">
                        Registrations
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.topOpportunities.map((opp) => (
                      <tr
                        key={opp.eventId}
                        className="border-b border-zinc-100 hover:bg-zinc-50"
                      >
                        <td className="px-4 py-3 text-zinc-900">
                          {opp.eventId}
                        </td>
                        <td className="px-4 py-3 text-zinc-700">{opp.views}</td>
                        <td className="px-4 py-3 text-zinc-700">
                          {opp.ctaClicks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {Object.keys(report.regionBreakdown).length > 0 && (
            <div className="flex flex-col gap-4 rounded-2xl border-2 border-zinc-200 bg-white p-6">
              <h3 className="text-xl font-bold text-zinc-900">
                Engagement by region
              </h3>
              <div className="space-y-2">
                {Object.entries(report.regionBreakdown)
                  .sort(([, a], [, b]) => b - a)
                  .map(([region, count]) => (
                    <div key={region} className="flex items-center justify-between">
                      <span className="text-base text-zinc-700">{region}</span>
                      <span className="font-semibold text-zinc-900">{count}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {Object.keys(report.interestBreakdown).length > 0 && (
            <div className="flex flex-col gap-4 rounded-2xl border-2 border-zinc-200 bg-white p-6">
              <h3 className="text-xl font-bold text-zinc-900">
                Popular interests
              </h3>
              <div className="space-y-2">
                {Object.entries(report.interestBreakdown)
                  .sort(([, a], [, b]) => b - a)
                  .map(([interest, count]) => (
                    <div key={interest} className="flex items-center justify-between">
                      <span className="text-base text-zinc-700">{interest}</span>
                      <span className="font-semibold text-zinc-900">{count}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border-2 border-zinc-100 bg-zinc-50 p-6">
            <p className="text-sm text-zinc-600">
              <strong>Measurement definition:</strong> A Register click is counted
              as an engagement outcome. It represents a person expressing intent to
              participate. We cannot track whether they completed sign-up on the
              external platform, so Register clicks serve as a leading indicator of
              impact.
            </p>
          </div>
        </div>
      )}

      <div className="border-t border-zinc-200 pt-6">
        <Link
          href="/org"
          className="text-lg font-medium text-emerald-700 underline underline-offset-4 hover:text-emerald-800"
        >
          ← Back to dashboard
        </Link>
      </div>
    </main>
  );
}

function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border-2 border-zinc-200 bg-white p-6">
      <p className="text-sm font-medium text-zinc-600">{label}</p>
      <p className="text-4xl font-bold text-zinc-900">{value}</p>
      <p className="text-sm text-zinc-500">{detail}</p>
    </div>
  );
}
