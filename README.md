# KeralaSafe: Smart Disaster Alert and Rescue Coordination System

**KeralaSafe** is a full-stack MERN application designed to coordinate disaster tracking, emergency rescue coordination, shelter availability, and volunteer mobilization across Kerala. It enables citizens in flood, landslide, or storm zones to trigger geo-located rescue requests (SOS), tracks nearby operating relief shelters with real-time occupancy caps, and allows administrative teams to dispatch responders.

---

## 🚀 Key Features

### 1. Multi-Role Authentication & Access Control
- **Citizen:** Can broadcast emergency SOS distress signals, pin exact GPS coordinates on maps, monitor personal rescue logs, search local relief shelters, and browse safety manuals.
- **Volunteer:** Can update active district position, toggle availability (Available, Busy, Unavailable), select specialized skills (First Aid, Swimming, Driving, Local Guide), and receive emergency dispatch requests.
- **Rescue Team:** Can browse active SOS requests, coordinate rescues, modify status logs, and see local volunteers.
- **Admin:** Control room command center. Full CRUD for disaster alerts and relief camp shelters, assigning volunteers/rescue teams, managing SOS states, and viewing analytical dashboards.

### 2. SOS Emergency Dispatcher
- Citizens can file emergency requests detailing emergency type (Flood, Landslide, Medical, Food Needed), headcount, contact number, and description.
- Integrates Leaflet Map coordinate selection: click/tap any location on the map of Kerala to retrieve and auto-populate exact latitude and longitude coordinates.
- Admin/Rescue Team can modify status (`Pending`, `Verified`, `Assigned`, `In Progress`, `Rescued`, `Closed`), append notes, and dispatch volunteers/teams.

### 3. Real-Time District Threat & Risk Score Matrix
- Calculates an aggregate threat index (0–100) and risk level (`Low`, `Medium`, `High`) for districts based on:
  - Rainfall index (up to 35 pts)
  - Environmental alert warning severity (up to 30 pts)
  - Active SOS rescue volumes in district (up to 25 pts)
  - Proximity to coastlines or rivers (up to 10 pts)
- Displays risk badges and progress fills inside the Administrative Dashboard.

### 4. Interactive Map Layers (Leaflet.js + OpenStreetMap)
- Displays glowing, animated coordinate pins of active distress calls (Red), relief shelters (Blue), district alert boundaries (Orange circles), and volunteers (Green).
- Split-screen mapping panel in `MapView` with an items sidebar to quick-pan the viewport to markers.

### 5. Automated Communication Notifier (Mocked)
- Dispatches simulated alerts (Email, SMS text, WhatsApp) writing info logs to the backend terminal console when:
  - Admin publishes a **Critical** disaster alert (notifies all residents in the target district).
  - SOS request status changes (notifies the affected citizen).
  - Responders are assigned to an SOS (notifies citizen and assigned volunteer/team).

---

## 🛠️ Technology Stack

- **Frontend:** React.js, React Router Dom, Axios, Leaflet.js, OpenStreetMap, Vanilla CSS (Glassmorphism layout)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Security:** JSON Web Tokens (JWT) for session persistence, Bcryptjs for password hashing

---

## 📂 Project Structure

```
keralasafe/
  backend/
    config/           # Mongoose DB connection setup
    controllers/      # Auth, SOS, Camp, Alert, Volunteer handlers
    middleware/       # JWT auth token parsing & role checks
    models/           # Mongoose Schemas (User, SOS, Camp, Volunteer, Alert)
    routes/           # Express router endpoints mapping
    scripts/          # Database seeding script (seed.js)
    utils/            # Risk scoring calculator, mock notifier
    server.js         # Backend entry point
  frontend/
    public/           # index.html with Leaflet CDN links
    src/
      components/     # Navbar, Footer, ProtectedRoute, MapComponent
      context/        # Global AuthContext provider
      pages/          # Home, Login, Dashboards, SOS pages, Camp pages, Volunteers, MapView
      services/       # api.js axios backend connector client
      App.js          # App router controls
      index.js        # React DOM entry
      index.css       # Core stylesheet & styling design tokens
```

---

## 🔑 Seeded Demo Credentials

Run the database seed script to initialize these login credentials:

| Role | Email Login | Password | District |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@keralasafe.org` | `admin123` | Ernakulam |
| **Citizen** | `citizen@gmail.com` | `citizen123` | Wayanad |
| **Volunteer** | `volunteer@gmail.com` | `volunteer123` | Kozhikode |
| **Rescue Team** | `rescue@keralasafe.org` | `rescue123` | Idukki |

### Default Fire & Rescue Station Accounts

The default data catalog includes 103 Fire & Rescue Station accounts across all 14 Kerala districts.
Each account has the `Rescue Team` role and appears in the SOS dispatch assignment dropdown.

- Shared initial password: `rescue123`
- Standard email format: `rescue.<district>.<station>@keralasafe.org`
- Example: `rescue.wayanad.kalpetta@keralasafe.org`
- The Idukki station keeps the short demo login: `rescue@keralasafe.org`

To add or refresh only the default rescue stations without deleting existing application data:

```bash
cd backend
npm run sync:rescue-teams
```

---

## ⚙️ Setup & Installation

### Prerequisites
- **Node.js** (v16+)
- **MongoDB** running locally on standard port `27017`

### 1. Clone & Configure Backend
Navigate to the backend directory:
```bash
cd backend
```
Install node dependencies:
```bash
npm install
```
A `.env` and `.env.example` file have been pre-created. The default values connect to your local MongoDB instance:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/keralasafe
JWT_SECRET=keralasafe_super_secret_key_12345!
JWT_EXPIRES_IN=7d
```

### 2. Seed Database
Execute the database seed command to wipe and populate standard collections:
```bash
node scripts/seed.js
```
*(Or use `npm run seed`)*

### 3. Launch Backend Dev Server
```bash
npm run dev
```
The server will start on `http://localhost:5000` with the log:
`Server running in development mode on port 5000`
`MongoDB Connected: 127.0.0.1`

### 4. Configure & Launch Frontend
Open a new terminal window and navigate to the frontend directory:
```bash
cd ../frontend
```
Install node packages:
```bash
npm install
```
Start the frontend Vite development server:
```bash
npm start
```
The client will open on `http://localhost:3000` with proxy mapping requests to port 5000.

---

## 📡 API Routes Overview

### Auth Routes (`/api/auth`)
- `POST /register` - Register a Citizen or Volunteer.
- `POST /login` - Verify login credentials and retrieve JWT.
- `GET /me` - Fetch authenticated user details (private).

### User Routes (`/api/users`)
- `GET /` - Fetch lists of users filtered by role/district (Admin/Rescue Team).
- `GET /:id` - Get user profile details (private).
- `PUT /:id` - Edit user profile district, coordinates, and phone (private).

### SOS Routes (`/api/sos`)
- `POST /` - File emergency SOS rescue request (Citizen only).
- `GET /` - Retrieve all SOS requests (Admin/Rescue Team).
- `GET /my` - Retrieve logged-in citizen's SOS logs (Citizen).
- `GET /:id` - Fetch details for single SOS.
- `PUT /:id/status` - Transition status and edit control room notes (Admin/Rescue Team).
- `PUT /:id/assign` - Dispatch volunteer/rescue team to SOS coordinates (Admin/Rescue Team).
- `DELETE /:id` - Delete SOS request (Admin).

### Relief Camps Routes (`/api/camps`)
- `POST /` - Register relief camp (Admin).
- `GET /` - Browse relief camps list.
- `GET /:id` - Fetch single camp details.
- `PUT /:id` - Edit camp occupancy and facilities checklist (Admin).
- `DELETE /:id` - Remove relief camp (Admin).

### Volunteers Routes (`/api/volunteers`)
- `GET /` - Search volunteer base filterable by district and skill (Admin/Rescue Team).
- `GET /:id` - Retrieve volunteer profile details.
- `PUT /:id` - Update skills checkboxes and active availability status (Volunteer/Admin).

### Dashboard Routes (`/api/dashboard`)
- `GET /admin` - Aggregates system metrics counts, district-wise threat matrix, and recent SOS items (Admin/Rescue Team).

---

## 🔮 Future Roadmap

- **Live Weather Integration:** Fetch real-time weather alerts using OpenWeatherMap API and Indian Meteorological Department (IMD) feeds.
- **Paid Messaging API:** Implement Twilio API for sending real SMS messages, and WhatsApp Business API for rescue coordinate links.
- **AI Landslide Prediction:** Train models using rainfall levels and elevation slope vectors to output warnings before landslide events occur.
- **Malayalam Language Support:** Integrate i18n support to permit toggling dashboard labels between English and Malayalam.
- **Offline Emergency Mode:** Cache local relief camps and safety tip indexes in Service Workers (PWA) so citizens can search when cellular towers are down.
- **Government APIs Linkage:** Align coordinate databases directly with Kerala Fire & Rescue and NDMA databases.
- **Real-Time GPS Tracking:** Incorporate WebSockets (Socket.io) to track rescue boat positions relative to stranded citizens.
