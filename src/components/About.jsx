import { FiActivity, FiLayers, FiShield, FiCpu } from "react-icons/fi";
import img from "../assets/img/mac_new_irys_home.jpg";
import Reveal from "./Reveal";

const highlights = [
  {
    icon: FiLayers,
    title: "Accurate segmentation",
    text: "Identify and count teeth from a single X-ray image.",
  },
  {
    icon: FiActivity,
    title: "Clear detection reports",
    text: "Spot potential dental issues with easy-to-read results.",
  },
  {
    icon: FiShield,
    title: "Private by design",
    text: "Patient names and history stay in your browser.",
  },
];

const About = () => {
  return (
    <section id="about" className="relative overflow-hidden bg-white py-20 lg:py-28">
      <div className="pointer-events-none absolute -left-32 top-24 h-72 w-72 rounded-full bg-mint/70 blur-3xl" />

      <div className="section-container relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative overflow-hidden rounded-3xl shadow-soft">
            <img
              className="h-64 w-full object-cover sm:h-80 lg:h-[460px]"
              src={img}
              alt="Dental imaging technology"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />
          </div>

          <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white/95 px-4 py-3 shadow-glow backdrop-blur-sm sm:left-6 sm:px-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-backgroundColor to-[#2a8f7e] text-lg text-white">
              <FiCpu aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">AI-powered</p>
              <p className="text-xs text-slate-500">Segmentation &amp; detection</p>
            </div>
          </div>
        </Reveal>

        <div className="order-1 space-y-6 lg:order-2">
          <Reveal>
            <p className="eyebrow">
              <span className="h-px w-6 bg-backgroundColor" />
              About Us
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              Smarter dental imaging for{" "}
              <span className="text-backgroundColor">better care</span>
            </h2>
            <p className="mt-4 text-justify leading-relaxed text-slate-600 sm:text-left">
              Welcome to our website! We specialize in using advanced
              segmentation and detection models for dental enumeration and
              diagnosis. Our cutting-edge technology allows us to accurately
              identify and analyze dental conditions, providing precise and
              efficient solutions for dental care. With a focus on innovation
              and excellence, we aim to revolutionize the field of dentistry,
              ensuring optimal oral health for all.
            </p>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {highlights.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={index * 100}>
                <div className="group h-full rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-backgroundColor/40 hover:shadow-soft">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-lg text-backgroundColor transition-colors duration-300 group-hover:bg-backgroundColor group-hover:text-white">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
