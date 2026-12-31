/* eslint-disable react/prop-types */
import { FiArrowUpRight } from "react-icons/fi";

const ServiceCard = ({ icon, title, description }) => {
  return (
    <div className="group flex h-full w-full cursor-pointer flex-col items-center gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-sm transition duration-300 ease-in-out hover:-translate-y-2 hover:border-backgroundColor/30 hover:shadow-glow sm:p-8">
      <div className="relative">
        <span className="absolute inset-0 rounded-2xl bg-mint blur-md transition duration-300 group-hover:blur-lg" />
        <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-mint transition-colors duration-300 ease-in-out group-hover:bg-[#ade9dc]">
          {icon}
        </span>
      </div>
      <h3 className="text-xl font-semibold text-ink">{title}</h3>
      <p className="leading-relaxed text-slate-600">{description}</p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-backgroundColor opacity-80 transition duration-300 group-hover:gap-2.5 group-hover:opacity-100">
        Learn more
        <FiArrowUpRight aria-hidden="true" />
      </span>
    </div>
  );
};

export default ServiceCard;
