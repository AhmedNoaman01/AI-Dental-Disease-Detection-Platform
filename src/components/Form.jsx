import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FiActivity,
  FiAlertTriangle,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiImage,
  FiPlay,
  FiUsers,
  FiUser,
  FiXCircle,
} from "react-icons/fi";
import {
  AnalysisSaveError,
  retrySaveAnalysis,
  runAndPersistAnalysis,
} from "../services/analysisWorkflow.js";
import { createLocalPatientStore } from "../services/localPatientStore.js";
import { getCurrentAccountKey } from "../utils/localAccountStore.js";
import Plan from "./Plan";
import AnalysisLoader from "./AnalysisLoader";
import ResultCard from "./ResultCard";
import toothLogo from "../assets/images/tooth-svgrepo-com.svg";
import diseaseLogo from "../assets/images/mouth-emoji-smiley-svgrepo-com.svg";

const patientStore = createLocalPatientStore();

const serviceMeta = {
  segmentation: { label: "Tooth Segmentation", logo: toothLogo },
  diseases: { label: "Disease Detection", logo: diseaseLogo },
};

const filters = [
  { id: "all", label: "All results" },
  { id: "segmentation", label: "Segmentation" },
  { id: "diseases", label: "Disease detection" },
];

const Form = () => {
  const accountKey = getCurrentAccountKey();
  const [searchParams] = useSearchParams();
  const requestedPatientId = searchParams.get("patient") ?? "";
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [analyses, setAnalyses] = useState([]);
  const [imageUrls, setImageUrls] = useState(new Map());
  const [selectedService, setSelectedService] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [pendingAnalysis, setPendingAnalysis] = useState(null);
  const [isLoadingPatients, setIsLoadingPatients] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [historyFilter, setHistoryFilter] = useState("all");
  const operationInProgress = useRef(false);

  useEffect(() => {
    let active = true;
    patientStore.listPatients(accountKey)
      .then((records) => {
        if (!active) return;
        setPatients(records);
        setSelectedPatientId(
          requestedPatientId && records.some(({ id }) => id === requestedPatientId)
            ? requestedPatientId
            : "",
        );
      })
      .catch((error) => {
        if (active) {
          setLoadError(error instanceof Error
            ? error.message
            : "Patient records could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setIsLoadingPatients(false);
      });

    return () => {
      active = false;
    };
  }, [accountKey, requestedPatientId]);

  useEffect(() => {
    if (!selectedPatientId) {
      setAnalyses([]);
      return undefined;
    }

    let active = true;
    setIsLoadingHistory(true);
    patientStore.listAnalyses(accountKey, selectedPatientId)
      .then((records) => {
        if (active) setAnalyses(records);
      })
      .catch((error) => {
        if (active) {
          setHistoryError(error instanceof Error
            ? error.message
            : "Analysis history could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setIsLoadingHistory(false);
      });

    return () => {
      active = false;
    };
  }, [accountKey, selectedPatientId]);

  useEffect(() => {
    const urls = new Map(
      analyses.map((analysis) => [
        analysis.id,
        URL.createObjectURL(analysis.resultImage),
      ]),
    );
    setImageUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [analyses]);

  const selectedPatient = patients.find(({ id }) => id === selectedPatientId);
  const requestedPatientMissing = (
    requestedPatientId
    && !isLoadingPatients
    && !patients.some(({ id }) => id === requestedPatientId)
  );

  const handleFileUpload = (file) => {
    setSelectedImage(file);
    setSubmissionError("");
  };

  const handleFileError = (message) => {
    setSelectedImage(null);
    setSubmissionError(message);
  };

  const handlePatientChange = (patientId) => {
    setSelectedPatientId(patientId);
    setSelectedService("");
    setSelectedImage(null);
    setSubmissionError("");
    setHistoryFilter("all");
  };

  const handleSubmit = async () => {
    if (!selectedPatientId) {
      setSubmissionError("Select a patient before starting an analysis.");
      return;
    }
    if (!selectedService) {
      setSubmissionError("Choose Tooth Segmentation or Disease Detection.");
      return;
    }
    if (!selectedImage) {
      setSubmissionError("Upload a PNG or JPEG X-ray image to continue.");
      return;
    }
    if (operationInProgress.current || pendingAnalysis) return;

    operationInProgress.current = true;
    setIsSubmitting(true);
    setSubmissionError("");
    try {
      const saved = await runAndPersistAnalysis({
        accountKey,
        patientId: selectedPatientId,
        service: selectedService,
        sourceImage: selectedImage,
      }, { store: patientStore });
      setAnalyses((current) => [saved, ...current.filter(({ id }) => id !== saved.id)]);
      setPendingAnalysis(null);
    } catch (error) {
      setSubmissionError(error instanceof Error
        ? error.message
        : "Analysis could not be completed.");
      if (error instanceof AnalysisSaveError) {
        setPendingAnalysis(error.pendingAnalysis);
      }
    } finally {
      operationInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const handleRetrySave = async () => {
    if (!pendingAnalysis || operationInProgress.current) return;

    operationInProgress.current = true;
    setIsSubmitting(true);
    setSubmissionError("");
    try {
      const saved = await retrySaveAnalysis(pendingAnalysis, { store: patientStore });
      setAnalyses((current) => [saved, ...current.filter(({ id }) => id !== saved.id)]);
      setPendingAnalysis(null);
    } catch (error) {
      setSubmissionError(error instanceof Error
        ? error.message
        : "The result could not be saved.");
      if (error instanceof AnalysisSaveError) {
        setPendingAnalysis(error.pendingAnalysis);
      }
    } finally {
      operationInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const isDisabled = !selectedPatient || Boolean(pendingAnalysis) || Boolean(loadError);
  const isRunDisabled = (
    isSubmitting
    || isDisabled
    || !selectedService
    || !selectedImage
  );

  const steps = [
    { label: "Patient", done: Boolean(selectedPatient) },
    { label: "Service", done: Boolean(selectedService) },
    { label: "Upload", done: Boolean(selectedImage) },
    { label: "Result", done: analyses.length > 0 },
  ];
  const completedSteps = steps.filter((step) => step.done).length;

  const selectedServiceMeta = serviceMeta[selectedService];
  const filteredAnalyses = historyFilter === "all"
    ? analyses
    : analyses.filter((analysis) => analysis.service === historyFilter);

  const statusLabel = isSubmitting
    ? "Analyzing"
    : pendingAnalysis
      ? "Save pending"
      : isRunDisabled
        ? "Incomplete"
        : "Ready";

  return (
    <main className="min-h-[75vh] bg-surface px-4 pb-20 pt-24 text-left sm:px-6 md:pt-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-ink2 to-[#1a6b5d] p-6 text-white shadow-soft sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-backgroundColor/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-hoverColor/10 blur-3xl" />
          <div className="relative">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
              <FiActivity aria-hidden="true" />
              Guided analysis
            </p>
            <h1 className="text-3xl font-semibold md:text-4xl">
              Analyze a dental X-ray
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Choose the patient first, then select one service and image. Results are saved to that patient&apos;s local history.
            </p>

            <div className="mt-6">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-backgroundColor via-[#7fe0cd] to-hoverColor transition-all duration-500"
                  style={{ width: `${(completedSteps / steps.length) * 100}%` }}
                />
              </div>
              <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {steps.map((step, index) => (
                  <li
                    key={step.label}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-all duration-300 ${
                      step.done
                        ? "border-backgroundColor/40 bg-backgroundColor/20 text-white"
                        : "border-white/10 bg-white/5 text-slate-300"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300 ${
                        step.done
                          ? "bg-backgroundColor text-white"
                          : "bg-white/10 text-slate-200 ring-1 ring-white/20"
                      }`}
                    >
                      {step.done ? <FiCheck aria-hidden="true" /> : index + 1}
                    </span>
                    <span className="text-sm font-medium">{step.label}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </header>

        {loadError && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-800" role="alert">
            <FiXCircle className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>{loadError}</p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <section className="panel p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-lg text-backgroundColor">
                    <FiUser aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-backgroundColor">
                      Step 1
                    </p>
                    <h2 className="text-xl font-semibold text-ink">Choose a patient</h2>
                  </div>
                </div>
                {selectedPatient && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/60 px-3 py-1 text-xs font-semibold text-ink2">
                    <FiCheckCircle aria-hidden="true" />
                    Selected
                  </span>
                )}
              </div>

              <label className="block max-w-xl">
                <span className="mb-2 block text-sm font-semibold text-slate-800">Patient</span>
                <select
                  value={selectedPatientId}
                  onChange={(event) => handlePatientChange(event.target.value)}
                  disabled={isLoadingPatients || isSubmitting || Boolean(pendingAnalysis)}
                  className="field-input cursor-pointer bg-white disabled:cursor-not-allowed disabled:bg-slate-100"
                >
                  <option value="">
                    {isLoadingPatients ? "Loading patients…" : "Select a patient"}
                  </option>
                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>{patient.name}</option>
                  ))}
                </select>
              </label>
              {requestedPatientMissing && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800" role="status">
                  <FiAlertTriangle className="mt-0.5 shrink-0" aria-hidden="true" />
                  The linked patient is not available in this local account. Choose one of your patients.
                </p>
              )}
              {!isLoadingPatients && patients.length === 0 && (
                <p className="mt-3 text-sm text-slate-600">
                  Add a patient before analyzing an image.{" "}
                  <Link to="/control-patients" className="font-semibold text-backgroundColor underline">
                    Open patient records
                  </Link>
                </p>
              )}
            </section>

            <Plan
              selectedService={selectedService}
              onServiceChange={(service) => {
                setSelectedService(service);
                setSubmissionError("");
              }}
              selectedFile={selectedImage}
              onFileUpload={handleFileUpload}
              onFileError={handleFileError}
              isDisabled={isDisabled}
            />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:h-fit">
            <section className="panel overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-mint/50 to-white px-5 py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-backgroundColor">
                    Summary
                  </p>
                  <h2 className="text-lg font-semibold text-ink">Ready to analyze?</h2>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    statusLabel === "Ready"
                      ? "bg-backgroundColor text-white"
                      : statusLabel === "Analyzing"
                        ? "bg-hoverColor text-ink"
                        : statusLabel === "Save pending"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {statusLabel}
                </span>
              </div>

              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="flex items-center gap-2 text-sm text-slate-500">
                    <FiUser aria-hidden="true" />
                    Patient
                  </span>
                  <span className="truncate text-sm font-semibold text-ink">
                    {selectedPatient ? selectedPatient.name : "—"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="flex items-center gap-2 text-sm text-slate-500">
                    <FiActivity aria-hidden="true" />
                    Service
                  </span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    {selectedServiceMeta && (
                      <img src={selectedServiceMeta.logo} alt="" className="h-5 w-5 object-contain" />
                    )}
                    {selectedServiceMeta ? selectedServiceMeta.label : "—"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="flex items-center gap-2 text-sm text-slate-500">
                    <FiImage aria-hidden="true" />
                    X-ray
                  </span>
                  <span className="max-w-[11rem] truncate text-sm font-semibold text-ink">
                    {selectedImage ? selectedImage.name : "—"}
                  </span>
                </div>

                {submissionError && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                    <FiAlertTriangle className="mt-0.5 shrink-0" aria-hidden="true" />
                    <p>{submissionError}</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isRunDisabled}
                  className="btn-primary group mt-2 w-full px-6 py-3.5"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Analyzing…
                    </>
                  ) : (
                    <>
                      <FiPlay
                        className="transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                      Run analysis
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-slate-500">
                  {isRunDisabled
                    ? "Complete the steps on the left to start."
                    : "The image is sent securely for processing."}
                </p>
              </div>
            </section>

            {pendingAnalysis && (
              <section className="rounded-3xl border border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-sm" role="alert">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-lg">
                    <FiAlertTriangle aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-semibold">Analysis finished; saving is still needed</h2>
                    <p className="mt-1 text-sm">
                      Retry the local save. The image will not be sent for analysis again.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRetrySave}
                  disabled={isSubmitting}
                  className="mt-4 w-full rounded-xl bg-amber-900 px-4 py-2.5 font-semibold text-white transition hover:bg-amber-800 disabled:opacity-50"
                >
                  {isSubmitting ? "Saving…" : "Retry save"}
                </button>
              </section>
            )}

            <section className="panel p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                <FiUsers aria-hidden="true" />
                Quick tip
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Use a clear, well-lit X-ray image in PNG or JPEG format for the
                most accurate segmentation and detection results.
              </p>
            </section>
          </aside>
        </div>

        {isSubmitting && (
          <div className="mt-6">
            <AnalysisLoader />
          </div>
        )}

        <section className="panel mt-10 p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-lg text-backgroundColor">
                <FiActivity aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-backgroundColor">
                  Saved results
                </p>
                <h2 className="text-xl font-semibold text-ink">
                  {selectedPatient ? selectedPatient.name : "Patient history"}
                </h2>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {selectedPatient && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {analyses.length} {analyses.length === 1 ? "result" : "results"}
                </span>
              )}
              {selectedPatient && (
                <Link
                  to="/control-patients"
                  className="text-sm font-semibold text-backgroundColor hover:underline"
                >
                  Manage patients
                </Link>
              )}
            </div>
          </div>

          {analyses.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setHistoryFilter(filter.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-300 ${
                    historyFilter === filter.id
                      ? "bg-ink text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-mint/60"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          )}

          {historyError && (
            <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{historyError}</p>
          )}

          {isLoadingHistory ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading saved results">
              {[0, 1, 2].map((item) => (
                <div key={item} className="animate-pulse overflow-hidden rounded-3xl border border-slate-200 bg-white">
                  <div className="h-56 bg-slate-200" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-1/2 rounded bg-slate-200" />
                    <div className="h-12 w-full rounded-xl bg-slate-100" />
                    <div className="h-9 w-full rounded-xl bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : !selectedPatient ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-2xl text-backgroundColor">
                <FiImage aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm text-slate-600">
                Select a patient to see their saved X-rays and analysis results.
              </p>
            </div>
          ) : analyses.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-2xl text-backgroundColor">
                <FiClock aria-hidden="true" />
              </span>
              <p className="mt-4 font-medium text-ink">No results yet</p>
              <p className="mt-1 text-sm text-slate-500">
                No analysis has been saved for this patient yet.
              </p>
            </div>
          ) : filteredAnalyses.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              No results match this filter.
            </p>
          ) : (
            <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredAnalyses.map((analysis) => (
                <li key={analysis.id}>
                  <ResultCard analysis={analysis} imageUrl={imageUrls.get(analysis.id)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default Form;
