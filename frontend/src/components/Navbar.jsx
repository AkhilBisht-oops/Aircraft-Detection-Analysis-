import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const navigate = useNavigate();
    const {user, logout} = useAuth();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (

        <header className="navbar">

            <div>
                <h3>
                    Aircraft Analysis System
                </h3>
            </div>

            <div className="navbar-right">
                <div className="user-info">
                    <div className="avatar">

                        {user?.name
                            ?.charAt(0)
                            .toUpperCase()}

                    </div>

                    <div className="user-details">

                        <strong>
                            {user?.name}
                        </strong>

                        <span>
                            {user?.role}
                        </span>

                    </div>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </div>

        </header>
    );
}

export default Navbar;