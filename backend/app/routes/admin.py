from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth.admin import get_current_admin

from app.models.user import User
from app.models.prediction import Prediction

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"]
)

@router.get("/dashboard")
def admin_dashboard(current_admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    total_users = (
        db.query(User).count()
    )

    total_predictions = (
        db.query(Prediction).count()
    )

    today = datetime.now().date()

    start_of_day = datetime.combine(
        today,
        datetime.min.time()
    )

    end_of_day = (
        start_of_day +
        timedelta(days=1)
    )

    today_predictions = (
        db.query(Prediction)
        .filter(
            Prediction.created_at >= start_of_day,
            Prediction.created_at < end_of_day
        )
        .count()
    )

    return {
        "total_users": total_users,
        "total_predictions": total_predictions,
        "today_predictions": today_predictions,
        "ai_model_status": "online"
    }

@router.get("/users")
def get_all_users(current_admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    users = (
        db.query(User)
        .order_by(
            User.created_at.desc()
        )
        .all()
    )

    return {
        "users": [
            {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "created_at": user.created_at
            }
            for user in users
        ]
    }

@router.get("/predictions")
def get_all_predictions(current_admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    predictions = (
        db.query(Prediction)
        .order_by(
            Prediction.created_at.desc()
        )
        .all()
    )

    return {
        "predictions": [
            {
                "id": prediction.id,

                "user_id": prediction.user_id,

                "user_name": (
                    prediction.user.name
                    if prediction.user
                    else "Unknown"
                ),

                "user_email": (
                    prediction.user.email
                    if prediction.user
                    else "Unknown"
                ),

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