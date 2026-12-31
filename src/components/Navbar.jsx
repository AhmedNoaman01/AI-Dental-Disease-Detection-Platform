import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AiOutlineClose, AiOutlineMenu } from "react-icons/ai";
import { FiLogIn, FiLogOut, FiGrid, FiPlusCircle } from "react-icons/fi";
import Login from "../models/login";
import { clearLoginState } from "../utils/localAccountStore";
import logoImage from "/src/assets/img/145.jpeg";

const Navbar = () => {
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const syncLoginState = () => {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true";
      const storedUsername = localStorage.getItem("username");

      setIsLoggedIn(loggedIn);
      setUsername(storedUsername);
    };

    syncLoginState();
    window.addEventListener("loginStateChange", syncLoginState);
    window.addEventListener("storage", syncLoginState);

    return () => {
      window.removeEventListener("loginStateChange", syncLoginState);
      window.removeEventListener("storage", syncLoginState);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min((window.scrollY / scrollable) * 100, 100) : 0);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleOpenLogin = () => {
      setShowForm(true);
      setMenu(false);
    };

    window.addEventListener("openLogin", handleOpenLogin);
    return () => window.removeEventListener("openLogin", handleOpenLogin);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);

  useEffect(() => {
    setMenu(false);
  }, [location.pathname, location.hash]);

  const handleChange = () => {
    setMenu(!menu);
  };

  const closeMenu = () => {
    setMenu(false);
  };

  const openForm = () => {
    setShowForm(true);
    setMenu(false);
  };

  const closeForm = () => {
    setShowForm(false);
  };

  const handleLogout = () => {
    clearLoginState();
    setIsLoggedIn(false);
    setUsername("");
    setMenu(false);
    window.dispatchEvent(new Event("loginStateChange"));
  };

  const isActive = (path) => location.pathname === path;

  const desktopLink = (path) =>
    `relative rounded-lg px-1 py-2 font-medium transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-backgroundColor after:transition-transform after:duration-300 hover:text-backgroundColor ${
      isActive(path)
        ? "text-backgroundColor after:scale-x-100"
        : "text-slate-700 after:scale-x-0 hover:after:scale-x-100"
    }`;

  const mobileLink =
    "flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-slate-800 transition hover:bg-mint/60 hover:text-backgroundColor";

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        className={`border-b transition-all duration-300 ${
          scrolled
            ? "border-slate-200/70 bg-white/90 shadow-soft backdrop-blur-xl"
            : "border-white/40 bg-white/75 backdrop-blur-lg"
        }`}
      >
        <div className="section-container flex h-16 items-center justify-between gap-4 md:h-20">
          <Link
            to="/"
            onClick={closeMenu}
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="AI:Dental home"
          >
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl ring-2 ring-backgroundColor/30 transition-transform duration-300 group-hover:scale-105">
              <img
                src={logoImage}
                alt="AI:Dental logo"
                className="h-full w-full object-cover"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-lg font-bold tracking-tight text-ink">
                AI:Dental
              </span>
              <span className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.22em] text-slate-500 sm:block">
                Smart imaging
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm lg:flex xl:gap-10 xl:text-base">
            <Link to="/" className={desktopLink("/")}>
              Home
            </Link>
            <a
              href="/#about"
              className="relative px-1 py-2 font-medium text-slate-700 transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-backgroundColor after:transition-transform after:duration-300 hover:text-backgroundColor hover:after:scale-x-100"
            >
              About Us
            </a>
            {isLoggedIn ? (
              <>
                <Link to="/control-patients" className={desktopLink("/control-patients")}>
                  Patients
                </Link>
                <Link to="/Services" className={desktopLink("/Services")}>
                  New Analysis
                </Link>
              </>
            ) : (
              <a
                href="/#howitwork"
                className="relative px-1 py-2 font-medium text-slate-700 transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-backgroundColor after:transition-transform after:duration-300 hover:text-backgroundColor hover:after:scale-x-100"
              >
                How It Works
              </a>
            )}
          </nav>

          <div className="hidden shrink-0 items-center lg:flex">
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-2 rounded-full bg-mint/70 px-3 py-1.5 text-sm font-medium text-ink2">
                  <span className="h-2 w-2 animate-pulse-soft rounded-full bg-backgroundColor" />
                  <span className="max-w-[9rem] truncate capitalize">{username}</span>
                </span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-500 hover:text-white"
                  onClick={handleLogout}
                >
                  <FiLogOut aria-hidden="true" />
                  Logout
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-primary px-5 py-2.5"
                onClick={openForm}
              >
                <FiLogIn aria-hidden="true" />
                Login
              </button>
            )}
          </div>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-700 transition hover:border-backgroundColor hover:text-backgroundColor lg:hidden"
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            aria-controls="mobile-navigation"
            onClick={handleChange}
          >
            {menu ? (
              <AiOutlineClose aria-hidden="true" size={24} />
            ) : (
              <AiOutlineMenu aria-hidden="true" size={24} />
            )}
          </button>
        </div>

        <div className="h-0.5 w-full bg-transparent">
          <div
            className="h-full bg-gradient-to-r from-backgroundColor via-[#7fe0cd] to-hoverColor transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {menu && (
        <>
          <div
            className="fixed inset-0 top-16 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
            onClick={closeMenu}
          />
          <div
            id="mobile-navigation"
            className="relative z-40 max-h-[calc(100dvh-4rem)] animate-fade-up overflow-y-auto border-b border-slate-200 bg-white pb-6 pt-4 shadow-soft lg:hidden"
          >
            <nav className="section-container flex flex-col gap-1">
              <Link to="/" className={mobileLink} onClick={closeMenu}>
                Home
              </Link>
              <a href="/#about" className={mobileLink} onClick={closeMenu}>
                About Us
              </a>
              {isLoggedIn ? (
                <>
                  <Link to="/control-patients" className={mobileLink} onClick={closeMenu}>
                    <span className="inline-flex items-center gap-2">
                      <FiGrid className="text-backgroundColor" aria-hidden="true" />
                      Patients
                    </span>
                  </Link>
                  <Link to="/Services" className={mobileLink} onClick={closeMenu}>
                    <span className="inline-flex items-center gap-2">
                      <FiPlusCircle className="text-backgroundColor" aria-hidden="true" />
                      New Analysis
                    </span>
                  </Link>
                </>
              ) : (
                <a href="/#howitwork" className={mobileLink} onClick={closeMenu}>
                  How It Works
                </a>
              )}

              <div className="mt-4 border-t border-slate-100 pt-4">
                {isLoggedIn ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                    <span className="flex items-center gap-2 rounded-full bg-mint/70 px-3 py-1.5 text-sm font-medium capitalize text-ink2">
                      <span className="h-2 w-2 rounded-full bg-backgroundColor" />
                      Welcome, {username}
                    </span>
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
                      onClick={handleLogout}
                    >
                      <FiLogOut aria-hidden="true" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-accent w-full"
                    onClick={openForm}
                  >
                    <FiLogIn aria-hidden="true" />
                    Login
                  </button>
                )}
              </div>
            </nav>
          </div>
        </>
      )}

      {showForm && <Login closeForm={closeForm} />}
    </header>
  );
};

export default Navbar;
