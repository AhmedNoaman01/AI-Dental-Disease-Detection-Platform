/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import {
  FiActivity,
  FiClock,
  FiFileText,
  FiMaximize2,
  FiX,
} from "react-icons/fi";

const formatLabel = (key) =>
  String(key)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const parseReport = (report) => {
  if (report === null || report === undefined) return null;
  if (typeof report === "object") return report;
  if (typeof report !== "string") return { Result: String(report) };

  try {
    const parsed = JSON.parse(report);
    if (parsed && typeof parsed === "object") return parsed;
    return { Result: String(parsed) };
  } catch {
    return { Report: report };
  }
};

const renderValue = (value) => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value, null, 2);
};

const ReportView = ({ report, compact = false }) => {
  const parsed = parseReport(report);
  if (!parsed) {
    return <p className="text-sm text-slate-500">No report details were returned.</p>;
  }

  const entries = Object.entries(parsed);
  if (entries.length === 0) {
    return <p className="text-sm text-slate-500">Empty report.</p>;
  }

  return (
    <dl className={`space-y-2.5 ${compact ? "" : "text-sm"}`}>
      {entries.map(([key, value]) => (
        <div
          key={key}
          className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3"
        >
          <dt className="text-xs font-semibold uppercase tracking-wider text-backgroundColor">
            {formatLabel(key)}
          </dt>
          <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">
            {renderValue(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
};

const ResultCard = ({ analysis, imageUrl }) => {
  const [expanded, setExpanded] = useState(false);
  const isDisease = analysis.service === "diseases";
  const title = isDisease ? "Disease Detection" : "Tooth Segmentation";
  const dateLabel = new Date(analysis.createdAt).toLocaleString();

  useEffect(() => {
    if (!expanded) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setExpanded(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  const details = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-ink2">
          <FiActivity aria-hidden="true" />
          {title}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
          <FiClock aria-hidden="true" />
          {dateLabel}
        </span>
      </div>

      {isDisease ? (
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            <FiFileText aria-hidden="true" />
            Generated report
          </p>
          <ReportView report={analysis.report} compact />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-mint/60 to-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            Teeth counted
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-ink">
              {analysis.teethCount}
            </span>
            <span className="text-sm text-slate-500">teeth detected</span>
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-backgroundColor/30 hover:shadow-glow">
        <div className="relative overflow-hidden bg-gradient-to-br from-ink via-ink2 to-[#155e52] p-3">
          <div className="overflow-hidden rounded-2xl bg-ink/40">
            <img
              src={imageUrl}
              alt={`Saved ${isDisease ? "disease detection" : "tooth segmentation"} result`}
              className="h-56 w-full object-contain transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </div>
          <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
            {title}
          </span>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-label="View result full screen"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white"
          >
            <FiMaximize2 aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-ink">{title}</h3>
            <time className="text-right text-[11px] text-slate-500">{dateLabel}</time>
          </div>

          {isDisease ? (
            <div className="line-clamp-3">
              <ReportView report={analysis.report} compact />
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-gradient-to-br from-mint/60 to-white px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Teeth counted
              </span>
              <span className="text-2xl font-bold text-ink">{analysis.teethCount}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-ink2 transition hover:border-backgroundColor hover:bg-mint/50"
          >
            <FiMaximize2 aria-hidden="true" />
            View result
          </button>
        </div>
      </article>

      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} result details`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setExpanded(false);
          }}
        >
          <div className="my-auto w-full max-w-4xl animate-fade-up overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-ink via-ink2 to-[#155e52] px-5 py-4 text-white sm:px-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-300">
                  Analysis result
                </p>
                <h3 className="text-lg font-semibold">{title}</h3>
              </div>
              <button
                type="button"
                aria-label="Close result details"
                onClick={() => setExpanded(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
              >
                <FiX aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="flex items-center justify-center bg-gradient-to-br from-ink via-ink2 to-[#155e52] p-4 sm:p-6">
                <img
                  src={imageUrl}
                  alt={`Saved ${isDisease ? "disease detection" : "tooth segmentation"} result`}
                  className="max-h-[50vh] w-full rounded-2xl bg-ink/30 object-contain lg:max-h-[62vh]"
                />
              </div>
              <div className="max-h-[50vh] overflow-y-auto p-5 sm:p-6 lg:max-h-[62vh]">
                {details}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ResultCard;
