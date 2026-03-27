import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = ({ theme, onToggleTheme }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          GymMS
        </Link>
        <div className="nav-right">
          <button className="btn btn-outline" onClick={onToggleTheme}>
            {theme === "light" ? "Dark" : "Light"} Mode
          </button>
          {isAuthenticated ? (
            <>
              <span className="chip">{user?.name}</span>
              <span className="chip role">{user?.role}</span>
              <button className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-outline" to="/login">
                Login
              </Link>
              <Link className="btn" to="/signup">
                Signup
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
