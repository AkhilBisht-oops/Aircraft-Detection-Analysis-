import React, {
    useEffect,
    useState
} from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import API from "../../services/api";


function Predictions() {

    const [predictions, setPredictions] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    useEffect(() => {

        fetchPredictions();

    }, []);


    const fetchPredictions = async () => {

        try {

            const response = await API.get(
                "/api/admin/predictions"
            );

            setPredictions(
                response.data.predictions || []
            );

        } catch (error) {

            console.error(
                "Predictions error:",
                error
            );

            setError(
                error.response?.data?.detail ||
                "Unable to load predictions."
            );

        } finally {

            setLoading(false);

        }
    };


    const confidence = (value) => {

        if (
            value === null ||
            value === undefined
        ) {
            return "-";
        }

        return (
            value * 100
        ).toFixed(1) + "%";
    };


    return (
        <div className="app-layout">

            <Sidebar admin />

            <div className="main-content">

                <Navbar />

                <main className="page">

                    <h1>
                        Predictions
                    </h1>

                    <p className="page-description">
                        View all aircraft analyses
                        performed by users.
                    </p>


                    {error && (
                        <div className="history-error">
                            {error}
                        </div>
                    )}


                    <div className="table-card">

                        {loading ? (

                            <p>
                                Loading predictions...
                            </p>

                        ) : predictions.length === 0 ? (

                            <p>
                                No predictions found.
                            </p>

                        ) : (

                            <table>

                                <thead>

                                    <tr>

                                        <th>ID</th>

                                        <th>User</th>

                                        <th>Airline</th>

                                        <th>Aircraft Type</th>

                                        <th>Detection</th>

                                        <th>Airline</th>

                                        <th>Type</th>

                                        <th>Date</th>

                                    </tr>

                                </thead>


                                <tbody>

                                    {predictions.map(
                                        (prediction) => (

                                        <tr
                                            key={
                                                prediction.id
                                            }
                                        >

                                            <td>
                                                #{prediction.id}
                                            </td>


                                            <td>

                                                <strong>
                                                    {
                                                        prediction.user_name
                                                    }
                                                </strong>

                                                <br />

                                                <small>
                                                    {
                                                        prediction.user_email
                                                    }
                                                </small>

                                            </td>


                                            <td>
                                                {
                                                    prediction.airline ||
                                                    "-"
                                                }
                                            </td>


                                            <td>
                                                {
                                                    prediction.aircraft_type ||
                                                    "-"
                                                }
                                            </td>


                                            <td>

                                                <span className="confidence">

                                                    {confidence(
                                                        prediction
                                                            .detection_confidence
                                                    )}

                                                </span>

                                            </td>


                                            <td>

                                                {confidence(
                                                    prediction
                                                        .airline_confidence
                                                )}

                                            </td>


                                            <td>

                                                {confidence(
                                                    prediction
                                                        .aircraft_type_confidence
                                                )}

                                            </td>


                                            <td>

                                                {prediction.created_at
                                                    ? new Date(
                                                        prediction.created_at
                                                    ).toLocaleString()
                                                    : "-"}

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        )}

                    </div>

                </main>

            </div>

        </div>
    );
}

export default Predictions;