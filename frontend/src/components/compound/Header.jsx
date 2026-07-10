import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

function Header() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" },
    { to: "/woods", label: "Woods" },
    { to: "/contact", label: "Contact" },
    ...(user ? [{ to: "/cms", label: "CMS" }] : []),
  ];

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="header">
      <div className="logo-mark">
        <div className="logo">
          <h2>My<span>woods</span></h2>
        </div>
      </div>

      <nav>
        <ul className={`nav-links ${open ? "open" : ""}`}>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="header-actions">
        {user ? (
          <div className="header-user">
            <span className="header-user-name">👋 {user.name.split(" ")[0]}</span>
            <button id="logout-btn" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <NavLink to="/login" id="login-btn" className="btn">
            Sign In
          </NavLink>
        )}

        <button
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}

export default Header;
