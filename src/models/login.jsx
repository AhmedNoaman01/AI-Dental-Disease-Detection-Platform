import { useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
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
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
      <div className="popup-form absolute mt-12 text-black">
        <form className="w-80 md:w-96 space-y-5 bg-white p-5 rounded-xl" onSubmit={handleSubmit}>
          <h1 className="text-4xl font-semibold text-center text-backgroundColor">Login</h1>
          <div className="flex flex-col">
            <input
              className="py-3 px-2 bg-[#d5f2ec] rounded-lg"
              type="text"
              name="username"
              id="Name"
              placeholder="User Name"
              value={formData.username}
              onChange={handleChange}
            />
          </div>
          <div className="flex flex-col">
            <input
              className="py-3 px-2 bg-[#d5f2ec] rounded-lg"
              type="password"
              name="password"
              id="userNumber"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>
          <div className="flex gap-5">
            <Button title="Login" type="submit" />
            <button
              type="button"
              className="bg-backgroundColor text-white px-5 rounded-md active:bg-red-500"
              onClick={closeForm}
            >
              Close
            </button>
          </div>
          <div>
            <Link
              onClick={closeForm}
              to="/register"
              className="hover:text-backgroundColor transition-all cursor-pointer duration-300 ease-in-out"
            >
              Dont have an account? Create a new one
            </Link>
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
