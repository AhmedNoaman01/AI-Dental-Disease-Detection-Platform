import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiChevronDown,
  FiCpu,
  FiShield,
  FiZap,
} from "react-icons/fi";
import heroBackground from "../assets/img/hometwo.png";
import toothLogo from "../assets/images/tooth-svgrepo-com.svg";
import diseaseLogo from "../assets/images/mouth-emoji-smiley-svgrepo-com.svg";
import { getCurrentAccountKey } from "../utils/localAccountStore";

const quickStats = [
  { icon: FiCpu, label: "AI analysis", value: "2 services" },
  { icon: FiZap, label: "Fast results", value: "Seconds" },
  { icon: FiShield, label: "Private records", value: "In-browser" },
];

const workflow = [
  {
    step: "01",
    logo: toothLogo,
    title: "Tooth Segmentation",
    description: "Highlight teeth and count them automatically.",
  },
  {
    step: "02",
    logo: diseaseLogo,
    title: "Disease Detection",
    description: "Review a clear report of detected conditions.",
  },
  {
    step: "03",
    logo: toothLogo,
    title: "Saved History",
    description: "Every result stays linked to its patient.",
  },
];

const Home = () => {
  const handleSeeServices = (event) => {
    if (getCurrentAccountKey()) return;
    event.preventDefault();
    window.dispatchEvent(new Event("openLogin"));
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden bg-cover bg-center pb-16 pt-28 supports-[height:100svh]:min-h-[100svh] sm:pt-32"
      style={{ backgroundImage: `url(${heroBackground})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink/90 to-[#0e4a41]/80" />
      <div className="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-full bg-backgroundColor/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 bottom-10 h-72 w-72 rounded-full bg-hoverColor/10 blur-3xl" />

      <div className="section-container relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <div className="space-y-6 sm:space-y-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-teal-100 backdrop-blur-sm sm:text-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8fe3d2] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#8fe3d2]" />
              </span>
              AI-powered dental diagnostics
            </span>

            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Empowering{" "}
              <span className="bg-gradient-to-r from-[#8fe3d2] via-backgroundColor to-hoverColor bg-clip-text text-transparent">
                healthier smiles
              </span>{" "}
              with advanced dental segmentation and detection.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Upload a dental X-ray, detect teeth and potential diseases, and
              keep every patient&apos;s history organized — fast, precise, and
              secure.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/Services"
                onClick={handleSeeServices}
                className="btn-accent group px-7 py-3.5"
              >
                See Services
                <FiArrowRight
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <a href="/#howitwork" className="btn-outline-light px-7 py-3.5">
                How It Works
              </a>
            </div>

            <dl className="grid max-w-lg grid-cols-3 gap-3 pt-2">
              {quickStats.map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur-sm transition duration-300 hover:border-white/25 hover:bg-white/10 sm:px-4"
                >
                  <Icon className="text-[#8fe3d2]" aria-hidden="true" />
                  <dt className="mt-2 text-[11px] uppercase tracking-wider text-slate-400 sm:text-xs">
                    {label}
                  </dt>
                  <dd className="text-sm font-semibold text-white sm:text-base">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="animate-floaty rounded-3xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-200">
                    Workflow
                  </p>
                  <p className="text-lg font-semibold text-white">
                    From X-ray to report
                  </p>
                </div>
                <span className="rounded-full bg-[#8fe3d2]/20 px-3 py-1 text-xs font-semibold text-[#b7f0e5] ring-1 ring-[#8fe3d2]/30">
                  Live
                </span>
              </div>

              <div className="space-y-3">
                {workflow.map(({ step, logo, title, description }) => (
                  <div
                    key={title}
                    className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition duration-300 hover:border-white/25 hover:bg-white/10"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 p-2 ring-1 ring-white/20">
                      <img src={logo} alt="" className="h-full w-full object-contain" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-white">{title}</p>
                      <p className="text-xs leading-relaxed text-slate-300">
                        {description}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#8fe3d2]/80">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <a
        href="/#about"
        aria-label="Scroll to about section"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 text-white/70 transition hover:text-white md:block"
      >
        <FiChevronDown size={28} className="animate-bounce" aria-hidden="true" />
      </a>
    </section>
  );
};

export default Home;
