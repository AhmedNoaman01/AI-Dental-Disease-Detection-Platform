import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiActivity,
  FiClock,
  FiImage,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUserPlus,
  FiUsers,
} from "react-icons/fi";
import { createLocalPatientStore } from "../services/localPatientStore.js";
import { getCurrentAccountKey } from "../utils/localAccountStore.js";
import ResultCard from "../components/ResultCard.jsx";

const patientStore = createLocalPatientStore();

const filters = [
  { id: "all", label: "All results" },
  { id: "segmentation", label: "Segmentation" },
  { id: "diseases", label: "Disease detection" },
];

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
  const [searchQuery, setSearchQuery] = useState("");
  const [historyFilter, setHistoryFilter] = useState("all");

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

  const handleSelectPatient = (patientId) => {
    setSelectedPatientId(patientId);
    setHistoryFilter("all");
  };

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );
  const filteredAnalyses = historyFilter === "all"
    ? analyses
    : analyses.filter((analysis) => analysis.service === historyFilter);

  return (
    <main className="min-h-[75vh] bg-surface px-4 pb-20 pt-24 text-left sm:px-6 md:pt-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-ink2 to-[#1a6b5d] p-6 text-white shadow-soft sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-backgroundColor/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-hoverColor/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-teal-300">
                <FiUsers aria-hidden="true" />
                Patient workspace
              </p>
              <h1 className="text-3xl font-semibold md:text-4xl">
                Your patients
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Patient records and X-ray history are stored in this browser for your local account.
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm">
                  <FiUsers className="text-teal-300" aria-hidden="true" />
                  <strong className="font-semibold">{patients.length}</strong>
                  <span className="text-slate-300">
                    {patients.length === 1 ? "patient" : "patients"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm">
                  <FiActivity className="text-teal-300" aria-hidden="true" />
                  <strong className="font-semibold">{analyses.length}</strong>
                  <span className="text-slate-300">
                    saved {analyses.length === 1 ? "result" : "results"}
                  </span>
                </span>
              </div>
            </div>
            {selectedPatient && (
              <Link
                to={`/Services?patient=${encodeURIComponent(selectedPatient.id)}`}
                className="btn-accent shrink-0"
              >
                <FiPlus aria-hidden="true" />
                Start new analysis
              </Link>
            )}
          </div>
        </header>

        {error && (
          <p className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-800" role="alert">
            {error}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
          <div className="space-y-6">
            <section className="panel p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-lg text-backgroundColor">
                  <FiUserPlus aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-backgroundColor">
                    Local record
                  </p>
                  <h2 className="text-lg font-semibold text-ink">Add a patient</h2>
                </div>
              </div>
              <p className="text-sm text-slate-600">
                Only a display name is needed. It stays in this browser.
              </p>
              <form className="mt-4 space-y-3" onSubmit={handleAddPatient}>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">Patient name</span>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(event) => setPatientName(event.target.value)}
                    maxLength={100}
                    autoComplete="off"
                    className="field-input"
                    placeholder="Enter a display name"
                  />
                </label>
                <button
                  type="submit"
                  disabled={isSaving || isLoading}
                  className="btn-primary w-full"
                >
                  <FiPlus aria-hidden="true" />
                  {isSaving ? "Saving…" : "Add patient"}
                </button>
              </form>
            </section>

            <section className="panel p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-lg text-backgroundColor">
                    <FiUsers aria-hidden="true" />
                  </span>
                  <h2 className="text-lg font-semibold text-ink">Patient list</h2>
                </div>
                <span className="rounded-full bg-mint/70 px-3 py-1 text-xs font-semibold text-ink2">
                  {patients.length}
                </span>
              </div>

              {patients.length > 0 && (
                <label className="relative mb-4 block">
                  <span className="sr-only">Search patients</span>
                  <FiSearch
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search patients…"
                    className="field-input py-2.5 pl-10"
                  />
                </label>
              )}

              {isLoading ? (
                <div className="space-y-3" role="status" aria-label="Loading patient records">
                  {[0, 1, 2].map((item) => (
                    <div key={item} className="animate-pulse rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-slate-200" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3.5 w-2/3 rounded bg-slate-200" />
                          <div className="h-3 w-1/3 rounded bg-slate-100" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : patients.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center">
                  <p className="text-sm text-slate-600">
                    No patients yet. Add a patient to start a local record.
                  </p>
                </div>
              ) : filteredPatients.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-500">
                  No patients match &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                <ul className="max-h-[26rem] space-y-3 overflow-y-auto pr-1">
                  {filteredPatients.map((patient) => {
                    const isSelected = selectedPatientId === patient.id;
                    return (
                      <li
                        key={patient.id}
                        className={`rounded-2xl border p-4 transition-all duration-300 ${
                          isSelected
                            ? "border-backgroundColor bg-mint/40 shadow-glow"
                            : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-backgroundColor/40 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex flex-col gap-3">
                          <button
                            type="button"
                            onClick={() => handleSelectPatient(patient.id)}
                            aria-pressed={isSelected}
                            className="flex items-center gap-3 text-left"
                          >
                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                                isSelected
                                  ? "bg-backgroundColor text-white"
                                  : "bg-mint text-backgroundColor"
                              }`}
                            >
                              {patient.name.trim().charAt(0).toUpperCase() || "?"}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-ink">
                                {patient.name}
                              </span>
                              <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                <FiClock aria-hidden="true" />
                                Added {new Date(patient.createdAt).toLocaleDateString()}
                              </span>
                            </span>
                          </button>

                          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                            <Link
                              to={`/Services?patient=${encodeURIComponent(patient.id)}`}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-backgroundColor transition hover:bg-mint/60"
                            >
                              <FiPlus aria-hidden="true" />
                              New analysis
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeletePatient(patient)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                              <FiTrash2 aria-hidden="true" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <section className="panel h-fit p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-lg text-backgroundColor">
                  <FiActivity aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-backgroundColor">
                    Patient history
                  </p>
                  <h2 className="text-xl font-semibold text-ink">
                    {selectedPatient ? selectedPatient.name : "Select a patient"}
                  </h2>
                </div>
              </div>
              {selectedPatient && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {analyses.length} {analyses.length === 1 ? "result" : "results"}
                </span>
              )}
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

            {!selectedPatient ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mint text-3xl text-backgroundColor">
                  <FiImage aria-hidden="true" />
                </span>
                <p className="mt-4 font-medium text-ink">No patient selected</p>
                <p className="mt-1 max-w-xs text-sm text-slate-500">
                  Choose a patient from the list to view their saved analyses.
                </p>
              </div>
            ) : historyLoading ? (
              <div className="grid gap-6 md:grid-cols-2" role="status" aria-label="Loading saved analyses">
                {[0, 1].map((item) => (
                  <div key={item} className="animate-pulse overflow-hidden rounded-3xl border border-slate-200 bg-white">
                    <div className="h-52 bg-slate-200" />
                    <div className="space-y-3 p-5">
                      <div className="h-4 w-1/2 rounded bg-slate-200" />
                      <div className="h-12 w-full rounded-xl bg-slate-100" />
                      <div className="h-9 w-full rounded-xl bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : analyses.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mint text-3xl text-backgroundColor">
                  <FiClock aria-hidden="true" />
                </span>
                <p className="mt-4 font-medium text-ink">No analyses yet</p>
                <p className="mt-1 max-w-xs text-sm text-slate-500">
                  No analyses saved for this patient yet. Start one from the button above.
                </p>
              </div>
            ) : filteredAnalyses.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                No results match this filter.
              </p>
            ) : (
              <ul className="grid gap-6 xl:grid-cols-2">
                {filteredAnalyses.map((analysis) => (
                  <li key={analysis.id}>
                    <ResultCard analysis={analysis} imageUrl={imageUrls.get(analysis.id)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};

export default ControlPatients;
