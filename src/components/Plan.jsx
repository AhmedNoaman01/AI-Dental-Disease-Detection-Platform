/* eslint-disable react/prop-types */
import PlanOption from "./PlanOption";
import UploadArea from "./UploadArea";
import toothLogo from "../assets/images/tooth-svgrepo-com.svg";
import diseaseLogo from "../assets/images/mouth-emoji-smiley-svgrepo-com.svg";

const services = [
  {
    id: "segmentation",
    logo: toothLogo,
    title: "Tooth Segmentation",
    description: "Highlight teeth and return the detected tooth count.",
  },
  {
    id: "diseases",
    logo: diseaseLogo,
    title: "Disease Detection",
    description: "Process the X-ray and display the generated report.",
  },
];

const Plan = ({
  selectedService,
  onServiceChange,
  selectedFile,
  onFileUpload,
  onFileError,
  onSubmit,
  isSubmitting,
  isDisabled,
  submissionError,
}) => {
  const isSubmitDisabled = isSubmitting || isDisabled || !selectedService || !selectedFile;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
      <div className="mb-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-teal-700">
          Step 2 · Choose an analysis
        </p>
        <h2 className="text-xl font-semibold text-slate-900">Select one service</h2>
        <p className="mt-1 text-sm text-slate-600">
          The selected image will be sent to the public dental Space for processing.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {services.map((service) => (
          <PlanOption
            key={service.id}
            {...service}
            selected={selectedService === service.id}
            onPlanSelect={onServiceChange}
            disabled={isDisabled}
          />
        ))}
      </div>

      <div className="mt-7">
        <h3 className="mb-3 text-lg font-semibold text-slate-900">Upload one X-ray</h3>
        <UploadArea
          onFileUpload={onFileUpload}
          onFileError={onFileError}
          selectedFile={selectedFile}
          isSubmitting={isSubmitting || isDisabled}
        />
      </div>

      <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
        Only the image is sent to Hugging Face. Patient names, account details, and patient IDs stay in this browser.
      </p>

      {submissionError && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {submissionError}
        </p>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitDisabled}
          className="rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Analyzing…" : "Run analysis"}
        </button>
      </div>
    </section>
  );
};

export default Plan;
