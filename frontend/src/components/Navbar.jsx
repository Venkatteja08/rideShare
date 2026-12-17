



import { useState } from "react";
import { Link,useNavigate } from "react-router-dom";

import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function Navbar() {

    const navigate = useNavigate();

    const { user, logout } = useContext(AuthContext);

    const [menuOpen, setMenuOpen] = useState(false);

    function handleLogout() {

        logout();

        setMenuOpen(false);

        navigate("/login");
    }

    return (
        <nav className="navbar">

            <div className="logo">
                RideShare
            </div>

            <button
                className="hamburger"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle navigation menu"
                aria-expanded={menuOpen}
            >
                {menuOpen ? "✕" : "☰"}
            </button>

            <div className={`nav-menu ${menuOpen ? "active" : ""}`}>

                <div className="nav-links">

                    <Link to="/" onClick={() => setMenuOpen(false)}>
                        Home
                    </Link>

                    <Link to="/find-rides" onClick={() => setMenuOpen(false)}>
                        Find a Ride
                    </Link>

                    <Link to="/publish" onClick={() => setMenuOpen(false)}>
                        Publish a Ride
                    </Link>


                     {user && (
                        <Link
                            to="/dashboard"
                            className="dashboard-btn"
                            onClick={() => setMenuOpen(false)}
                        >
                            Dashboard
                        </Link>
                    )}



                </div>

                {/* <div className="nav-buttons">

                    <Link
                        to="/login"
                        className="login-btn"
                        onClick={() => setMenuOpen(false)}
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="signup-btn"
                        onClick={() => setMenuOpen(false)}
                    >
                        Sign Up
                    </Link>

                    <Link
                        to="/dashboard"
                        className="dashboard-btn"
                        onClick={() => setMenuOpen(false)}
                    >
                        Dashboard
                    </Link>    

                </div> */}


                
                <div className="nav-buttons">

                {user ? (

                    <>
                        <span className="nav-username">
                            Hi, {user.name}
                        </span>

                        <button
                            className="logout-btn"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </>

                ) : (

                    <>
                        <Link
                            to="/login"
                            className="login-btn"
                            onClick={() => setMenuOpen(false)}
                        >
                            Login
                        </Link>

                        <Link
                            to="/register"
                            className="signup-btn"
                            onClick={() => setMenuOpen(false)}
                        >
                            Sign Up
                        </Link>
                    </>

                )}

            </div>













            </div>

        </nav>
    );
}

export default Navbar;