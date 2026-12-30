import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AiOutlineClose, AiOutlineMenu } from "react-icons/ai";
import Login from "../models/login";
import { clearLoginState } from "../utils/localAccountStore";
import logoImage from "/src/assets/img/145.jpeg";

const Navbar = () => {
  const [menu, setMenu] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn") === "true";
    const storedUsername = localStorage.getItem("username");

    setIsLoggedIn(loggedIn);
    setUsername(storedUsername);

    const handleLoginStateChange = () => {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true";
      const storedUsername = localStorage.getItem("username");

      setIsLoggedIn(loggedIn);
      setUsername(storedUsername);
    };

    window.addEventListener("loginStateChange", handleLoginStateChange);

    return () => {
      window.removeEventListener("loginStateChange", handleLoginStateChange);
    };
  }, []);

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
    window.dispatchEvent(new Event("loginStateChange"));
  };


  return (
    <div>
      <div className="fixed w-full z-10 text-white">
        <div className="flex flex-row justify-between p-5 md:px-32 px-5 bg-backgroundColor shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px]">
          <div className="flex flex-row items-center cursor-pointer">
            <a href="/#">
              <div className="flex items-center">
                <img src={logoImage} alt="Logo" className="w-13 h-10 mr-2" />
              </div>
            </a>
          </div>

          <nav className="hidden lg:flex flex-row items-center text-lg font-medium gap-8">
            <a href="/#" className="hover:text-hoverColor transition-all cursor-pointer">
              Home
            </a>
            <a href="#about" className="hover:text-hoverColor transition-all cursor-pointer">
              About Us
            </a>
            {isLoggedIn ? (
              <>
                <Link to="/control-patients" className="hover:text-hoverColor transition-all cursor-pointer">
                  Patients
                </Link>
                <Link to="/Services" className="hover:text-hoverColor transition-all cursor-pointer">
                  New Analysis
                </Link>
              </>
            ) : (
            <a href="#howitwork" className="hover:text-hoverColor transition-all cursor-pointer">
              How It Works
            </a>
            )}
          </nav>

          <div className="hidden lg:flex items-center">
            {isLoggedIn ? (
              <div className="flex items-center">
                <span className="mr-4 capitalize">Welcome, {username}</span>
                <button
                  className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition duration-300 ease-in-out"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                className="bg-[#36AE9A] text-white px-4 py-2 rounded-md hover:bg-hoverColor transition duration-300 ease-in-out"
                onClick={openForm}
              >
                Login
              </button>
            )}
          </div>

          {showForm && <Login closeForm={closeForm} />}

          <button
            type="button"
            className="lg:hidden flex items-center"
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            aria-controls="mobile-navigation"
            onClick={handleChange}
          >
            {menu
              ? <AiOutlineClose aria-hidden="true" size={28} />
              : <AiOutlineMenu aria-hidden="true" size={28} />}
          </button>
        </div>
        <div
          id="mobile-navigation"
          className={`${menu ? "translate-x-0" : "-translate-x-full"
            } lg:hidden flex flex-col absolute bg-backgroundColor text-white left-0 top-16 font-semibold text-2xl text-center pt-8 pb-4 gap-8 w-full h-fit transition-transform duration-300`}
        >
          <Link to="/" className="hover:text-hoverColor transition-all cursor-pointer" onClick={closeMenu}>
            Home
          </Link>
          <Link to="about" className="hover:text-hoverColor transition-all cursor-pointer" onClick={closeMenu}>
            About Us
          </Link>
          {isLoggedIn && (
            <>
              <Link to="/control-patients" className="hover:text-hoverColor transition-all cursor-pointer" onClick={closeMenu}>
                Patients
              </Link>
              <Link to="/Services" className="hover:text-hoverColor transition-all cursor-pointer" onClick={closeMenu}>
                New Analysis
              </Link>
            </>
          )}
          <div className="lg:hidden flex items-center justify-center">
            {isLoggedIn ? (
              <div className="flex items-center justify-center">
                <span className="mr-4">Welcome, {username}</span>
                <button
                  className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition duration-300 ease-in-out"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                className="bg-brightColor text-white px-4 py-2 rounded-md hover:bg-hoverColor transition duration-300 ease-in-out"
                onClick={openForm}
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
