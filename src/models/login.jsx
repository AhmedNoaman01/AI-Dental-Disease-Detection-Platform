import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiLock, FiX } from "react-icons/fi";
import Button from "../layouts/Button";
import {
  authenticateLocalAccount,
  saveLoginState,
} from "../utils/localAccountStore";

const Login = ({ closeForm }) => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeForm();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [closeForm]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const account = await authenticateLocalAccount(
        formData.username,
        formData.password,
      );
      if (!account) {
        alert("Invalid username or password");
        return;
      }

      saveLoginState(account.username);
      window.dispatchEvent(new Event("loginStateChange"));
      closeForm();
    } catch (error) {
      console.error("Login failed:", error);
      alert(error instanceof Error ? error.message : "Login failed");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Login"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeForm();
      }}
    >
      <div className="popup-form my-auto w-full max-w-md animate-fade-up text-black">
        <form
          className="relative w-full overflow-hidden rounded-3xl bg-white shadow-2xl"
          onSubmit={handleSubmit}
        >
          <div className="relative bg-gradient-to-br from-backgroundColor to-[#1f6f63] px-6 pb-10 pt-6 text-white sm:px-8">
            <button
              type="button"
              aria-label="Close login"
              onClick={closeForm}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
            >
              <FiX aria-hidden="true" />
            </button>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-xl ring-1 ring-white/30">
              <FiLock aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-3xl font-semibold">Login</h1>
            <p className="mt-1 text-sm text-white/80">
              Sign in to manage patients and analyze X-rays.
            </p>
          </div>

          <div className="space-y-4 px-6 py-7 sm:px-8">
            <div className="flex flex-col">
              <label htmlFor="Name" className="mb-1.5 text-sm font-medium text-slate-700">
                User Name
              </label>
              <input
                className="field-input"
                type="text"
                name="username"
                id="Name"
                placeholder="User Name"
                autoComplete="username"
                value={formData.username}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col">
              <label htmlFor="userNumber" className="mb-1.5 text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                className="field-input"
                type="password"
                name="password"
                id="userNumber"
                placeholder="Password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="flex gap-3 pt-1">
              <Button title="Login" type="submit" className="flex-1" />
              <button
                type="button"
                className="flex-1 rounded-xl bg-slate-100 px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 active:bg-red-500 active:text-white"
                onClick={closeForm}
              >
                Close
              </button>
            </div>

            <p className="pt-1 text-center text-sm text-slate-500">
              <Link
                onClick={closeForm}
                to="/register"
                className="font-medium text-backgroundColor transition-colors hover:text-ink"
              >
                Don&apos;t have an account? Create a new one
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

Login.propTypes = {
  closeForm: PropTypes.func.isRequired,
};

export default Login;
