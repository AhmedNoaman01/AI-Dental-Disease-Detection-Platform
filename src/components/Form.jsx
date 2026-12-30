import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AnalysisSaveError,
  retrySaveAnalysis,
  runAndPersistAnalysis,
} from "../services/analysisWorkflow.js";
import { createLocalPatientStore } from "../services/localPatientStore.js";
import { getCurrentAccountKey } from "../utils/localAccountStore.js";
import Plan from "./Plan";

const patientStore = createLocalPatientStore();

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
    setHistoryError("");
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

  return (
    <main className="min-h-[65vh] bg-slate-50 px-4 pb-16 pt-28 text-left md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
            Guided analysis
          </p>
          <h1 className="text-3xl font-semibold text-slate-900 md:text-4xl">
            Analyze a dental X-ray
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            Choose the patient first, then select one service and image. Results are saved to that patient&apos;s local history.
          </p>
        </header>

        {loadError && (
          <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800" role="alert">
            {loadError}
          </p>
        )}

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <label className="block max-w-xl">
            <span className="mb-2 block text-sm font-semibold text-slate-800">Patient</span>
            <select
              value={selectedPatientId}
              onChange={(event) => handlePatientChange(event.target.value)}
              disabled={isLoadingPatients || isSubmitting || Boolean(pendingAnalysis)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:bg-slate-100"
            >
              <option value="">Select a patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>{patient.name}</option>
              ))}
            </select>
          </label>
          {requestedPatientMissing && (
            <p className="mt-3 text-sm text-amber-800" role="status">
              The linked patient is not available in this local account. Choose one of your patients.
            </p>
          )}
          {!isLoadingPatients && patients.length === 0 && (
            <p className="mt-3 text-sm text-slate-600">
              Add a patient before analyzing an image.{" "}
              <Link to="/control-patients" className="font-semibold text-teal-800 underline">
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
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          isDisabled={!selectedPatient || Boolean(pendingAnalysis) || Boolean(loadError)}
          submissionError={submissionError}
        />

        {pendingAnalysis && (
          <section className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950" role="alert">
            <h2 className="font-semibold">Analysis finished; saving is still needed</h2>
            <p className="mt-1 text-sm">
              Retry the local save. The image will not be sent for analysis again.
            </p>
            <button
              type="button"
              onClick={handleRetrySave}
              disabled={isSubmitting}
              className="mt-4 rounded-lg bg-amber-900 px-4 py-2 font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
            >
              {isSubmitting ? "Saving…" : "Retry save"}
            </button>
          </section>
        )}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-700">
                Saved results
              </p>
              <h2 className="text-xl font-semibold text-slate-900">
                {selectedPatient ? selectedPatient.name : "Patient history"}
              </h2>
            </div>
            {selectedPatient && (
              <Link
                to="/control-patients"
                className="text-sm font-semibold text-teal-800 hover:underline"
              >
                Manage patients
              </Link>
            )}
          </div>
          {historyError && (
            <p className="mb-4 text-sm text-red-700" role="alert">{historyError}</p>
          )}
          {isLoadingHistory ? (
            <p className="py-5 text-slate-600" role="status">Loading saved results…</p>
          ) : !selectedPatient ? (
            <p className="rounded-xl bg-slate-50 p-5 text-slate-600">
              Select a patient to see their saved X-rays and analysis results.
            </p>
          ) : analyses.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-slate-600">
              No analysis has been saved for this patient yet.
            </p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {analyses.map((analysis) => (
                <li key={analysis.id} className="overflow-hidden rounded-xl border border-slate-200">
                  <img
                    src={imageUrls.get(analysis.id)}
                    alt={`Saved ${analysis.service === "diseases" ? "disease detection" : "tooth segmentation"} result`}
                    className="h-56 w-full bg-slate-100 object-contain"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold text-slate-900">
                        {analysis.service === "diseases" ? "Disease Detection" : "Tooth Segmentation"}
                      </h3>
                      <time className="text-xs text-slate-500">
                        {new Date(analysis.createdAt).toLocaleString()}
                      </time>
                    </div>
                    {analysis.service === "segmentation" ? (
                      <p className="mt-2 text-sm text-slate-700">
                        Teeth counted: <strong>{analysis.teethCount}</strong>
                      </p>
                    ) : (
                      <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                        {typeof analysis.report === "string"
                          ? analysis.report
                          : JSON.stringify(analysis.report, null, 2)}
                      </pre>
                    )}
                  </div>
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
