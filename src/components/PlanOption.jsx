/* eslint-disable react/prop-types */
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
    className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:cursor-not-allowed disabled:opacity-50 ${
      selected
        ? "border-teal-600 bg-teal-50"
        : "border-slate-200 hover:border-teal-400 hover:bg-slate-50"
    }`}
  >
    <img src={logo} alt="" className="h-10 w-10 shrink-0 object-contain" />
    <span>
      <span className="block font-semibold text-slate-900">{title}</span>
      <span className="mt-1 block text-sm leading-5 text-slate-600">{description}</span>
    </span>
  </button>
);

export default PlanOption;
