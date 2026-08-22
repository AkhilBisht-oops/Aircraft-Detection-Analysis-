import React, { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import API from "../services/api";


function Dashboard() {

    const [stats, setStats] = useState({
        total_predictions: 0,
        successful_analysis: 0,
        average_confidence: 0
    });

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ==========================================
    // Fetch dashboard statistics
    // ==========================================

    useEffect(() => {

        fetchDashboardStats();

    }, []);


    const fetchDashboardStats = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await API.get(
                "/api/predictions/dashboard"
            );

            console.log(
                "Dashboard response:",
                response.data
            );

            setStats({
                total_predictions:
                    response.data.total_predictions ?? 0,

                successful_analysis:
                    response.data.successful_analysis ?? 0,

                average_confidence:
                    response.data.average_confidence ?? 0
            });

        } catch (error) {

            console.error(
                "Dashboard error:",
                error
            );

            if (error.response) {

                setError(
                    error.response.data?.detail ||
                    "Unable to load dashboard statistics."
                );

            } else {

                setError(
                    "Cannot connect to the server."
                );
            }

        } finally {

            setLoading(false);

        }
    };


    // ==========================================
    // Navigate to Analyze page
    // ==========================================

    const handleAnalyze = () => {

        window.location.href = "/analyze";

    };


    return (

        <div className="app-layout">

            {/* ==============================
                Sidebar
            ============================== */}

            <Sidebar />


            {/* ==============================
                Main Content
            ============================== */}

            <div className="main-content">

                <Navbar />


                <main className="page">

                    {/* ==========================
                        Page Header
                    ========================== */}

                    <div className="page-header">

                        <div>

                            <h1>
                                Dashboard
                            </h1>

                            <p className="page-description">
                                Analyze aircraft images
                                using AI.
                            </p>

                        </div>

                    </div>


                    {/* ==========================
                        Error
                    ========================== */}

                    {error && (

                        <div className="history-error">

                            {error}

                            <button
                                onClick={
                                    fetchDashboardStats
                                }
                                className="retry-button"
                            >
                                Retry
                            </button>

                        </div>

                    )}


                    {/* ==========================
                        Statistics
                    ========================== */}

                    <div className="stats-grid">


                        {/* Total Predictions */}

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


                        {/* Successful Analysis */}

                        <div className="stat-card">

                            <span>
                                Successful Analysis
                            </span>

                            <strong>

                                {loading
                                    ? "..."
                                    : stats.successful_analysis}

                            </strong>

                        </div>


                        {/* Average Confidence */}

                        <div className="stat-card">

                            <span>
                                Average Confidence
                            </span>

                            <strong>

                                {loading
                                    ? "..."
                                    : `${stats.average_confidence}%`}

                            </strong>

                        </div>

                    </div>


                    {/* ==========================
                        Aircraft Analysis Card
                    ========================== */}

                    <div className="dashboard-card">

                        <h2>
                            Aircraft Analysis
                        </h2>

                        <p>
                            Upload an aircraft image
                            to segment and classify
                            it using the AI model.
                        </p>


                        <button
                            onClick={handleAnalyze}
                            className="primary-button"
                        >
                            Analyze Aircraft
                        </button>

                    </div>


                    {/* ==========================
                        Information Card
                    ========================== */}

                    <div className="dashboard-card">

                        <h2>
                            AI Pipeline
                        </h2>

                        <div className="pipeline-steps">

                            <div className="pipeline-step">

                                <span className="pipeline-number">
                                    1
                                </span>

                                <div>

                                    <strong>
                                        Aircraft Detection
                                    </strong>

                                    <p>
                                        YOLO detects the
                                        aircraft and
                                        identifies its
                                        bounding box.
                                    </p>

                                </div>

                            </div>


                            <div className="pipeline-step">

                                <span className="pipeline-number">
                                    2
                                </span>

                                <div>

                                    <strong>
                                        Aircraft Segmentation
                                    </strong>

                                    <p>
                                        SAM separates the
                                        aircraft from the
                                        background.
                                    </p>

                                </div>

                            </div>


                            <div className="pipeline-step">

                                <span className="pipeline-number">
                                    3
                                </span>

                                <div>

                                    <strong>
                                        Airline Classification
                                    </strong>

                                    <p>
                                        The AI identifies
                                        the airline.
                                    </p>

                                </div>

                            </div>


                            <div className="pipeline-step">

                                <span className="pipeline-number">
                                    4
                                </span>

                                <div>

                                    <strong>
                                        Aircraft Type
                                    </strong>

                                    <p>
                                        The AI identifies
                                        the aircraft type.
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                </main>

            </div>

        </div>
    );
}


export default Dashboard;