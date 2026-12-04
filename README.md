# CodeArena (Frontend)

The React + Vite frontend for **CodeArena**, an online coding practice and automated judge platform. Users can register/log in, browse coding problems, write solutions in a Monaco code editor across **Java**, **Python**, and **C++**, and inspect live execution verdicts and test-case failure details.

- **Backend Repository**: [AtharvaMa/CodeArena](https://github.com/AtharvaMa/CodeArena)

---

## Features

- **Authentication Flow** — Register and log in with JWT tokens persisted in `localStorage` and attached automatically via Axios interceptors.
- **Problems Catalog** — Browse available coding challenges with difficulty badges (`Easy`, `Medium`, `Hard`) and complexity metadata.
- **Interactive Code Editor** — Built-in **Monaco Editor** (`@monaco-editor/react`) with syntax highlighting and automatic language-specific boilerplate loading from the backend.
- **Multi-Language Switching** — Switch seamlessly between Java, Python, and C++ on any problem.
- **Detailed Verdict Feedback** — Displays submission verdicts (`PASSED`, `FAILED`, `TLE`, `MLE`, `CE`), failed test case index, actual vs. expected output, and compiler/runtime error messages.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 |
| Build Tool | Vite 7 |
| Routing | React Router DOM 7 |
| Code Editor | Monaco Editor (`@monaco-editor/react`) |
| HTTP Client | Axios |
| Styling | Tailwind CSS v4 + Custom CSS |

---

## Project Structure

```text
codearena-frontend/
├── src/
│   ├── api/
│   │   ├── api.js                 # Axios instance with JWT request & 401 response interceptors
│   │   ├── authService.js         # Login / register API calls
│   │   ├── problemService.js      # Fetch problems and problem details
│   │   └── submissionService.js   # Submit code for execution
│   ├── components/
│   │   └── Navbar.jsx             # Top navigation bar
│   ├── context/
│   │   └── AuthContext.jsx        # Global authentication state
│   ├── pages/
│   │   ├── LoginPage.jsx          # /login
│   │   ├── RegisterPage.jsx       # /register
│   │   ├── ProblemsPage.jsx       # /problems
│   │   └── ProblemDetailPage.jsx  # /problems/:id (Editor + submission results)
│   ├── App.jsx                    # Route definitions
│   └── main.jsx
├── vite.config.js                 # Proxies /api -> http://localhost:8080
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- Running **CodeArena Backend** at `http://localhost:8080` ([AtharvaMa/CodeArena](https://github.com/AtharvaMa/CodeArena))

### Installation & Development

```bash
git clone https://github.com/AtharvaMa/codearena-frontend.git
cd codearena-frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. All `/api/*` requests are proxied to `http://localhost:8080` via `vite.config.js`.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

---

## Author

**Atharva Ma** — [@AtharvaMa](https://github.com/AtharvaMa)
