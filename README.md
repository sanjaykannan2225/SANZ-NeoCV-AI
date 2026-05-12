# SANZ NeoCV AI
### *Analyze. Improve. Get Hired.*

> AI-Powered Resume Analyzer and ATS Score Checker with a Cyberpunk Neon UI

---

## 🚀 Overview

**SANZ NeoCV AI** is a full-stack web application that lets users upload their resumes and receive:

- **AI Skill Extraction** — Detects 100+ technical and soft skills
- **ATS Score** — Rates the resume on a 0–100 scale against real ATS criteria
- **Gap Analysis** — Shows missing skills for a chosen target job role
- **AI Suggestions** — Actionable improvement recommendations
- **Visual Dashboard** — Animated charts, neon score ring, and skill tags
- **Resume History** — Stores all past analyses in MongoDB

---

## 🎨 Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | HTML · CSS · Vanilla JavaScript         |
| Backend   | Node.js · Express.js                    |
| Database  | MongoDB Atlas (Mongoose)                |
| Auth      | JWT · bcryptjs                          |
| Upload    | Multer                                  |
| PDF Parse | pdf-parse                               |
| Charts    | Chart.js (CDN)                          |
| Particles | Custom Canvas particle engine           |

---

## 📁 Project Structure

```
SANZ-NeoCV-AI/
│
├── frontend/
│   ├── index.html          ← Landing page
│   ├── login.html          ← Login page
│   ├── register.html       ← Register page
│   ├── dashboard.html      ← Main dashboard
│   ├── upload.html         ← Resume upload page
│   ├── result.html         ← Analysis result page
│   │
│   ├── css/
│   │   ├── style.css       ← Global / Landing page styles
│   │   ├── dashboard.css   ← Dashboard + Upload + Result styles
│   │   ├── auth.css        ← Login / Register styles
│   │   └── responsive.css  ← Mobile responsive overrides
│   │
│   ├── js/
│   │   ├── main.js         ← Landing page interactions
│   │   ├── auth.js         ← Login / Register logic
│   │   ├── dashboard.js    ← Dashboard rendering + Charts
│   │   ├── upload.js       ← File upload + local analysis
│   │   ├── result.js       ← Result page rendering
│   │   └── particles.js    ← Canvas particle animation
│   │
│   └── assets/             ← Icons / logo / images
│
├── backend/
│   ├── server.js           ← Express app entry point
│   │
│   ├── config/
│   │   └── db.js           ← MongoDB Atlas connection
│   │
│   ├── models/
│   │   ├── User.js         ← User schema (name, email, password)
│   │   └── Resume.js       ← Resume schema (skills, score, etc.)
│   │
│   ├── routes/
│   │   ├── authRoutes.js     ← /api/register, /api/login, /api/me
│   │   ├── uploadRoutes.js   ← /api/upload
│   │   └── analysisRoutes.js ← /api/analyze, /api/history
│   │
│   ├── controllers/
│   │   ├── authController.js     ← Register + Login + JWT
│   │   ├── uploadController.js   ← Multer + pdf-parse
│   │   └── analysisController.js ← ATS scoring + suggestions
│   │
│   ├── middleware/
│   │   └── authMiddleware.js  ← JWT verification
│   │
│   ├── utils/
│   │   ├── skillExtractor.js ← 100+ skill detection engine
│   │   └── atsCalculator.js  ← ATS score + suggestion generator
│   │
│   ├── uploads/              ← Uploaded PDF files (gitignored)
│   └── .env.example          ← Environment variable template
│
├── package.json
├── .gitignore
└── README.md
```

---

## ⚙️ Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/yourname/sanz-neocv-ai.git
cd sanz-neocv-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and fill in:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/neocvai
JWT_SECRET=your_super_secret_key_here_at_least_64_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

**Get your MongoDB URI:**
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster
3. Click **Connect → Drivers**
4. Copy the connection string

### 4. Run the backend server

```bash
# Development (auto-restarts on changes)
npm run dev

# Production
npm start
```

Server starts at: `http://localhost:5000`

### 5. Open the frontend

Since the frontend is plain HTML/CSS/JS, just open `frontend/index.html` in your browser — or serve it with any static server:

```bash
# Using VS Code Live Server extension (recommended)
# OR using npx:
npx serve frontend
```

---

## 🔌 API Endpoints

| Method | Endpoint             | Auth     | Description                        |
|--------|----------------------|----------|------------------------------------|
| POST   | `/api/register`      | Public   | Create a new user account          |
| POST   | `/api/login`         | Public   | Login and get JWT token            |
| GET    | `/api/me`            | Private  | Get logged-in user profile         |
| POST   | `/api/upload`        | Optional | Upload PDF resume, extract text    |
| DELETE | `/api/upload/:id`    | Private  | Delete a resume                    |
| POST   | `/api/analyze`       | Optional | Analyze resume by ID               |
| POST   | `/api/analyze/text`  | Optional | Analyze raw pasted text            |
| GET    | `/api/history`       | Private  | Get user's analysis history        |
| GET    | `/api/result/:id`    | Private  | Get a specific result              |
| GET    | `/api/health`        | Public   | Server health check                |

---

## 📊 ATS Score Breakdown

| Category    | Max Points | What It Checks                              |
|-------------|------------|---------------------------------------------|
| Skills      | 40         | Detected skills vs. required for target role|
| Experience  | 20         | Experience section, quantified achievements |
| Projects    | 20         | Projects section, GitHub links              |
| Education   | 10         | Degree, institution, GPA                    |
| Keywords    | 10         | Action verbs and ATS power keywords         |
| **Total**   | **100**    |                                             |

**Score Interpretation:**

| Score   | Grade     |
|---------|-----------|
| 90–100  | 🏆 Excellent |
| 75–89   | ✅ Good     |
| 60–74   | 📈 Average  |
| 0–59    | ⚠ Needs Work |

---

## 🌐 Demo Mode (No Backend)

The frontend works fully offline / without the backend:

- Upload a PDF → text extracted client-side
- Skills detected locally in JavaScript
- ATS score calculated in the browser
- Results stored in `localStorage`
- All pages work without a server

To connect the real backend, just ensure `npm run dev` is running and the `API_BASE` in JS files points to `http://localhost:5000/api`.

---

## 🔐 Security Features

- Passwords hashed with **bcryptjs** (12 salt rounds)
- JWT tokens expire in **7 days**
- PDF file size capped at **5 MB**
- PDF-only upload filter (MIME type + extension check)
- Ownership checks on all private resources
- CORS configured for frontend origin

---

## 🎨 Design System

| Token        | Value      |
|--------------|------------|
| Background   | `#050505`  |
| Card BG      | `#0d0d0d`  |
| Neon Green   | `#00ff88`  |
| Neon Blue    | `#00ccff`  |
| Text         | `#ffffff`  |
| Muted Text   | `#888888`  |
| Warning      | `#ff4444`  |
| Font Heading | Orbitron   |
| Font Mono    | Share Tech Mono |
| Font Body    | Inter      |

---

## 📦 Dependencies

```json
{
  "bcryptjs":     "Password hashing",
  "cors":         "Cross-origin resource sharing",
  "dotenv":       "Environment variable loading",
  "express":      "Web framework",
  "jsonwebtoken": "JWT auth tokens",
  "mongoose":     "MongoDB ODM",
  "multer":       "File upload middleware",
  "pdf-parse":    "PDF text extraction"
}
```

---

## 🧑‍💻 Author

Built with ❤️ by **SANZ NeoCV AI Team**

---

## 📄 License

MIT License — free for personal and commercial use.
