<div align="center">

# 🌱 IntelliGarden

### AI-Powered Home Gardening Assistant

**Grow smarter. Care better. Keep every plant thriving.**

A web-based gardening assistant that helps users manage their home garden, explore plant-care information, receive weather-aware suggestions, set care reminders, and check plant health from an uploaded image.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://www.docker.com/)

[Repository](https://github.com/Prachip-23/IntelliGarden)

</div>

---

# 📸 Application Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <h3>Dashboard</h3>
      <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="100%">
      <p><em>Overview of the user's gardening workspace.</em></p>
    </td>
    <td align="center" width="50%">
      <h3>My Garden</h3>
      <img src="docs/screenshots/my-garden.png" alt="My Garden" width="100%">
      <p><em>Plants saved and managed by the user.</em></p>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <h3>Plant Library</h3>
      <img src="docs/screenshots/plant-library.png" alt="Plant Library" width="100%">
      <p><em>Browse plant information and care guidance.</em></p>
    </td>
    <td align="center" width="50%">
      <h3>Plant Doctor</h3>
      <img src="docs/screenshots/plant-doctor.png" alt="Plant Doctor" width="100%">
      <p><em>Upload a plant image to request a health prediction.</em></p>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <h3>Plant Care Guide</h3>
      <img src="docs/screenshots/care-guide.png" alt="Plant Care Guide" width="100%">
      <p><em>Read plant-specific care information.</em></p>
    </td>
    <td align="center" width="50%">
      <h3>AI Gardening Assistant</h3>
      <img src="docs/screenshots/assistant.png" alt="AI Assistant" width="100%">
      <p><em>Ask gardening questions and get contextual assistance.</em></p>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <h3>Reminders and Weather</h3>
      <img src="docs/screenshots/reminders-weather.png" alt="Reminders and Weather" width="100%">
      <p><em>Keep track of care tasks and weather information.</em></p>
    </td>
    <td align="center" width="50%">
      <h3>Admin Dashboard</h3>
      <img src="docs/screenshots/admin-dashboard.png" alt="Admin Dashboard" width="100%">
      <p><em>Manage users, plant content, knowledge and diagnosis records.</em></p>
    </td>
  </tr>
</table>

---

## 📖 About the Project

IntelliGarden is an AI-powered home gardening assistant designed to make plant care easier and more organized. It brings garden management, plant information, image-based plant health checking, weather information, reminders, and an AI gardening assistant together in one application.

The application has a Next.js web frontend, a MongoDB database, and a separate Python FastAPI machine-learning service. Docker Compose is used to run the web application, database, and ML service together.

## ✨ Key Features

### 1. User Authentication
- User registration and login.
- Password hashing.
- JWT-based authentication using an HTTP-only cookie.
- Role-based access for normal users and administrators.

### 2. User Profile
- Manage profile information.
- Save location information for weather-related gardening suggestions.

### 3. Dashboard
- Central place to access gardening features.
- View relevant garden information and reminders.

### 4. My Garden
- Add and manage plants in a personal garden.
- Keep plant information organized.
- Create starter care reminders when a plant is added.

### 5. Plant Library
- Browse the available plant collection.
- Explore plant information and care-related knowledge.

### 6. Plant Care Guide
- Read care guidance for supported plants.
- Use plant and weather context to help plan care activities.

### 7. Plant Doctor
- Upload a plant image for a health prediction.
- The web application sends the image to the Python ML service.
- The ML service returns prediction information to the application.
- The service supports a mock/demo mode when trained model weights are not installed.

**Important:** Mock/demo predictions are placeholders and must not be treated as real plant diagnoses. Real predictions require a trained model checkpoint and its matching class-label file.

### 8. AI Gardening Assistant
- Ask gardening-related questions.
- Use plant and application context when available.
- An external LLM provider can be configured; the application also has a non-LLM fallback path based on available plant knowledge.

### 9. Weather Information
- Uses the Open-Meteo service for weather data.
- Weather information can support gardening guidance and watering reminders.
- Open-Meteo integration does not require an API key for the configured public service.

### 10. Smart Reminders
- Create and manage plant-care reminders.
- Support recurring care schedules.
- Provide weather-related hints for watering tasks where available.

### 11. Admin Module
- Admin login and role-protected access.
- View dashboard statistics.
- View and manage users.
- Manage plant-library entries.
- Manage plant-care knowledge entries.
- View diagnosis records.

---

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript |
| UI | Tailwind CSS, React components |
| Backend / Web APIs | Next.js App Router API routes |
| Database | MongoDB 7, Mongoose |
| Authentication | JWT (`jose`), `bcryptjs`, HTTP-only cookies |
| Machine Learning API | Python, FastAPI, Uvicorn |
| Deep Learning | PyTorch, torchvision, MobileNetV3-Large |
| Image Processing | Pillow |
| Weather | Open-Meteo |
| AI Assistant | Configurable LLM provider integration |
| Containerization | Docker, Docker Compose |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    U[User / Administrator] --> UI[Next.js Web Application]
    UI --> AUTH[Authentication and API Routes]
    AUTH --> DB[(MongoDB)]
    UI --> MLAPI[FastAPI ML Service]
    MLAPI --> MODEL[MobileNetV3-Large Model]
    UI --> WEATHER[Open-Meteo Weather Service]
    UI --> LLM[Configured LLM Provider]
    DB --> UI
    MLAPI --> UI
    WEATHER --> UI
    LLM --> UI
```

### Main application flow

1. The user interacts with the Next.js frontend.
2. Next.js API routes validate requests and handle application logic.
3. MongoDB stores application data such as users, plants, reminders, knowledge and diagnosis records.
4. Plant Doctor sends uploaded images to the FastAPI ML service.
5. The ML service preprocesses the image and performs inference when trained weights are available.
6. Weather and configured AI services provide additional information to supported features.
7. The frontend displays the results to the user.

---

## 📂 Project Structure

```text
IntelliGarden/
│
├── web/
│   ├── public/
│   │   └── plants/                 # Plant images and public assets
│   ├── scripts/                    # Database seeding scripts
│   ├── src/
│   │   ├── app/                    # Pages, layouts and API routes
│   │   ├── components/             # Reusable UI components
│   │   └── lib/                    # Database, auth and application logic
│   ├── package.json
│   └── ...
│
├── ml-service/
│   ├── models/                     # Model checkpoint and class labels
│   ├── app.py                      # FastAPI application
│   ├── train.py                    # Model training script
│   ├── requirements.txt
│   └── Dockerfile
│
├── docs/
│   └── screenshots/                # Add application screenshots here
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

*Some files and folders may vary as the project evolves.*

---

## ⚙️ Prerequisites

For the Docker-based setup:

- Windows, macOS or Linux.
- Docker Desktop (or Docker Engine) with Docker Compose.
- Git.

For running services individually, also install:

- Node.js and npm.
- Python 3.10 or a compatible version supported by the ML service.
- MongoDB, unless using the MongoDB Docker service.

---

## 🚀 Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Prachip-23/IntelliGarden.git
cd IntelliGarden
```

### 2. Configure environment variables

Create a `.env` file in the project root. At minimum, configure a strong JWT secret:

```env
JWT_SECRET=replace_with_a_long_random_secret
```

If the application uses an external LLM provider, add the provider key required by your configuration. Do not commit `.env`, `.env.local`, API keys, passwords, or other secrets to GitHub.

The web application may also use environment variables such as `ANTHROPIC_API_KEY`, `LLM_MODEL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`, depending on the configured application code. Check the environment-variable names used by the current source before setting them.

### 3. Build and start the application

```bash
docker compose up --build
```

This starts the services defined in `docker-compose.yml`:

- Web application
- MongoDB
- Python ML service

### 4. Seed the database

Open another terminal in the project directory and run:

```bash
docker compose exec web npm run seed
```

The seed script inserts the initial plant and knowledge data and creates the configured administrator account when required.

### 5. Open IntelliGarden

Visit:

**http://localhost:3000**

The ML service health endpoint is available inside the Docker network at `http://ml:8000/health`. If the ML service port is published in your local Compose configuration, you can also check it from the host using the corresponding localhost port.

### 6. Stop the application

Press `Ctrl + C` in the terminal running Docker Compose, then run:

```bash
docker compose down
```

To stop containers and remove the Compose network while retaining named database volumes, use the command above. Do not add `-v` unless you intentionally want to remove volumes and their stored data.

---

## 🧠 Machine Learning – Plant Doctor

The Plant Doctor is designed around a MobileNetV3-Large image-classification model served through FastAPI.

### Inference workflow

1. The user selects and uploads a plant image.
2. The web application sends the image to the ML prediction endpoint.
3. The ML service validates and preprocesses the image.
4. The model generates class scores.
5. The service returns prediction information to the web application.
6. The application presents the result to the user.

### Model setup

The trained model files are not included in this repository by default. To enable real inference:

1. Prepare a compatible plant-disease image dataset with class folders in the format expected by `ml-service/train.py`.
2. Review the training script's arguments and dataset structure.
3. Train the model using the instructions supported by that script.
4. Place the generated checkpoint and matching class-label file in the configured `ml-service/models/` directory.
5. Configure the ML service to run without mock mode and restart it.
6. Check the `/health` endpoint and confirm that the model is loaded.

Example training command (adjust the dataset path and options to match your environment):

```bash
cd ml-service
python train.py --data /path/to/dataset --epochs 5
```

On Windows, use a Windows dataset path, for example:

```powershell
python train.py --data "C:\path\to\dataset" --epochs 5
```

### Mock/demo mode

The ML service supports mock mode through the `ML_MOCK` environment variable. In mock mode, the service returns placeholder predictions so the application flow can be tested without trained weights.

**Mock mode is for development and demonstration only. It does not perform genuine image-based disease classification.**

---

## 🌦️ External Services and Configuration

| Service | Purpose |
|---|---|
| Open-Meteo | Weather information used by gardening features |
| LLM provider | Optional AI-generated gardening responses |
| MongoDB | Persistent application data |
| FastAPI ML service | Plant image prediction endpoint |

Configure external service credentials through environment variables. Keep all credentials out of source control.

---

## 🔐 Security Considerations

- Passwords are hashed before storage.
- JWT-based authentication is used for protected sessions.
- Authentication cookies should be HTTP-only.
- Role checks protect administrator functionality.
- Use a strong, private JWT secret.
- Do not publish API keys, database credentials, or `.env` files.
- Use HTTPS and secure cookie settings when deploying publicly.
- Validate uploaded files and restrict file size and allowed image formats.

---

## 🧪 Testing and Verification

The following are useful checks when running the project:

- Register a user and log in.
- Open the dashboard and profile.
- Add a plant to My Garden.
- Browse the Plant Library and Plant Care Guide.
- Create and review reminders.
- Check weather information for the saved location.
- Test Plant Doctor in the configured mode.
- Test the AI assistant with the configured provider or fallback.
- Verify administrator-only pages with an administrator account.
- Check the ML service health endpoint.

Actual test results depend on the current environment, database, external service configuration, and whether trained model files are installed. Do not interpret a successful mock-mode request as validation of model accuracy.

---

## 🔮 Future Enhancements

- Train and validate the plant-disease model on a well-documented dataset.
- Add model evaluation reports and per-class performance metrics.
- Improve diagnosis explanations and confidence communication.
- Add more plant species and care knowledge.
- Improve reminder customization and notifications.
- Expand weather-aware recommendations.
- Add deployment monitoring and automated tests.

---

## 👩‍💻 Contributors

**IntelliGarden – AI-Powered Home Gardening Assistant**

- **Prachi R. Patel**
- **Aditi Parmar**

Developed as an academic project.

---

## 📌 Project Links

- **GitHub Repository:** https://github.com/Prachip-23/IntelliGarden

---

<div align="center">

**IntelliGarden – Making Home Gardening Smarter 🌿**

</div>
