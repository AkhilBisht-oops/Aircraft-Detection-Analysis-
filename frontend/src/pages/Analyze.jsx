import React, { useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import API from "../services/api";

function Analyze() {

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);


    const handleImage = (e) => {

        const file = e.target.files[0];

        if (!file) {
            return;
        }

        setImage(file);

        setPreview(
            URL.createObjectURL(file)
        );

        // Clear previous result/error
        setResult(null);
        setError("");
    };


    const handleAnalyze = async () => {

        if (!image) {

            setError(
                "Please select an aircraft image first."
            );

            return;
        }

        setLoading(true);
        setError("");
        setResult(null);


        try {

            // FormData is required
            // for file uploads

            const formData = new FormData();

            formData.append(
                "image",
                image
            );


            const response = await API.post(
                "/api/predict/",
                formData,
                {
                    headers: {
                        "Content-Type":
                            "multipart/form-data"
                    }
                }
            );


            console.log(
                "Upload response:",
                response.data
            );


            setResult(response.data.result);

        } catch (error) {

            console.error(
                "Upload error:",
                error
            );


            if (error.response) {

                setError(
                    error.response.data.detail ||
                    "Image upload failed."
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


    return (

        <div className="app-layout">

            <Sidebar />

            <div className="main-content">

                <Navbar />

                <main className="page">

                    <h1>
                        Analyze Aircraft
                    </h1>

                    <p className="page-description">
                        Upload an aircraft image for
                        segmentation and classification.
                    </p>


                    <div className="upload-card">

                        <div className="upload-area">

                            {preview ? (

                                <img
                                    src={preview}
                                    alt="Aircraft preview"
                                    className="image-preview"
                                />

                            ) : (

                                <>

                                    <div className="upload-icon">
                                        ↑
                                    </div>

                                    <h3>
                                        Upload Aircraft Image
                                    </h3>

                                    <p>
                                        JPG, JPEG or PNG
                                    </p>

                                </>

                            )}


                            <label className="upload-button">

                                Choose Image

                                <input
                                    type="file"
                                    accept="image/png,image/jpeg"
                                    onChange={handleImage}
                                    hidden
                                />

                            </label>

                        </div>


                        {image && (

                            <div className="selected-file">

                                <strong>
                                    Selected Image
                                </strong>

                                <p>
                                    {image.name}
                                </p>

                            </div>

                        )}


                        {error && (

                            <div className="upload-error">
                                {error}
                            </div>

                        )}


                        <button
                            className="primary-button analyze-button"
                            onClick={handleAnalyze}
                            disabled={loading}
                        >

                            {loading
                                ? "Uploading..."
                                : "Analyze Image"
                            }

                        </button>


                        {result && (
                            <div className="analysis-result">

                                <h2>Aircraft Analysis</h2>

                                <div className="image-results">

                                    <div className="result-image-card">

                                        <h3>Original Image</h3>

                                        <img
                                            src={preview}
                                            alt="Original aircraft"
                                        />

                                    </div>


                                    <div className="result-image-card">

                                        <h3>Segmented Aircraft</h3>

                                        <img
                                            src={`http://127.0.0.1:8000/${result.segmented_image}`}
                                            alt="Segmented aircraft"
                                        />

                                    </div>

                                </div>


                                <div className="prediction-details">

                                    <div className="prediction-item">

                                        <span>
                                            Detection
                                        </span>

                                        <strong>
                                            {(
                                                result.detection.confidence * 100
                                            ).toFixed(2)}%
                                        </strong>

                                    </div>


                                    <div className="prediction-item">

                                        <span>
                                            Airline
                                        </span>

                                        <strong>
                                            {result.airline?.class_name}
                                        </strong>

                                        <small>
                                            {(
                                                result.airline?.confidence * 100
                                            ).toFixed(2)}%
                                        </small>

                                    </div>


                                    <div className="prediction-item">

                                        <span>
                                            Aircraft Type
                                        </span>

                                        <strong>
                                            {result.aircraft_type?.class_name}
                                        </strong>

                                        <small>
                                            {(
                                                result.aircraft_type?.confidence * 100
                                            ).toFixed(2)}%
                                        </small>

                                    </div>

                                </div>

                            </div>
                        )}

                    </div>

                </main>

            </div>

        </div>
    );
}

export default Analyze;