## UI Audit Note — Week 7 (Milestone 2)
**Project:** SynQ  
**Role:** Product & UI/UX Lead (@Sohila)  
**Scope:** Comparing current frontend UI against `SynQ REST API Contract (v1.0)` and `services/apiService.js`

---

### 1. Checked Frontend Files
- `index.html` (Team Contribution Hub — **Complete for Week 6**)
- `workspace.html` (Workspace Dashboard — scaffold)
- `task-details.html` (Task Details & Evidence — scaffold)
- `styles.css` (Responsive layout, cards, UI states)
- `app.js` (Initialization scaffold)
- `services/apiService.js` (API integration layer)

---

### 2. What Is Already Implemented (`index.html` & `styles.css`)
- Responsive **Project Card** (`#projects-container`) and **Task List** (`#tasks-container`).
- Full UI state handling aligned with API Contract Section 12 guidelines:
  - **Loading state** (`#loading-state`, `role="status"`).
  - **Error alert** (`#error-state`, `role="alert"`, `#error-message`, `#retry-btn`).
  - **Empty state** (`#empty-state`, `#add-first-btn`).

---

### 3. Missing Forms & Inputs (Compared to API Contract)
No `<form>` elements or data-entry `<input>` fields are implemented yet in the frontend pages. The following inputs are required to match the backend API endpoints:

#### A. Authentication (`POST /api/auth/register` & `POST /api/auth/login`)
- **Register:** `name` (2–100 chars), `email` (valid email), `password` (8–128 chars).
- **Login:** `email`, `password` (non-empty, max 128 chars).

#### B. Projects (`POST /api/projects` & `POST /api/projects/join`)
- **Create Project:** `name`, `description`, `goal`, `deadline` (`YYYY-MM-DD`).
- **Join Project:** `joinCode` (6–10 uppercase letters or digits).

#### C. Tasks (`POST /api/projects/:projectId/tasks` & `PATCH /api/tasks/:id`)
- **Create Task:** `title`, `description`, `assignedTo` (positive integer / member selector), `deadline` (`YYYY-MM-DD`).
- **Update Task Status:** `status` selector (`todo`, `in-progress`, `review`, `done`).

#### D. Evidence Submission (`POST /api/tasks/:taskId/evidence`) — *`task-details.html`*
- **Link Submission:** `type` (`link`), `title`, `url`, `description` (optional).
- **File Submission:** `type` (`file`), `title`, `file` (file upload input), `description` (optional).

#### E. Reviews (`POST /api/evidence/:evidenceId/reviews`)
- `decision` (`approved` or `revision-required`).
- `feedback` (optional for `approved`, required non-blank for `revision-required`, max 2000 chars).

---

### 4. Validation, Integration & UI Notes
- **Task Priority Mismatch:** The UI task rows in `index.html` currently display a priority tag (`HIGH`/`MEDIUM`), which is not yet present in the `POST /api/projects/:projectId/tasks` contract payload. Coordinate with **@Rahma** (Backend) to confirm whether `priority` should be added to the API contract or kept UI-only.
- **Validation Attributes:** Once forms are built, include HTML5 validation (`required`, `type="email"`, `type="url"`, `type="date"`, `minlength`/`maxlength`, `pattern`) and inline error message containers matching `{ error: { code, message } }`.
- **Minor CSS Fix:** Verify the first selector in `styles.css` uses `*` (universal selector) instead of `-` for the CSS reset.
- **API Base URL (`services/apiService.js`):** Currently set to `"/api"`; coordinate with **@Jana Farid** to update it to `"http://localhost:5000/api"` and add the `GET /api/health` check.

---

### 5. Recommended Next Steps
- Coordinate with **@Jana Farid** (Frontend State & Logic) to connect `#loading-state`, `#error-state`, `#error-message`, `#retry-btn`, and `#empty-state` in `index.html` directly to `apiService.js`.
- Prioritize building the **Evidence Submission Form** (`task-details.html`) and **Create Project/Task Forms** (`workspace.html`) using the exact camelCase field names defined in the API Contract.