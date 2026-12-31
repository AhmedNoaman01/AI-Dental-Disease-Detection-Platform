import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiCheckCircle, FiUserPlus } from "react-icons/fi";
import Button from "../layouts/Button";
import { registerLocalAccount } from "../utils/localAccountStore";

const benefits = [
  "Save patient records securely in your browser",
  "Run tooth segmentation & disease detection",
  "Keep a full history of every analysis",
];

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    userFirstName: "",
    userName: "",
    userEmail: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      await registerLocalAccount({
        name: formData.userFirstName,
        username: formData.userName,
        email: formData.userEmail,
        password: formData.password,
      });
      navigate("/");
    } catch (error) {
      console.error("Registration failed:", error);
      alert(error instanceof Error ? error.message : "Registration failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 pb-16 pt-24 sm:px-6 md:pt-28">
      <div className="popup-form w-full max-w-4xl text-black">
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-soft lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-ink via-ink2 to-backgroundColor p-10 text-white lg:flex">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-backgroundColor/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-hoverColor/20 blur-3xl" />

            <div className="relative">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl ring-1 ring-white/25">
                <FiUserPlus aria-hidden="true" />
              </span>
              <h2 className="mt-6 text-3xl font-semibold leading-tight">
                Create your local dental workspace
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Everything stays in this browser — fast, private, and ready to
                use in seconds.
              </p>
            </div>

            <ul className="relative mt-8 space-y-3">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-sm text-white/90">
                  <FiCheckCircle className="mt-0.5 shrink-0 text-[#8fe3d2]" aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <form
            className="w-full space-y-4 p-6 sm:p-9"
            onSubmit={handleSubmit}
          >
            <div className="space-y-1 text-center lg:text-left">
              <h1 className="text-3xl font-semibold text-backgroundColor">
                Register
              </h1>
              <p className="text-sm text-slate-500">
                Fill in your details to create a local account.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                className="field-input"
                type="text"
                name="userFirstName"
                id="userFirstName"
                placeholder="Full Name"
                autoComplete="name"
                value={formData.userFirstName}
                onChange={handleChange}
              />
              <input
                className="field-input"
                type="text"
                name="userName"
                id="userName"
                placeholder="Username"
                autoComplete="username"
                value={formData.userName}
                onChange={handleChange}
              />
            </div>

            <input
              className="field-input"
              type="email"
              name="userEmail"
              id="userEmail"
              placeholder="Email"
              autoComplete="email"
              value={formData.userEmail}
              onChange={handleChange}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                className="field-input"
                type="password"
                name="password"
                id="password"
                placeholder="Password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
              />
              <input
                className="field-input"
                type="password"
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Confirm Password"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Button title="Register" type="submit" className="w-full sm:flex-1" />
              <button
                type="button"
                className="w-full rounded-xl bg-slate-100 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-200 active:bg-red-500 active:text-white sm:flex-1"
                onClick={() => navigate("/")}
              >
                Close
              </button>
            </div>

            <p className="pt-1 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/"
                className="font-medium text-backgroundColor hover:text-ink"
              >
                Login from the home page
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
