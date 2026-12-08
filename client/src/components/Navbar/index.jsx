import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearStoredToken, getStoredToken } from "../../utils/api";
import "./index.css";

const Navbar = () => {
  const navigate = useNavigate();
  useLocation();
  const [, setSyncTick] = useState(0);
  const token = getStoredToken();

  useEffect(() => {
    const syncAuth = () => setSyncTick((tick) => tick + 1);
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  const handleLogout = () => {
    clearStoredToken();
    setSyncTick((tick) => tick + 1);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">ATS Analyzer</Link>
      </div>
      <div className="navbar-links">
        <Link to="/">Home</Link>
        {token ? (
          <>
            <Link to="/resumes">Your Resumes</Link>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="register-btn">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
