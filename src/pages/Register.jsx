import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../layouts/Button";
import { registerLocalAccount } from "../utils/localAccountStore";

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
    <div className="flex items-center h-full justify-center">
      <div className="popup-form mt-12 text-black">
        <form className="w-80 md:w-96 space-y-5 bg-white p-5 rounded-xl" onSubmit={handleSubmit}>
          <div className="w-20"></div>
          <div className="w-20"></div>
          <h1 className="text-4xl font-semibold text-center text-backgroundColor">Register</h1>
            <input
              className="py-3 px-2 bg-[#d5f2ec] rounded-lg w-full"
              type="text"
              name="userFirstName"
              id="userFirstName"
              placeholder="Full Name"
              value={formData.userFirstName}
              onChange={handleChange}
            />
          <div className="flex flex-col">
            
                        <input
              className="py-3 px-2 bg-[#d5f2ec] rounded-lg w-full"
              type="text"
              name="userName"
              id="userName"
              placeholder="Username"
              value={formData.userName}
              onChange={handleChange}
            />
            

          </div>
            <input
              className="py-3 px-2 bg-[#d5f2ec] rounded-lg w-full"
              type="email"
              name="userEmail"
              id="userEmail"
              placeholder="Email"
              value={formData.userEmail}
              onChange={handleChange}
            />
          <div className="flex flex-col">
            <input
              className="py-3 px-2 bg-[#d5f2ec] rounded-lg"
              type="password"
              name="password"
              id="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>
          <div className="flex flex-col">
            <input
              className="py-3 px-2 bg-[#d5f2ec] rounded-lg"
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>
          <div className="flex gap-5">
            <Button title="Register" type="submit" />
            <button
              type="button"
              className="bg-backgroundColor text-white px-10 rounded-md active:bg-red-500"
              onClick={() => navigate("/")}
            >
              Close
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
