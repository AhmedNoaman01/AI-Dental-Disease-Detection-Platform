import { useEffect, useState } from "react";
import { FiCheck, FiCpu, FiFileText, FiUploadCloud } from "react-icons/fi";

const steps = [
  {
    icon: FiUploadCloud,
    title: "Preparing the image",
    description: "Sending your X-ray securely for processing.",
  },
  {
    icon: FiCpu,
    title: "Running the AI model",
    description: "Segmenting teeth and scanning for conditions.",
  },
  {
    icon: FiFileText,
    title: "Building the result",
    description: "Generating the report and saving it to history.",
  },
];

const AnalysisLoader = () => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((current) => (current < steps.length - 1 ? current + 1 : current));
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      className="panel relative overflow-hidden p-6 sm:p-8"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-backgroundColor/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden bg-mint">
        <div className="h-full w-1/3 animate-shimmer rounded-full bg-gradient-to-r from-backgroundColor to-hoverColor" />
      </div>

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="relative mx-auto flex h-20 w-20 shrink-0 items-center justify-center sm:mx-0">
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-mint border-t-backgroundColor" />
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-xl text-backgroundColor">
            <FiCpu aria-hidden="true" />
          </span>
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-backgroundColor">
            Analyzing
          </p>
          <h2 className="mt-1 text-xl font-semibold text-ink sm:text-2xl">
            Your X-ray is being analyzed…
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            This can take a few moments. Please keep this page open.
          </p>

          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title }, index) => {
              const isDone = index < activeStep;
              const isCurrent = index === activeStep;
              return (
                <div
                  key={title}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-500 ${
                    isDone
                      ? "border-backgroundColor/30 bg-mint/40 text-ink2"
                      : isCurrent
                        ? "border-backgroundColor bg-white text-ink shadow-sm"
                        : "border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs transition-colors duration-500 ${
                      isDone
                        ? "bg-backgroundColor text-white"
                        : isCurrent
                          ? "bg-mint text-backgroundColor"
                          : "bg-white text-slate-400 ring-1 ring-slate-200"
                    }`}
                  >
                    {isDone ? <FiCheck aria-hidden="true" /> : <Icon aria-hidden="true" />}
                  </span>
                  <span className="text-xs font-semibold leading-tight">{title}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AnalysisLoader;
