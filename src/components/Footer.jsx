import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";

const Footer = () => {
  return (
    <footer className="relative overflow-hidden rounded-t-3xl bg-gradient-to-br from-ink via-ink2 to-[#12564b] text-white">
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-backgroundColor/20 blur-3xl" />

      <div className="section-container relative grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:py-16">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-backgroundColor to-[#2a8f7e] text-sm font-bold text-white">
              AI
            </span>
            <h2 className="text-xl font-semibold">AI:Dental</h2>
          </div>
          <p className="text-sm leading-relaxed text-white/75">
            Our team leverages cutting-edge AI technology to revolutionize teeth
            examinations. By enhancing teeth segmentation and disease detection,
            we ensure faster, more accurate diagnoses, ultimately improving
            patient care
          </p>
        </div>

        <div>
          <h3 className="pb-4 text-sm font-semibold uppercase tracking-[0.18em] text-teal-300">
            About Us
          </h3>
          <nav className="flex flex-col gap-2.5 text-white/80">
            <a
              href="/#about"
              className="w-fit transition-colors hover:text-hoverColor"
            >
              About
            </a>
            <a
              href="/#services"
              className="w-fit transition-colors hover:text-hoverColor"
            >
              Services
            </a>
          </nav>
        </div>

        <div>
          <h3 className="pb-4 text-sm font-semibold uppercase tracking-[0.18em] text-teal-300">
            Services
          </h3>
          <nav className="flex flex-col gap-2.5 text-white/80">
            <a
              href="/#services"
              className="w-fit transition-colors hover:text-hoverColor"
            >
              Children
            </a>
            <a
              href="/#services"
              className="w-fit transition-colors hover:text-hoverColor"
            >
              Adults
            </a>
          </nav>
        </div>

        <div>
          <h3 className="pb-4 text-sm font-semibold uppercase tracking-[0.18em] text-teal-300">
            Contact Us
          </h3>
          <address className="flex flex-col gap-3 text-sm not-italic text-white/80">
            <p className="flex items-start gap-2.5">
              <FiMapPin className="mt-0.5 shrink-0 text-teal-300" aria-hidden="true" />
              15 teba Street, campchesar, Alexandria, Egypt
            </p>
            <a
              href="mailto:projectdentex@gmail.com"
              className="flex items-center gap-2.5 break-all transition-colors hover:text-hoverColor"
            >
              <FiMail className="shrink-0 text-teal-300" aria-hidden="true" />
              projectdentex@gmail.com
            </a>
            <a
              href="tel:+201271036197"
              className="flex items-center gap-2.5 transition-colors hover:text-hoverColor"
            >
              <FiPhone className="shrink-0 text-teal-300" aria-hidden="true" />
              +201271036197
            </a>
          </address>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <p className="section-container py-4 text-center text-sm text-white/70">
          @copyright developed by
          <span className="text-hoverColor"> Eng.Noaman</span> | All rights
          reserved
        </p>
      </div>
    </footer>
  );
};

export default Footer;
