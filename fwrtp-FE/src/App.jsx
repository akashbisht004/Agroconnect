import { Route, BrowserRouter, Routes } from "react-router-dom";

import SignupPage from "./pages/auth/SignupPage";
import LoginPage from "./pages/auth/LoginPage";
import LandingPage from "./pages/landingPage";
import AdminPage from "./pages/AdminPage";
import FarmerPage from "./pages/FarmerPage";
import RetailerPage from "./pages/RetailerPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/signup" element={<SignupPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/farmer" element={<FarmerPage />} />
        <Route path="/retailer" element={<RetailerPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
