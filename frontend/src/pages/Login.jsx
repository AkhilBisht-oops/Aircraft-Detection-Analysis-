import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {

    const navigate = useNavigate();

    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await API.post(
                "/api/auth/login",
                {
                    email: email,
                    password: password
                }
            );

            console.log("Login response:", response.data);

            const {access_token, user} = response.data;

            // Let AuthContext handle
            // localStorage + state
            login(access_token,user);

            // Redirect according to role
            if (user.role === "admin") {
                navigate("/admin");
            } else {
                navigate("/dashboard");
            }

        } catch (error) {
            console.log("Login error:",error);

            if (error.response) {
                setError(error.response.data.detail || "Login failed");
            } else {
                setError("Cannot connect to the server");
            }

        } finally {
            setLoading(false);
        }
    };


    return (

        <div className="login-page">
            <div className="login-card">
                <div className="login-header">

                    <h2>Aircraft AI</h2>

                    <p>
                        Aircraft Segmentation & Classification
                    </p>

                </div>

                <form onSubmit={handleSubmit}>

                    <div className="form-group">

                        <label>
                            Email
                        </label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label>
                            Password
                        </label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            required
                        />

                    </div>

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    <button type="submit" className="login-button"disabled={loading}>
                        {loading
                            ? "Logging in..."
                            : "Login"
                        }
                    </button>

                </form>


                <p className="register-link">

                    Don't have an account?{" "}

                    <span onClick={() =>navigate("/register")}>
                        Create Account
                    </span>

                </p>

            </div>
        </div>
    );
}

export default Login;