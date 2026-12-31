import { FiMove } from "react-icons/fi";
import BeforeAfterSlider from "./BeforeAfterSlider";
import Reveal from "./Reveal";
import firstimg from "../assets/img/childbefore.jpg";
import secondimg from "../assets/img/childafter.jpg";
import thirdimg from "../assets/img/c_before.png";
import fourthimg from "../assets/img/c_after.png";
import fifthimg from "../assets/img/diseasebefore.jpg";
import sixthimg from "../assets/img/diseaseafter.jpg";
import backgroundImage from "../assets/img/xraybackground.jpg";

const sliders = [
  {
    beforeImage: firstimg,
    afterImage: secondimg,
    label: "Child X-ray comparison",
    caption: "Children analysis",
  },
  {
    beforeImage: thirdimg,
    afterImage: fourthimg,
    label: "Tooth segmentation comparison",
    caption: "Tooth segmentation",
  },
  {
    beforeImage: fifthimg,
    afterImage: sixthimg,
    label: "Disease detection comparison",
    caption: "Disease detection",
  },
];

const BeforeAndAfterSection = () => {
  return (
    <section
      id="howitwork"
      className="relative overflow-hidden bg-cover bg-center py-20 lg:py-28"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink/95 to-[#0d3f37]/90" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-backgroundColor/20 blur-3xl" />

      <div className="section-container relative z-10">
        <Reveal className="mx-auto max-w-3xl space-y-4 text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
            <span className="h-px w-6 bg-teal-300" />
            How It Works
            <span className="h-px w-6 bg-teal-300" />
          </p>
          <h2 className="text-3xl font-semibold text-white sm:text-4xl">
            Before &amp; After results
          </h2>
          <p className="mx-auto max-w-2xl leading-relaxed text-slate-300">
            Welcome to our website! We specialize in using advanced
            segmentation and detection models for dental enumeration and
            diagnosis. Drag the slider on each image to compare the original
            X-ray with the analysis result.
          </p>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-200">
            <FiMove aria-hidden="true" />
            Drag or use arrow keys to compare
          </span>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sliders.map((slider, index) => (
            <Reveal key={slider.label} delay={index * 100}>
              <figure className="group rounded-3xl border border-white/10 bg-white/5 p-3 shadow-2xl backdrop-blur-sm transition duration-300 hover:border-white/25 hover:bg-white/10">
                <BeforeAfterSlider
                  beforeImage={slider.beforeImage}
                  afterImage={slider.afterImage}
                  label={slider.label}
                />
                <figcaption className="flex items-center justify-between px-2 pb-1 pt-3 text-sm text-slate-200">
                  <span className="font-medium">{slider.caption}</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-slate-300">
                    Before / After
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BeforeAndAfterSection;
