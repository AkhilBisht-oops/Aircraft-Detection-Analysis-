from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from pathlib import Path
from uuid import uuid4

from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.prediction import Prediction

from app.ml.pipeline import run_aircraft_pipeline

router = APIRouter(
    prefix="/api/predict",
    tags=["Prediction"]
)

UPLOAD_DIR = Path("uploads")

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True
)

ALLOWED_TYPES = {
    "image/jpeg",
    "image/png",
    "image/jpg"
}


@router.post("/")
async def predict_aircraft(
    image: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if image.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG and PNG images are allowed."
        )

    contents = await image.read()

    MAX_FILE_SIZE = 10 * 1024 * 1024

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image size must be less than 10 MB."
        )

    extension = Path(
        image.filename
    ).suffix.lower()

    filename = (
        f"{uuid4().hex}{extension}"
    )

    file_path = UPLOAD_DIR / filename

    with open(
        file_path,
        "wb"
    ) as buffer:

        buffer.write(contents)

    segmented_filename = (
        f"{Path(filename).stem}_segmented.png"
    )

    segmented_path = (
        Path("results") /
        segmented_filename
    )

    segmented_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    try:
        result = run_aircraft_pipeline(
            image_path=str(file_path),
            segmented_path=str(segmented_path)
        )

        prediction = Prediction(
            user_id=current_user.id,
            original_image=str(file_path),
            segmented_image=str(segmented_path),
            detection_confidence=(
                result["detection"]["confidence"]
            ),
            airline=(
                result["airline"]["class_name"]
                if result.get("airline")
                else None
            ),
            airline_confidence=(
                result["airline"]["confidence"]
                if result.get("airline")
                else None
            ),
            aircraft_type=(
                result["aircraft_type"]["class_name"]
                if result.get("aircraft_type")
                else None
            ),
            aircraft_type_confidence=(
                result["aircraft_type"]["confidence"]
                if result.get("aircraft_type")
                else None
            )
        )

        db.add(prediction)

        db.commit()

        db.refresh(prediction)

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:
        print("ML pipeline error:", e)

        raise HTTPException(
            status_code=500,
            detail="Aircraft analysis failed."
        )

    return {
        "message": "Aircraft analyzed successfully",
        "prediction_id": prediction.id,
        "uploaded_by": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email
        },
        "result": result
    }
