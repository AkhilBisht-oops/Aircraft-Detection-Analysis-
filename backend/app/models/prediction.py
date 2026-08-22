from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey
)

from sqlalchemy.orm import relationship
from datetime import datetime

from app.database import Base


class Prediction(Base):

    __tablename__ = "predictions"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    original_image = Column(
        String,
        nullable=False
    )

    segmented_image = Column(
        String,
        nullable=False
    )

    detection_confidence = Column(
        Float,
        nullable=True
    )

    airline = Column(
        String,
        nullable=True
    )

    airline_confidence = Column(
        Float,
        nullable=True
    )

    aircraft_type = Column(
        String,
        nullable=True
    )

    aircraft_type_confidence = Column(
        Float,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    user = relationship(
        "User",
        back_populates="predictions"
    )