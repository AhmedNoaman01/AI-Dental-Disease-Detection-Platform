/* eslint-disable react/prop-types */
import { FiActivity, FiLock, FiUploadCloud } from "react-icons/fi";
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
  isDisabled,
}) => {
  const readyCount = [selectedService, selectedFile].filter(Boolean).length;

  return (
    <div className="space-y-6">
      <section className="panel p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-lg text-backgroundColor">
              <FiActivity aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-backgroundColor">
                Step 2
              </p>
              <h2 className="text-xl font-semibold text-ink">Choose a service</h2>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {readyCount}/2 selected
          </span>
        </div>
        <p className="mb-5 text-sm text-slate-600">
          The selected image will be sent to the public dental Space for processing.
        </p>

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
      </section>

      <section className="panel p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-lg text-backgroundColor">
            <FiUploadCloud aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-backgroundColor">
              Step 3
            </p>
            <h2 className="text-xl font-semibold text-ink">Upload one X-ray</h2>
          </div>
        </div>

        <UploadArea
          onFileUpload={onFileUpload}
          onFileError={onFileError}
          selectedFile={selectedFile}
          isSubmitting={isDisabled}
        />

        <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          <FiLock className="mt-1 shrink-0 text-backgroundColor" aria-hidden="true" />
          Only the image is sent to Hugging Face. Patient names, account details, and patient IDs stay in this browser.
        </p>
      </section>
    </div>
  );
};

export default Plan;
