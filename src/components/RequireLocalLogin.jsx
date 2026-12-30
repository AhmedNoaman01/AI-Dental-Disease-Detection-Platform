/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentAccountKey } from "../utils/localAccountStore";

const RequireLocalLogin = ({ children }) => {
  const [accountKey, setAccountKey] = useState(getCurrentAccountKey);

  useEffect(() => {
    const updateAccountKey = () => setAccountKey(getCurrentAccountKey());
    window.addEventListener("loginStateChange", updateAccountKey);
    window.addEventListener("storage", updateAccountKey);
    return () => {
      window.removeEventListener("loginStateChange", updateAccountKey);
      window.removeEventListener("storage", updateAccountKey);
    };
  }, []);

  return accountKey ? children : <Navigate to="/" replace />;
};

export default RequireLocalLogin;
