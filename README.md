# medACE Admin Panel Backend

This is the FastAPI backend for the medACE Admin Panel. It provides a robust API for managing questions, analytics, and administrator accounts, designed to work seamlessly with the React frontend.

## Tech Stack

-   **Python 3.8+**
-   **FastAPI**: For high-performance APIs.
-   **SQLite**: For simple, file-based local development.
-   **SQLAlchemy**: For database interaction and ORM.
-   **Pydantic**: For data validation.
-   **Passlib**: For password hashing.
-   **Python-JOSE**: For JWT authentication.

## Getting Started

### Prerequisites

-   Python 3.8 or newer
-   `pip` package manager

### 1. Setup

**Navigate to the `backend` directory.**

**Create a Python virtual environment:**

```bash
python -m venv venv
source venv/bin/activate  # On Windows, use `venv\Scripts\activate`
```

**Install the required dependencies:**

```bash
pip install -r requirements.txt
```

### 2. Database and Admin User Setup

The application is configured to use a local SQLite database (`app.db`), which will be created automatically.

**To create the database tables and your first admin user, run the interactive script:**

```bash
python create_admin.py
```

This will create an admin with the email `admin@medace.com` and a password that you provide.

### 3. Running the Application

To start the development server, run:

```bash
uvicorn main:app --reload
```

The server will be available at `http://127.0.0.1:8000`.

### 4. API Documentation

Once the server is running, you can access the interactive API documentation (powered by Swagger UI) at:

[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
