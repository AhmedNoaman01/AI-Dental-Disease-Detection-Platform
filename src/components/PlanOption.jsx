/* eslint-disable react/prop-types */
import { FiCheck } from "react-icons/fi";

const PlanOption = ({
  id,
  logo,
  title,
  description,
  selected,
  onPlanSelect,
  disabled,
}) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled}
    onClick={() => onPlanSelect(id)}
    className={`group relative flex w-full items-start gap-4 overflow-hidden rounded-2xl border-2 p-4 text-left transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-backgroundColor disabled:cursor-not-allowed disabled:opacity-50 sm:p-5 ${
      selected
        ? "border-backgroundColor bg-mint/40 shadow-glow"
        : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-backgroundColor/50 hover:bg-slate-50 hover:shadow-sm"
    }`}
  >
    <span
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl p-2 transition-colors duration-300 ${
        selected ? "bg-white ring-1 ring-backgroundColor/30" : "bg-mint/70 group-hover:bg-mint"
      }`}
    >
      <img src={logo} alt="" className="h-full w-full object-contain" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-semibold text-ink">{title}</span>
      <span className="mt-1 block text-sm leading-5 text-slate-600">{description}</span>
    </span>
    <span
      aria-hidden="true"
      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
        selected
          ? "border-backgroundColor bg-backgroundColor text-white"
          : "border-slate-300 bg-white text-transparent group-hover:border-backgroundColor/60"
      }`}
    >
      <FiCheck size={13} />
    </span>
  </button>
);

export default PlanOption;
