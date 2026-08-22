from getpass import getpass

from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.user import User


pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


def create_admin():

    db: Session = SessionLocal()

    try:

        name = input("Admin name: ")
        email = input("Admin email: ")
        password = getpass("Admin password: ")

        # Check if email already exists
        existing_user = db.query(User).filter(
            User.email == email
        ).first()

        if existing_user:

            print(
                f"User with email {email} already exists."
            )

            return

        # Hash password
        hashed_password = pwd_context.hash(
            password
        )

        # Create admin
        admin = User(
            name=name,
            email=email,
            password_hash=hashed_password,
            role="admin"
        )

        db.add(admin)
        db.commit()
        db.refresh(admin)

        print("\nAdmin created successfully!")
        print("----------------------------")
        print("ID:", admin.id)
        print("Name:", admin.name)
        print("Email:", admin.email)
        print("Role:", admin.role)

    finally:

        db.close()


if __name__ == "__main__":
    create_admin()