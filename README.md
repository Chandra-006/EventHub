# EventHub – Event Management & Registration Platform

EventHub is a full-stack event management and registration platform that allows organizations to create, publish, and manage events. Participants can register through public event pages, receive QR-based tickets, and check in at events using a QR scanner.

The platform provides organizations with tools to manage events, customize landing pages, build dynamic registration forms, track participants, and monitor event performance.

## Features

### 1. Organization Authentication
- Organization registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and APIs.
- Organization-specific data access.

### 2. Dashboard
- Overview of organization events.
- Total events and published events.
- Recent events overview.

### 3. Event Management
- Create new events.
- Edit existing events.
- Publish and close events.
- Delete events.
- Configure event title, description, category, date, time, venue, and organizer details.
- Manage ticket categories and ticket capacity.

### 4. Landing Page Builder
- Create customized public event pages.
- Add sections such as:
  - About
  - Schedule
  - Speakers
  - Sponsors
  - Venue
  - FAQs
  - Contact
  - Custom sections
- Reorder, hide, show, and remove sections.
- Customize the primary theme color.
- Preview event landing pages.

### 5. Dynamic Registration Form Builder
- Create customized registration forms.
- Default fields: Full Name, Email, and Phone.
- Add custom registration fields.
- Supported field types:
  - Text
  - Textarea
  - Email
  - Phone
  - Number
  - Date
  - Dropdown
  - Radio
  - Checkbox
- Configure required fields and field options.
- Edit registration forms for existing events.

### 6. Public Event Registration
- Public event pages accessible through unique URLs.
- Participants can view event information.
- Dynamic registration form.
- Ticket category selection.
- Registration deadline validation.
- Ticket capacity validation.
- Registration confirmation.
- QR ticket generation.

### 7. Participant Management
- View registered participants.
- Search by name, email, phone, and registration ID.
- Filter participants by ticket category.
- View participant details.
- Export participant information as CSV.

### 8. QR Ticket and Check-in
- Generate unique QR tickets for participants.
- Scan tickets using the device camera.
- Verify tickets through the backend.
- Automatically mark participants as checked in.
- Prevent duplicate check-ins.
- Display participant and registration details after successful verification.

### 9. Organization Settings
- View and update organization profile.
- Update organization name, contact information, and description.
- Change account password.
- Validate current and new passwords.

### 10. Event Analytics
- Total events.
- Total registrations.
- Successful check-ins.
- Total ticket capacity.
- Ticket capacity utilization.
- Attendance percentage.
- Event-wise registration and check-in statistics.
- Ticket category statistics.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript (ES6+)
- Tailwind CSS v4
- React Router DOM
- Axios
- Lucide React
- React QR Code
- QRCode
- HTML5 QR Code

### Backend
- Node.js
- Express.js
- JavaScript
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Helmet
- CORS

### Development Tools
- Visual Studio Code
- MongoDB Compass
- Postman
- Git
- GitHub
- npm

## Project Structure

```text
EventHub/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Sidebar.jsx
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CreateEvent.jsx
│   │   │   ├── EditEvent.jsx
│   │   │   ├── Events.jsx
│   │   │   ├── PublicEvent.jsx
│   │   │   ├── Participants.jsx
│   │   │   ├── QRScanner.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Settings.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── organizationController.js
│   │   ├── eventController.js
│   │   └── participantController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── Organization.js
│   │   ├── Event.js
│   │   └── Participant.js
│   │
│   ├── routes/
│   │   ├── organizationRoutes.js
│   │   ├── eventRoutes.js
│   │   └── participantRoutes.js
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Community Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Chandra-006/EventHub.git

cd EventHub
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

Add the following configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventhub
JWT_SECRET=your_private_jwt_secret
```

Use a strong private JWT secret. Do not commit the actual `.env` file.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Endpoints

Base URL:

```text
http://localhost:5000/api
```

### Organization APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/organizations/register` | Register organization |
| POST | `/organizations/login` | Organization login |
| GET | `/organizations/profile` | Get organization profile |
| PUT | `/organizations/profile` | Update organization profile |
| PATCH | `/organizations/change-password` | Change password |

### Event APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/events` | Create event |
| GET | `/events` | Get organization's events |
| GET | `/events/:id` | Get event details |
| PUT | `/events/:id` | Update event |
| PATCH | `/events/:id/status` | Update event status |
| DELETE | `/events/:id` | Delete event |

### Participant APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/participants/public/:slug` | Get public event |
| POST | `/participants/public/:slug/register` | Register participant |
| GET | `/participants/event/:eventId` | Get event participants |
| POST | `/participants/verify-ticket` | Verify QR ticket and check in |

Protected endpoints require a valid JWT bearer token.

## Database Models

EventHub uses MongoDB with Mongoose.

### Organization
Stores:
- Organization name
- Email
- Phone
- Hashed password
- Description
- Logo

### Event
Stores:
- Organization reference
- Event details
- Event date and time
- Venue
- Event status
- Landing page configuration
- Dynamic registration fields
- Ticket categories and capacity

### Participant
Stores:
- Event reference
- Organization reference
- Registration ID
- Unique ticket token
- Ticket category
- Registration responses
- Check-in status
- Check-in timestamp

## Security and Data Isolation

- Passwords are hashed using bcryptjs.
- JWT authentication protects organization APIs.
- Protected frontend routes prevent unauthenticated access.
- Backend queries use the authenticated organization ID to isolate organization data.
- Participants are associated with their event and organization.
- QR check-in validates ticket tokens against the authenticated organization.
- Helmet is used for HTTP security headers.

## Testing Performed

The following functionality has been implemented and tested during development:

- Organization registration and login.
- JWT authentication and protected API access.
- Organization profile updates and password changes.
- Event creation, editing, publishing, and deletion.
- Organization-level event data isolation.
- Public event registration.
- Dynamic registration field validation.
- Participant listing, filtering, and CSV export.
- QR ticket generation.
- QR scanning and successful check-in.
- Duplicate QR check-in prevention.

The analytics page has been implemented; its complete end-to-end verification is still to be confirmed.

## Environment Variables

Create `backend/.env.example` with:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventhub
JWT_SECRET=replace_with_your_secret
```

Never upload real credentials, JWT secrets, or private environment files to GitHub.

## Known Limitations and Future Improvements

- Improve ticket capacity handling for simultaneous registrations using atomic database updates.
- Add automated backend and frontend tests.
- Add advanced analytics and date-based reporting.
- Add pagination for large participant lists.
- Improve production deployment configuration.
- Add automated email notifications for registrations and tickets.
- Add more landing page templates.

## Author

**Chandrashekar R**

GitHub: https://github.com/Chandra-006

## Project

**EventHub – Event Management & Registration Platform**

Developed using React.js, Node.js, Express.js, and MongoDB.
