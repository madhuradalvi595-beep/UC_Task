import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext.jsx";
import { useEffect, useState } from "react";

const Navbar = () => {

    const { logout } = useAuth();
    const navigate = useNavigate();

    const [darkMode, setDarkMode] = useState(
        localStorage.getItem("hookshot-theme") === "dark"
    );

    useEffect(() => {
        document.body.className = darkMode ? "dark" : "";
        localStorage.setItem(
            "hookshot-theme",
            darkMode ? "dark" : "light"
        );
    }, [darkMode]);

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">

            <Link to="/dashboard" className="brand">
                <span className="brand-icon">🪝</span>
                Hookshot
            </Link>

            <div className="nav-links">
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/endpoints">Endpoints</Link>
                <Link to="/send-event">Send Event</Link>
                <Link to="/events">Events</Link>
                <Link to="/deliveries">Deliveries</Link>
            </div>

            <div className="nav-actions">

                <button
                    className="theme-button"
                    onClick={() => setDarkMode(!darkMode)}
                >
                    {darkMode ? "☀️" : "🌙"}
                </button>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </div>

        </nav>
    );
};

export default Navbar;