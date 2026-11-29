#  AI Website Builder

**Describe your business. Upload your assets. Get a professional website.**

An AI-powered platform that automatically creates professional, responsive, and customizable business websites from user-provided information, preferences, and digital assets.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)


---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Application Workflow](#-application-workflow)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Development Status](#-development-status)
- [Roadmap](#-roadmap)
- [License](#-license)

---

##  Overview

**AI Website Builder** simplifies website creation for startups, entrepreneurs, and small businesses that want an online presence without hiring developers or investing significant time and money in traditional web development.

Users provide business information, requirements, design preferences, and assets through a structured **multi-step form**. The application uses **Google Gemini** to analyze the submission, extract business details, identify inconsistencies, and generate a structured **website blueprint**. A dynamic **React rendering engine** then interprets the blueprint and builds the complete website.

> The goal: make professional website creation accessible to everyone, regardless of technical background.

---

##  Key Features

| Feature | Description |
|---|---|
| **Multi-Step Preference Form** | Collects business info, contact details, goals, website type, pages, sections, colors, and validates input before submission. |
|  **Asset Upload & Management** | Upload PDFs, images, documents, and more. Stored on Cloudinary and linked to projects. |
|  **AI Information Extraction** | Gemini turns unstructured business documents into structured data (services, products, contacts, descriptions). |
|  **Consolidation & Conflict Detection** | Compares user input with extracted data, flags conflicting/missing/uncertain info, and builds a unified business profile. |
|   **User Conflict Resolution** | Users review AI-generated conflicts and clarification questions; answers become the final source of truth. |
|   **Blueprint Generation** | Gemini generates a structured blueprint (design system, colors, typography, navigation, pages, sections, content, SEO) stored in MySQL. |
|   **Dynamic Rendering** | Reusable React section components render any blueprint, with no separate frontend code generated per business. |
|   **Preview & Publishing** | Preview and serve sites at project-specific URLs, rendered from stored blueprints. |
|   **Auth & Project Management** | Registration, login, and per-user project retrieval. |


## 🔄 Application Workflow

```mermaid
flowchart TD
    A[User Registration / Login] --> B[Create Website Project]
    B --> C[Multi-Step Preference Form]
    C --> D[Upload Business Assets]
    D --> E[Store Assets in Cloudinary]
    E --> F[Submit Project to Laravel Backend]
    F --> G[Queue Information Extraction Job]
    G --> H[Gemini AI Extracts Information]
    H --> I[Information Consolidation]
    I --> J[Conflict Detection]
    J --> K[User Resolves Conflicts]
    K --> L[Generate Website Blueprint]
    L --> M[Store Blueprint in MySQL]
    M --> N[React Website Rendering Engine]
    N --> O[Website Preview]
    O --> P[Publish Website]
```


1. **Project Creation:** Users register or log in and submit business information and requirements through the multi-step form.
2. **Asset Submission:** Documents, images, logos, and PDFs are uploaded to Cloudinary; metadata is kept by the backend.
3. **AI Information Extraction:** A background job sends the submission and assets to Gemini, which returns structured data.
4. **Information Consolidation:** Extracted data is compared with user input; inconsistencies produce clarification questions.
5. **Conflict Resolution:** Users review conflicts and clarify. Resolved data becomes the source of truth.
6. **Blueprint Generation:** A blueprint-generation job uses consolidated data and resolutions to produce a blueprint containing website details, design system, color palette, typography, navigation, pages, sections, content, and SEO information.
7. **Website Rendering:** The blueprint is stored in MySQL; the React frontend retrieves it and renders the site with reusable components.
8. **Preview & Publishing:** Users view their sites via project-specific URLs.


---

## Tech Stack

| Category | Technology |
|---|---|
| Frontend | React.js |
| Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| State Management | Redux |
| API Requests | Axios |
| Server State | TanStack Query |
| Backend | Laravel (PHP) |
| Database | MySQL |
| AI Integration | Google Gemini API |
| Background Jobs | Laravel Queues |
| Queue Broker | Redis |
| File Storage | Cloudinary |

---

## System Architecture

The app uses a client-server architecture with asynchronous background processing for AI operations.

### Frontend

- **FormComponent:** multi-step business and website preference collection
- **Pages:** Home, Dashboard, Add Project, Preview, Conflict Resolution
- **Redux:** client-side application state
- **API Layer:** Axios for HTTP, TanStack Query for server state
- **Site Renderer:** interprets the blueprint and renders it with reusable React components

### Backend

- **Controllers:** handle incoming API requests
- **Models:** database entities and relationships
- **Services:** reusable business logic and external integrations (including the Gemini AI service)
- **Jobs:** asynchronous AI processing
- **Middleware:** authentication and authorization

### AI Processing Pipeline

1. Extract business information from uploaded assets
2. Consolidate user-provided and AI-extracted information
3. Identify conflicting or missing information
4. Process user-provided conflict resolutions
5. Generate the final website blueprint

### Background Jobs

Redis and Laravel Queues keep time-consuming AI work from blocking API requests.

| Job | Purpose |
|---|---|
| `ExtractProjectInformation.php` | Extract structured data from submitted assets |
| `ConsolidateProjectData.php` | Merge data and detect conflicts |
| `GenerateWebsiteBlueprint.php` | Generate the final website blueprint |

---

## Project Structure


```text
frontend/
├── public/
├── src/
│   ├── api/
│   ├── assets/
│   ├── component/
│   │   ├── FormComponent/
│   │   │   └── FormSteps/
│   │   ├── HomePageComponent/
│   │   └── ModalComponent/
│   ├── constants/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── provider/
│   ├── redux/
│   │   └── slice/
│   ├── routes/
│   ├── schema/
│   ├── siteRenderer/
│   │   ├── blueprint/
│   │   ├── components/
│   │   │   └── sections/
│   │   └── styles/
│   ├── types/
│   └── utils/
├── package.json
└── vite.config.ts
```

</details>

<details>
<summary><b>Backend</b></summary>

```text
backend/
├── app/
│   ├── Console/
│   ├── Enums/
│   ├── Http/
│   │   ├── Controllers/
│   │   ├── Middleware/
│   │   └── Requests/
│   ├── Jobs/
│   ├── Models/
│   ├── Providers/
│   └── Services/
│       └── AI/
├── bootstrap/
├── config/
├── database/
│   ├── migrations/
│   └── seeders/
├── public/
├── resources/
├── routes/
│   ├── api.php
│   ├── console.php
│   └── web.php
├── storage/
├── tests/
├── artisan
└── composer.json
```

</details>

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/signup` | Register a new user |
| `POST` | `/api/login` | Authenticate a user |
| `POST` | `/api/websitePreference` | Submit website preferences and create a project |
| `POST` | `/api/preferenceExtraction/{projectID}` | Start the background information extraction process |
| `GET` | `/api/myProject/` | Retrieve all projects of the authenticated user |
| `GET` | `/api/projectConflict/{uuid}` | Retrieve AI-generated conflicts and clarification questions |
| `POST` | `/api/resolveConflict/{uuid}` | Submit answers to identified conflicts |
| `GET` | `/api/project/{id}/blueprint` | Retrieve the generated website blueprint |

**Typical flow:** sign up / log in → submit preferences → start extraction → resolve conflicts → fetch blueprint → render the website.

> Request payloads, response structures, and auth requirements will be documented further as API contracts are finalized.

---

## Installation

### Prerequisites

- PHP and Composer
- Node.js and npm
- MySQL
- Redis
- Google Gemini API key
- Cloudinary account

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd ai_web_builder
```

### 2. Backend setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Configure the database, Redis, Gemini, and Cloudinary credentials in `.env`, then:

```bash
php artisan migrate
php artisan serve
```

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

### 4. Start Redis and the queue worker

Make sure Redis is running, then:

```bash
php artisan queue:work
```

---

## Environment Variables

### Backend (`backend/.env`)

```env
APP_NAME="AI Website Builder"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ai_website_builder
DB_USERNAME=root
DB_PASSWORD=

QUEUE_CONNECTION=redis

REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=null

GEMINI_API_KEY=gemini_api_key
GEMINI_MODEL=gemini_model_name
GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

JWT_SECRET=JWT_SECRET_KEY
JWT_TTL_MINUTES=JWT_EXPIRATION_TIME

```

> Variable names are illustrative. Match them to your Laravel configuration and installed Cloudinary integration.


---

## 📊 Development Status

| Feature | Status |
|---|---|
| User Authentication | Implemented |
| Multi-Step Preference Form |  Implemented |
| Business Information Collection |  Implemented |
| Multiple Asset Uploads |  Implemented |
| Cloudinary Integration |  Implemented |
| AI Information Extraction |  Implemented |
| Information Consolidation |  Implemented |
| Conflict Detection |  Implemented |
| User-Based Conflict Resolution |  Implemented |
| Background Job Processing |  Implemented |
| Website Blueprint Generation | Implemented |
| Blueprint Storage in MySQL |  Implemented |
| Dynamic Website Rendering |  Implemented |
| Website Preview |  Implemented |
| Public Website Publishing |  Implemented |
| Editable Website Content and Design |  Planned |

---

##  Roadmap

- [ ] **Visual Website Editor:** edit content, layouts, colors, and sections without regenerating the whole site
- [ ] **Custom Domain Integration:** connect your own domain to a published website
- [ ] **Advanced Design Customization:** more layout and styling options
- [ ] **Website Versioning:** keep multiple versions and restore previous ones
- [ ] **Improved AI Content Generation:** better content quality and more control
- [ ] **SEO Enhancements:** advanced SEO configuration and optimization tools

---

##  Project Goals

Instead of requiring users to understand web development, the platform lets them communicate their requirements, provide business information, and let AI handle the website creation process, reducing the technical and financial barriers to establishing an online business presence.

---

## 📄License

This project is currently developed as an independent software project. Add an appropriate open-source license (e.g. MIT) if you intend to distribute it publicly.

---
