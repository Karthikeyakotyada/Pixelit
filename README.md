# 🚀 Pixelit — Event Registration & Seat Reservation Platform

Pixelit is a modern, high-performance web application for event registration, seat management, payment verification, and participant pass generation.

---

## ✨ Key Features

- ⏱️ **5-Minute Seat Lock & Concurrency Control**
  - Temporary 5-minute seat reservations (`RESERVED`) in MongoDB to prevent double-booking.
  - Strict server-side expiration checks ensuring abandoned seats become available automatically.
  - Concurrency-safe MongoDB atomic document locks (`$expr` capacity checks).

- 💳 **UPI Payment Workflow & Verification**
  - Seamless QR code integration and 12-digit UTR submission with payment screenshot proof uploads to Cloudinary.
  - Payment proof resubmission flow for rejected registrations.

- 🔍 **Participant Status Lookup & Event Passes**
  - Participant-facing lookup (`/verify-status`) returning submitted registrations (`PENDING_REVIEW`, `APPROVED`, `REJECTED`).
  - Temporary seat holds remain strictly invisible to status checks.
  - Printable official event passes with QR code verification and WhatsApp communication group links.

- 📊 **Admin Management Dashboard**
  - Manage event capacity, fee limits, and registration modes (Solo & Team).
  - Real-time analytics, status filtering (`PENDING`, `VERIFIED`, `REJECTED`, `RESERVED`), and Excel export capabilities.

---

## 📁 Repository Structure

```text
Pixelit/
├── client/                     # Frontend Application (React + Vite + Tailwind CSS)
│   ├── src/                    # Components, Pages & Services
│   │   ├── components/         # Reusable UI Components & Slips
│   │   ├── pages/              # Register, VerifyStatus, Admin Pages
│   │   └── services/           # API Axios Services
│   ├── public/                 # Static Assets
│   └── vercel.json             # Vercel Deployment Configuration
│
├── server/                     # Backend API (Node.js + Express + MongoDB)
│   ├── config/                 # Cloudinary & Database Setup
│   ├── controllers/            # Business Logic & Controllers
│   ├── middleware/             # Rate Limiter & Multer Upload Middleware
│   ├── models/                 # Mongoose Data Models (Registration, EventSettings)
│   └── routes/                 # Express API Endpoint Routes
│
└── README.md                   # Project Documentation
```

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons, Axios
- **Backend**: Node.js, Express 5, Mongoose / MongoDB Atlas
- **Storage & Services**: Cloudinary (Image Hosting), ExcelJS (Data Export)

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18+ installed
- **MongoDB**: MongoDB Atlas URI
- **Cloudinary**: Cloudinary Cloud Name, API Key, and Secret

### 2. Backend Setup
```bash
cd server
npm install
npm run dev
```
*Server runs at `http://localhost:5000`.*

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
*Client runs at `http://localhost:5173`.*

---

## ⚙️ Environment Variables

Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/pixelit
JWT_SECRET=your_jwt_secret_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🌐 Deployment

- **Frontend**: Deploy on [Vercel](https://vercel.com). Set the **Root Directory** to `client/`.
- **Backend**: Deploy on [Render](https://render.com) or any Node.js hosting platform using `npm start` in `server/`.
