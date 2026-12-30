import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import Register from "./pages/Register";
import Serviceform from "./pages/Serviceform";
import ControlPatients from "./pages/ControlPatients";
import RequireLocalLogin from "./components/RequireLocalLogin";

const App = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/control-patients"
          element={(
            <RequireLocalLogin>
              <ControlPatients />
            </RequireLocalLogin>
          )}
        />
        <Route path="register" element={<Register />} />
        <Route
          path="Services"
          element={(
            <RequireLocalLogin>
              <Serviceform />
            </RequireLocalLogin>
          )}
        />
      </Routes>
    </Layout>
    
    
  );
  
};

export default App;
