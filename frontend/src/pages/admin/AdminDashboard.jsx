import React, { useEffect, useState } from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import API from "../../services/api";


function AdminDashboard() {

    const [stats, setStats] = useState({
        total_users: 0,
        total_predictions: 0,
        today_predictions: 0,
        ai_model_status: "offline"
    });

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    useEffect(() => {

        fetchDashboard();

    }, []);


    const fetchDashboard = async () => {

        try {

            const response = await API.get(
                "/api/admin/dashboard"
            );

            setStats(response.data);

        } catch (error) {

            console.error(
                "Admin dashboard error:",
                error
            );

            setError(
                error.response?.data?.detail ||
                "Unable to load dashboard."
            );

        } finally {

            setLoading(false);

        }
    };


    return (
        <div className="app-layout">

            <Sidebar admin />

            <div className="main-content">

                <Navbar />

                <main className="page">

                    <h1>
                        Admin Dashboard
                    </h1>

                    <p className="page-description">
                        Monitor users and aircraft
                        predictions.
                    </p>


                    {error && (
                        <div className="history-error">
                            {error}
                        </div>
                    )}


                    <div className="stats-grid">

                        <div className="stat-card">

                            <span>
                                Total Users
                            </span>

                            <strong>
                                {loading
                                    ? "..."
                                    : stats.total_users}
                            </strong>

                        </div>


                        <div className="stat-card">

                            <span>
                                Total Predictions
                            </span>

                            <strong>
                                {loading
                                    ? "..."
                                    : stats.total_predictions}
                            </strong>

                        </div>


                        <div className="stat-card">

                            <span>
                                Today's Predictions
                            </span>

                            <strong>
                                {loading
                                    ? "..."
                                    : stats.today_predictions}
                            </strong>

                        </div>

                    </div>


                    <div className="dashboard-card">

                        <h2>
                            System Status
                        </h2>

                        <div className="status">

                            <span
                                className={
                                    stats.ai_model_status ===
                                    "online"
                                        ? "status-dot"
                                        : "status-dot offline"
                                }
                            />

                            {stats.ai_model_status ===
                            "online"
                                ? "AI Model Online"
                                : "AI Model Offline"}

                        </div>

                    </div>

                </main>

            </div>

        </div>
    );
}

export default AdminDashboard;