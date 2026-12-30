import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createLocalPatientStore } from "../services/localPatientStore.js";
import { getCurrentAccountKey } from "../utils/localAccountStore.js";

const patientStore = createLocalPatientStore();

const ControlPatients = () => {
  const accountKey = getCurrentAccountKey();
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [analyses, setAnalyses] = useState([]);
  const [imageUrls, setImageUrls] = useState(new Map());
  const [patientName, setPatientName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    patientStore.listPatients(accountKey)
      .then((records) => {
        if (active) setPatients(records);
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error
            ? loadError.message
            : "Patient records could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accountKey]);

  useEffect(() => {
    if (!selectedPatientId) {
      setAnalyses([]);
      return undefined;
    }

    let active = true;
    setHistoryLoading(true);
    patientStore.listAnalyses(accountKey, selectedPatientId)
      .then((records) => {
        if (active) setAnalyses(records);
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error
            ? loadError.message
            : "Patient history could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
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

  const handleAddPatient = async (event) => {
    event.preventDefault();
    if (!patientName.trim()) {
      setError("Enter a patient name to continue.");
      return;
    }

    setIsSaving(true);
    setError("");
    try {
      const patient = await patientStore.addPatient(accountKey, patientName);
      setPatients((current) => [...current, patient]);
      setSelectedPatientId(patient.id);
      setPatientName("");
    } catch (saveError) {
      setError(saveError instanceof Error
        ? saveError.message
        : "Patient could not be saved.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePatient = async (patient) => {
    if (!window.confirm(`Delete ${patient.name} and all of their saved analyses?`)) {
      return;
    }

    setError("");
    try {
      await patientStore.deletePatient(accountKey, patient.id);
      setPatients((current) => current.filter(({ id }) => id !== patient.id));
      if (selectedPatientId === patient.id) {
        setSelectedPatientId("");
        setAnalyses([]);
      }
    } catch (deleteError) {
      setError(deleteError instanceof Error
        ? deleteError.message
        : "Patient could not be deleted.");
    }
  };

  return (
    <main className="min-h-[65vh] bg-slate-50 px-4 pb-16 pt-28 text-left md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Patient workspace
            </p>
            <h1 className="text-3xl font-semibold text-slate-900 md:text-4xl">
              Your patients
            </h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Patient records and X-ray history are stored in this browser for your local account.
            </p>
          </div>
          {selectedPatient && (
            <Link
              to={`/Services?patient=${encodeURIComponent(selectedPatient.id)}`}
              className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800"
            >
              Start new analysis
            </Link>
          )}
        </header>

        {error && (
          <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800" role="alert">
            {error}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900">Patient list</h2>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800">
                {patients.length} {patients.length === 1 ? "patient" : "patients"}
              </span>
            </div>

            {isLoading ? (
              <p className="py-8 text-slate-600" role="status">Loading patient records…</p>
            ) : patients.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-5 text-slate-600">
                No patients yet. Add a patient to start a local record.
              </p>
            ) : (
              <ul className="space-y-3">
                {patients.map((patient) => (
                  <li
                    key={patient.id}
                    className={`rounded-xl border p-4 transition ${
                      selectedPatientId === patient.id
                        ? "border-teal-500 bg-teal-50/60"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => setSelectedPatientId(patient.id)}
                        aria-pressed={selectedPatientId === patient.id}
                        className="text-left"
                      >
                        <span className="block font-semibold text-slate-900">{patient.name}</span>
                        <span className="mt-1 block text-sm text-slate-500">
                          Added {new Date(patient.createdAt).toLocaleDateString()}
                        </span>
                      </button>
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/Services?patient=${encodeURIComponent(patient.id)}`}
                          className="rounded-lg px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50"
                        >
                          New analysis
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeletePatient(patient)}
                          className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-700">
              Local record
            </p>
            <h2 className="text-xl font-semibold text-slate-900">Add a patient</h2>
            <p className="mt-2 text-sm text-slate-600">
              Only a display name is needed. It stays in this browser.
            </p>
            <form className="mt-5 space-y-4" onSubmit={handleAddPatient}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">Patient name</span>
                <input
                  type="text"
                  value={patientName}
                  onChange={(event) => setPatientName(event.target.value)}
                  maxLength={100}
                  autoComplete="off"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  placeholder="Enter a display name"
                />
              </label>
              <button
                type="submit"
                disabled={isSaving || isLoading}
                className="w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving…" : "Add patient"}
              </button>
            </form>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-5">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-700">
              Patient history
            </p>
            <h2 className="text-xl font-semibold text-slate-900">
              {selectedPatient ? selectedPatient.name : "Select a patient"}
            </h2>
          </div>
          {!selectedPatient ? (
            <p className="rounded-xl bg-slate-50 p-5 text-slate-600">
              Choose a patient above to view their saved analyses.
            </p>
          ) : historyLoading ? (
            <p className="py-6 text-slate-600" role="status">Loading saved analyses…</p>
          ) : analyses.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-slate-600">
              No analyses saved for this patient yet.
            </p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {analyses.map((analysis) => (
                <li key={analysis.id} className="overflow-hidden rounded-xl border border-slate-200">
                  <img
                    src={imageUrls.get(analysis.id)}
                    alt={`Saved ${analysis.service === "diseases" ? "disease detection" : "tooth segmentation"} result`}
                    className="h-52 w-full bg-slate-100 object-contain"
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
                      <pre className="mt-3 max-h-36 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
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

export default ControlPatients;
