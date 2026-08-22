from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine

from app.models.user import User
from app.models.prediction import Prediction

from app.routes import auth
from app.routes import users
from app.routes import admin
from app.routes import predictions
from app.routes import predictions_history

from fastapi.staticfiles import StaticFiles

Base.metadata.create_all(
    bind=engine
)

app = FastAPI(
    title="Aircraft AI API",
    description="Aircraft Segmentation and Classification API",
    version="1.0.0"
)

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)

app.mount(
    "/results",
    StaticFiles(directory="results"),
    name="results"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(admin.router)
app.include_router(predictions.router)
app.include_router(predictions_history.router)

@app.get("/")
def root():

    return {
        "message" : "Aircraft AI api is running"
    }
