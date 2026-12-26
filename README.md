# EduAbroad BD

**EduAbroad BD** is a full-stack study abroad, university eligibility, verified consultancy agency comparison, and online application management platform built for Bangladeshi students.

---

## Key Features

### Public Portal
- Browse study destinations, country visa statistics, universities, and programs.
- Compare admin-verified consultancy agencies with transparent service fees and student reviews.

### Student Portal (`/student/*`)
- Profile, academic records, and document management.
- AI eligibility check and recommendation history.
- Online university/agency application submission and status tracking.
- Saved universities and notifications.

### Agency Portal (`/agency/*`)
- Agency profile and service fee management.
- Student application review and status management.
- Student reviews and visa statistics overview.
- Notifications.

### Admin Console (`/admin/*`)
- User and agency verification/management.
- Countries, universities, programs, and visa statistics management.
- Applications, reviews, audit logs, and notifications monitoring.

---

## Tech Stack

### Frontend (`frontend/`)
- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS, Lucide React
- **State & Data Fetching:** Zustand, TanStack React Query, Axios
- **Forms & Validation:** React Hook Form, Zod
- **Charts & Notifications:** Recharts, Sonner

### Backend (`backend/`)
- **Runtime & Framework:** Node.js, Express, TypeScript
- **Database & ORM:** PostgreSQL, Prisma (`@prisma/client`, `@prisma/adapter-pg`)
- **Authentication & Security:** JWT (Access & Refresh tokens), bcryptjs, Google OAuth (`google-auth-library`), Helmet, CORS, Express Rate Limit
- **Validation & Docs:** Zod, Swagger (`swagger-jsdoc`, `swagger-ui-express`)
- **Integrations:** Cloudinary (file uploads), Nodemailer (SMTP email)

---

## Project Structure

```text
EduAbroad_BD/
├── backend/                # Express + TypeScript + Prisma API server
│   ├── prisma/             # Prisma schema, migrations, and seed script
│   ├── src/
│   │   ├── config/         # Environment, DB, and Swagger configuration
│   │   ├── middleware/     # Auth, rate limiting, and error handlers
│   │   ├── modules/        # Feature modules (auth, student, agency, admin, etc.)
│   │   ├── routes/         # API v1 router
│   │   ├── app.ts          # Express app setup
│   │   └── server.ts       # Server entry point
│   ├── .env.example
│   └── package.json
├── frontend/               # Next.js 15 App Router web application
│   ├── src/
│   │   ├── app/            # Public, Auth, Student, Agency, and Admin routes
│   │   ├── components/     # Reusable UI and layout components
│   │   ├── services/       # API service modules
│   │   └── store/          # Zustand stores
│   ├── .env.local.example
│   └── package.json
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- PostgreSQL database
- npm

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example` and configure your environment variables (`DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, etc.).

Generate Prisma client, push/migrate the schema, and optionally seed the database:

```bash
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

Start the backend development server:

```bash
npm run dev
```

- API Base URL: `http://localhost:5000/api/v1`
- Swagger Docs: `http://localhost:5000/api/docs`
- Health Check: `http://localhost:5000/api/v1/health`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env.local` from `frontend/.env.local.example`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
```

Start the frontend development server:

```bash
npm run dev
```

- Frontend URL: `http://localhost:3000`

---

## API Modules (`/api/v1`)

| Prefix | Description |
| :--- | :--- |
| `/auth` | Registration, login, Google OAuth, token refresh, logout |
| `/students` | Student profile, academics, documents, saved universities |
| `/agencies` | Verified agencies, services, and `/agencies/:agencyId/reviews` |
| `/countries` | Study destination countries |
| `/universities` | Universities listing and details |
| `/programs` | Academic programs |
| `/applications` | Student application lifecycle |
| `/reviews` | Agency reviews |
| `/visa-statistics` | Country & agency visa statistics |
| `/ai` | AI eligibility evaluation & recommendations |
| `/admin` | Admin management & audit logs |
| `/notifications` | User notifications |

---

## Useful Scripts

### Backend (`backend/`)
- `npm run dev` — Start development server with `tsx watch`
- `npm run build` — Compile TypeScript to `dist/`
- `npm run start` — Run compiled production server
- `npm run typecheck` — Run `tsc --noEmit`

### Frontend (`frontend/`)
- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run `tsc --noEmit`
