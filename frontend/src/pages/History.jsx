import React, { useEffect, useState } from "react";
import API from "../services/api";

function History() {
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const response = await API.get(
                "/api/predictions/history"
            );

            setPredictions(
                response.data.predictions || []
            );

        } catch (error) {
            console.error(
                "History error:",
                error
            );

            setError(
                "Unable to load prediction history."
            );

        } finally {
            setLoading(false);
        }
    };

    const getConfidence = (value) => {
        if (value === null || value === undefined) {
            return 0;
        }

        return (value * 100).toFixed(1);
    };


    if (loading) {
        return (
            <div className="history-page">

                <div className="history-header">
                    <div>
                        <h1>Prediction History</h1>
                        <p>
                            Your previous aircraft analyses
                        </p>
                    </div>
                </div>

                <div className="history-loading">
                    <div className="loading-spinner"></div>
                    <p>Loading predictions...</p>
                </div>

            </div>
        );
    }


    return (
        <div className="history-page">

            {/* Header */}

            <div className="history-header">

                <div>
                    <h1>
                        Prediction History
                    </h1>

                    <p>
                        View your previous aircraft
                        analysis results
                    </p>
                </div>


                <div className="history-count">

                    <span>
                        Total Predictions
                    </span>

                    <strong>
                        {predictions.length}
                    </strong>

                </div>

            </div>


            {/* Error */}

            {error && (
                <div className="history-error">
                    {error}
                </div>
            )}


            {/* Empty state */}

            {!error &&
                predictions.length === 0 && (

                <div className="empty-history">

                    <div className="empty-history-icon">
                        ✈
                    </div>

                    <h2>
                        No predictions yet
                    </h2>

                    <p>
                        Upload an aircraft image from
                        the Analyze page to see your
                        results here.
                    </p>

                </div>
            )}


            {/* Prediction cards */}

            <div className="history-grid">

                {predictions.map(
                    (prediction) => (

                    <div
                        className="history-card"
                        key={prediction.id}
                    >

                        {/* Images */}

                        <div className="history-images">

                            <div className="history-image">

                                <span className="image-label">
                                    Original
                                </span>

                                <img
                                    src={
                                        `http://127.0.0.1:8000/` +
                                        prediction.original_image
                                    }
                                    alt="Original aircraft"
                                />

                            </div>


                            <div className="history-image">

                                <span className="image-label">
                                    Segmented
                                </span>

                                <img
                                    src={
                                        `http://127.0.0.1:8000/` +
                                        prediction.segmented_image
                                    }
                                    alt="Segmented aircraft"
                                />

                            </div>

                        </div>


                        {/* Information */}

                        <div className="history-content">

                            <div className="history-title-row">

                                <div>

                                    <h2>
                                        {prediction.airline ||
                                            "Unknown Airline"}
                                    </h2>

                                    <p>
                                        {prediction.aircraft_type ||
                                            "Unknown Aircraft"}
                                    </p>

                                </div>

                                <span className="prediction-id">
                                    #{prediction.id}
                                </span>

                            </div>


                            {/* Aircraft type */}

                            <div className="result-tag">

                                <span>
                                    Aircraft Type
                                </span>

                                <strong>
                                    {prediction.aircraft_type}
                                </strong>

                            </div>


                            {/* Confidence */}

                            <div className="confidence-section">

                                <div className="confidence-header">

                                    <span>
                                        Detection
                                    </span>

                                    <strong>
                                        {getConfidence(
                                            prediction.detection_confidence
                                        )}%
                                    </strong>

                                </div>

                                <div className="confidence-bar">

                                    <div
                                        className="confidence-fill"
                                        style={{
                                            width:
                                                `${getConfidence(
                                                    prediction.detection_confidence
                                                )}%`
                                        }}
                                    />

                                </div>

                            </div>


                            <div className="confidence-section">

                                <div className="confidence-header">

                                    <span>
                                        Airline
                                    </span>

                                    <strong>
                                        {getConfidence(
                                            prediction.airline_confidence
                                        )}%
                                    </strong>

                                </div>

                                <div className="confidence-bar">

                                    <div
                                        className="confidence-fill"
                                        style={{
                                            width:
                                                `${getConfidence(
                                                    prediction.airline_confidence
                                                )}%`
                                        }}
                                    />

                                </div>

                            </div>


                            <div className="confidence-section">

                                <div className="confidence-header">

                                    <span>
                                        Aircraft Type
                                    </span>

                                    <strong>
                                        {getConfidence(
                                            prediction.aircraft_type_confidence
                                        )}%
                                    </strong>

                                </div>

                                <div className="confidence-bar">

                                    <div
                                        className="confidence-fill"
                                        style={{
                                            width:
                                                `${getConfidence(
                                                    prediction.aircraft_type_confidence
                                                )}%`
                                        }}
                                    />

                                </div>

                            </div>


                            {/* Date */}

                            <div className="history-date">

                                <span>
                                    Analyzed
                                </span>

                                <span>
                                    {new Date(
                                        prediction.created_at
                                    ).toLocaleString()}
                                </span>

                            </div>

                        </div>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default History;