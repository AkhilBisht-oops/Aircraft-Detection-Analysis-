from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth.dependencies import get_current_user

from app.models.user import User
from app.models.prediction import Prediction

router = APIRouter(
    prefix="/api/predictions",
    tags=["Predictions"]
)

@router.get("/dashboard")
def get_dashboard_stats(
current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db)
):
    predictions = (
        db.query(Prediction)
        .filter(
            Prediction.user_id ==
            current_user.id
        )
        .all()
    )

    total_predictions = len(
        predictions
    )

    successful_analysis = (
        total_predictions
    )

    confidence_values = []

    for prediction in predictions:
        model_confidences = []
        if (
            prediction.detection_confidence
            is not None
        ):

            model_confidences.append(
                prediction.detection_confidence
            )

        if (
            prediction.airline_confidence
            is not None
        ):
            model_confidences.append(
                prediction.airline_confidence
            )

        if (
            prediction.aircraft_type_confidence
            is not None
        ):

            model_confidences.append(
                prediction.aircraft_type_confidence
            )

        if model_confidences:
            prediction_average = (
                sum(model_confidences)
                / len(model_confidences)
            )

            confidence_values.append(
                prediction_average
            )

    if confidence_values:
        average_confidence = (
            sum(confidence_values)
            / len(confidence_values)
        )
    else:
        average_confidence = 0

    return {
        "total_predictions": total_predictions,
        "successful_analysis": successful_analysis,
        "average_confidence": round(average_confidence * 100, 1)
    }

@router.get("/history")
def get_prediction_history(
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db)
):

    predictions = (
        db.query(Prediction)
        .filter(
            Prediction.user_id ==
            current_user.id
        )
        .order_by(
            Prediction.created_at.desc()
        )
        .all()
    )

    return {
        "user": {
            "id":
                current_user.id,
            "name":
                current_user.name,
            "email":
                current_user.email
        },

        "predictions": [

            {
                "id":
                    prediction.id,
                "original_image":
                    prediction.original_image,
                "segmented_image":
                    prediction.segmented_image,
                "detection_confidence":
                    prediction.detection_confidence,
                "airline":
                    prediction.airline,
                "airline_confidence":
                    prediction.airline_confidence,
                "aircraft_type":
                    prediction.aircraft_type,
                "aircraft_type_confidence":
                    prediction.aircraft_type_confidence,
                "created_at":
                    prediction.created_at
            }

            for prediction in predictions
        ]
    }