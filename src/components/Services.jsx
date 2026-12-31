import { Link } from "react-router-dom";
import { RiMicroscopeLine } from "react-icons/ri";
import { MdOutlineChildCare } from "react-icons/md";
import { FiArrowRight } from "react-icons/fi";
import ServiceCard from "../layouts/ServiceCard";
import Reveal from "./Reveal";
import { getCurrentAccountKey } from "../utils/localAccountStore";

const Services = () => {
  const icon1 = (
    <MdOutlineChildCare size={35} className=" text-backgroundColor" />
  );
  const icon2 = (
    <RiMicroscopeLine size={35} className=" text-backgroundColor" />
  );

  const handleStartAnalysis = (event) => {
    if (getCurrentAccountKey()) return;
    event.preventDefault();
    window.dispatchEvent(new Event("openLogin"));
  };

  return (
    <section id="services" className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <div className="pointer-events-none absolute right-0 top-10 h-64 w-64 rounded-full bg-mint/60 blur-3xl" />

      <div className="section-container relative">
        <Reveal className="mx-auto max-w-2xl space-y-3 text-center">
          <p className="eyebrow justify-center">
            <span className="h-px w-6 bg-backgroundColor" />
            What we offer
            <span className="h-px w-6 bg-backgroundColor" />
          </p>
          <h2 className="text-3xl font-semibold text-ink sm:text-4xl">
            Our Services
          </h2>
          <p className="text-slate-600">
            Choose the analysis that fits your patient&apos;s X-ray and get
            clear results in moments.
          </p>
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal delay={80}>
            <ServiceCard
              icon={icon1}
              title="Children"
              description="At Children's Services, we offer the ability to upload x-ray masks,
        which are then used for segmentation to detect teeth problems. This
        process helps in identifying and diagnosing dental issues accurately and
        efficiently"
            />
          </Reveal>
          <Reveal delay={160}>
            <ServiceCard
              icon={icon2}
              title="Adults"
              description="At Adult's Services, we use technology to analyze x-ray masks. We can
        identify specific teeth and detect potential diseases, providing
        thorough diagnoses."
            />
          </Reveal>
        </div>

        <Reveal delay={200} className="mx-auto mt-12 max-w-4xl">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-ink via-ink2 to-[#155e52] px-6 py-8 text-white shadow-soft sm:px-10 sm:py-10">
            <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-backgroundColor/30 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
                  Ready when you are
                </p>
                <h3 className="mt-2 text-2xl font-semibold">
                  Analyze your first dental X-ray
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Sign in, pick a patient, and get results in seconds.
                </p>
              </div>
              <Link
                to="/Services"
                onClick={handleStartAnalysis}
                className="btn-accent group shrink-0"
              >
                Start an analysis
                <FiArrowRight
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Services;
