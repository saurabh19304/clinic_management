# 🏥 Welldone Clinic Dashboard — Frontend README

> **Version:** 2.1 &nbsp;|&nbsp; **Framework:** React 18 &nbsp;|&nbsp; **UI Library:** Ant Design v5 &nbsp;|&nbsp; **Language:** JavaScript + TypeScript (mixed)

This README is the **single source of truth** for understanding the frontend codebase — architecture, data flow, styling system, routing, and how every layer connects.

---

## 📋 Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Getting Started](#2-getting-started)
3. [Project Structure](#3-project-structure)
4. [Application Boot Flow](#4-application-boot-flow)
5. [Authentication Flow](#5-authentication-flow)
6. [Routing System](#6-routing-system)
7. [Layout & Shell Architecture](#7-layout--shell-architecture)
8. [State Management (Contexts)](#8-state-management-contexts)
9. [Styling System](#9-styling-system)
10. [Component Architecture](#10-component-architecture)
11. [API Layer](#11-api-layer)
12. [Role-Based Access Control](#12-role-based-access-control)
13. [Key Feature Flows](#13-key-feature-flows)
14. [Adding New Features](#14-adding-new-features)
15. [Quick Reference](#15-quick-reference)

---

## 1. Tech Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| UI Framework | React | 18.x | Component rendering |
| UI Components | Ant Design (antd) | 5.x | Buttons, Tables, Modals, Forms |
| Icons | @ant-design/icons | 5.x | Icon set |
| Routing | React Router DOM | 6.x | Client-side routing |
| HTTP Client | Axios | 1.x | API requests |
| CSS | SCSS / Vanilla CSS | — | Styling |
| Charts | Highcharts | 11.x | Data visualization |
| Animations | Framer Motion | 12.x | UI animations |
| Date Handling | dayjs + moment | — | Date formatting & math |
| Rich Text Editor | TinyMCE | 4.x | Prescription text input |
| PDF Generation | jsPDF + html2pdf | — | Invoice, prescription PDFs |
| QR Code | qrcode.react | — | Patient/appointment QR |
| Auth | JWT (jwt-decode) | — | Token decode & expiry |
| State | React Context + useReducer | — | Global state |

---

## 2. Getting Started

### Prerequisites
- Node.js (check `.nvmrc` for correct version — `nvm use`)
- npm

### Install & Run

```bash
# Navigate to the frontend folder
cd CLINIC/clinic-dashboard-2.1

# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm start
```

The dev server proxies API calls to `https://apidemo.welldonehealth.in` (configured in `package.json` → `"proxy"`).

> To switch the API backend, edit `src/App/utils/apiConfig.js` and change `BASE_URL`.

### Build for Production

```bash
npm run build
```

---

## 3. Project Structure

```
clinic-dashboard-2.1/
├── public/                        # Static HTML template
├── src/
│   ├── index.js                   # ① Entry point — mounts React, wraps providers
│   ├── index.css                  # ② Global CSS reset
│   ├── App.css                    # Minor app-level styles
│   │
│   ├── context/                   # ③ Global state (React Context)
│   │   ├── auth-context.js        # Auth: token, currUser, login/logout
│   │   ├── data-context.js        # App data: selectedDoctor, selectedBranch, settings
│   │   ├── subscription-data-context.js  # Subscription plan info
│   │   ├── ProgressContext.js     # Global progress/loading bar
│   │   └── LoginContext.js        # Login step state
│   │
│   └── App/
│       ├── index.js               # ④ Router — all routes defined here
│       │
│       ├── assest/                # Static assets
│       │   ├── images/
│       │   ├── abhalogos/
│       │   └── css/               # ⑤ Styling system
│       │       ├── general.css    # Global utility classes
│       │       ├── style.scss     # App-wide SCSS
│       │       ├── mixins.scss    # SCSS variables & design tokens
│       │       └── antd/          # Ant Design overrides
│       │           ├── buttons.scss
│       │           ├── inputs.scss
│       │           └── tables.scss
│       │
│       ├── page/                  # ⑥ Full page components (33 pages)
│       │   ├── LoginPage/
│       │   ├── Dashboard/
│       │   ├── PatientProfile/
│       │   ├── PrescriptionModel/
│       │   ├── Billing/
│       │   ├── OPDRegister/
│       │   ├── Equeue/
│       │   ├── Config/            # Settings sub-pages
│       │   └── ...
│       │
│       ├── component/             # ⑦ Reusable UI components (27 folders)
│       │   ├── Layout/
│       │   │   └── DashboardLayout/  # App shell (sidebar + topbar + content)
│       │   │       ├── index.jsx
│       │   │       ├── Sidebar/
│       │   │       ├── Topbar/
│       │   │       ├── Footer/
│       │   │       └── EqueueModal/
│       │   ├── BackButton/
│       │   ├── AppointmentModal/
│       │   ├── PaymentModal/
│       │   ├── MedicalHistoryModal/
│       │   ├── VitalModal/
│       │   ├── UtilComponents/    # Tiny helpers: NotificationBell, OTPInput, etc.
│       │   └── ...
│       │
│       ├── components/            # ⑧ EMR-specific components
│       │   ├── EMR/
│       │   │   ├── EMRContainer.tsx   # EMR orchestrator
│       │   │   ├── Complaints/
│       │   │   ├── Diagnosis/
│       │   │   ├── Medicines/
│       │   │   ├── VitalSigns/
│       │   │   ├── MedicalHistory/
│       │   │   ├── DiagnosticTests/
│       │   │   ├── Findings/
│       │   │   ├── Followup/
│       │   │   ├── Investigation/
│       │   │   ├── Advice/
│       │   │   └── Summary/
│       │   └── common/
│       │       ├── ErrorBoundary.tsx
│       │       └── LoadingSpinner.tsx
│       │
│       ├── services/              # ⑨ API call functions
│       │   ├── complaints.js
│       │   ├── medicalHistoryService.js
│       │   ├── patientVitalsService.js
│       │   ├── prescriptionDraft.js
│       │   └── mock*Service.js    # Local mock data for dev/testing
│       │
│       └── utils/                 # ⑩ Utility functions & config
│           ├── apiConfig.js       # BASE_URL, WEB_SOCKET_URL
│           ├── axiosInterceptor.js  # JWT injection on every request
│           ├── PrivateRoutes.js   # Auth guard
│           ├── PublicRoutes.js    # Redirect if already logged in
│           ├── constants.js       # dateFilters, patientPrefixes, etc.
│           ├── timeProvider.js    # Centralized date/time logic
│           ├── generateInvoice.js # PDF invoice builder
│           ├── getTranslations.js # Multi-language support
│           └── calculate*.js      # BMI, BSA, eGFR, MELD calculators
```

---

## 4. Application Boot Flow

This is what happens from the moment the browser loads the app:

```mermaid
flowchart TD
    A["Browser loads index.html"] --> B["src/index.js mounts React via ReactDOM.createRoot"]
    B --> C["Wrap entire app in stacked providers"]
    subgraph Providers ["Context Providers Stack (Outermost &rarr; Innermost)"]
        C1["&lt;ProgressProvider&gt;<br>(Global progress / loading bar)"] -->
        C2["&lt;AuthProvider&gt;<br>(Reads token from cookie/localStorage)"] -->
        C3["&lt;DataProvider&gt;<br>(Reads selectedDoctor, selectedBranch, settings)"] -->
        C4["&lt;SubscriptionDataProvider&gt;<br>(Reads subscription plan details)"] -->
        C5["&lt;BrowserRouter&gt;<br>(React Router client routing)"] -->
        C6["&lt;App /&gt;<br>(src/App/index.js components)"]
    end
    C6 --> D["AuthProvider bootstraps"]
    D --> E{"Check JWT token"}
    E -->|Found in cookie or localStorage| F["Call GET /apiV1/current-user/ to validate"]
    E -->|Not found or expired| G["Clear credentials & remain unauthenticated"]
    F --> H["Set currUser & token in state"]
    H --> I["Set authInitialized = true"]
    G --> I
    I --> J["App renders routes array with Private/Public route guards"]
```

---

## 5. Authentication Flow

### Login

```mermaid
flowchart TD
    A["User submits LoginPage form"] --> B["loginHandler() in auth-context.js"]
    B --> C["POST /token/ { contact, password }"]
    C --> D["Receive { access: 'JWT_TOKEN' }"]
    D --> E["GET /apiV1/current-user/ (with JWT in headers)"]
    E --> F["Receive full user object"]
    F --> G["Store credentials & details in client storage"]
    subgraph Storage ["Credentials & Metadata Storage"]
        G --> G1["Cookie: 'token'"]
        G --> G2["localStorage: 'authToken', 'jwt_token'"]
        G --> G3["localStorage: 'user', 'selectedDoctor', 'selectedBranch'"]
        G --> G4["localStorage: 'fixedTokenExpiry' (Next 1:00 AM timestamp)"]
    end
    G --> H{"Check User Role"}
    H -->|Role 6 - Staff| I["Redirect to /pause-equeue"]
    H -->|Other Roles| J["Reload page: window.location.reload()"]
```

### Token Expiry

```mermaid
flowchart TD
    A["AuthProvider useEffect (Triggers on token change)"] --> B{"Check localStorage['fixedTokenExpiry']"}
    B -->|Passed / Expired| C["clearTokenAndRedirect()"]
    B -->|In Future| D["setTimeout(clearTokenAndRedirect, timeUntilExpiry)"]
    B -->|Not Set| E{"Check JWT exp Claim"}
    E -->|Expired| C
    E -->|Active| F["Wait for exp timeout"]
```

### Logout

```mermaid
flowchart TD
    A["logoutHandler()"] --> B["POST /apiV1/change-branch/ { current_branch: defaultBranch }"]
    B --> C["clearAuthState()"]
    subgraph Cleanup ["Auth State Cleanup"]
        C --> C1["setToken('')"]
        C --> C2["setCurrUser(null)"]
        C --> C3["localStorage.clear()"]
        C --> C4["Clear 'token' Cookie"]
    end
    C --> D["Redirect to /login via window.location.href"]
```

### Auth Guard (PrivateRoutes)

```mermaid
flowchart TD
    A["User requests protected route"] --> B{"authInitialized === false?"}
    B -->|Yes| C["Render &lt;Spin /&gt; (Loading screen)"]
    B -->|No| D{"Both token &amp; currUser exist?"}
    D -->|Yes| E["Render &lt;Outlet /&gt; (Allow access to page)"]
    D -->|No| F["Render &lt;Navigate to='/login' /&gt; (Redirect)"]
```

---

## 6. Routing System

All routes are declared in `src/App/index.js` in a single `routes` array:

```js
const routes = [
  { path: "/",              Component: lazy(() => import("./page/Dashboard/newDashboard2")), roles: [1,4,7,8] },
  { path: "/billing",       Component: lazy(() => import("./page/Billing")),                roles: [1,4,6,7,8] },
  { path: "/prescription",  Component: lazy(() => import("./page/PrescriptionModel")),      roles: [1,4,7,8] },
  // ... 30 more routes
]
```

### Route Tree

```mermaid
flowchart TD
    Routes["&lt;Routes&gt;"] --> Public["&lt;PublicRoutes&gt;<br>(Redirects to / if logged in)"]
    Routes --> Private["&lt;PrivateRoutes&gt;<br>(Auth check / redirects to /login)"]
    Routes --> CatchAll["* (Unmatched Paths) &rarr; &lt;NotFound&gt;"]

    subgraph PublicRoutes ["Public / Guest Area"]
        Public --> P1["/login &rarr; &lt;LoginPage&gt;"]
        Public --> P2["/code &rarr; &lt;ScanRedirect&gt;"]
        Public --> P3["/doctor/:slug &rarr; &lt;DoctorPublicProfile&gt;"]
        Public --> P4["/clinic/:slug &rarr; &lt;ClinicPublicProfile&gt;"]
        Public --> P5["/patient/:patientId &rarr; &lt;PatientPublicProfile&gt;"]
    end

    subgraph PrivateRoutes ["Private / Authenticated Area"]
        Private --> Shell["&lt;DashboardLayout&gt;<br>(App Shell)"]
        Shell --> R1["/ or /dashboard &rarr; &lt;Dashboard&gt;"]
        Shell --> R2["/patient-profile &rarr; &lt;PatientProfile&gt;"]
        Shell --> R3["/prescription &rarr; &lt;PrescriptionModel&gt;"]
        Shell --> R4["/billing &rarr; &lt;Billing&gt;"]
        Shell --> R5["/equeue &rarr; &lt;Equeue&gt;"]
        Shell --> R6["/opd-register &rarr; &lt;OPDRegister&gt;"]
        Shell --> R7["/config/* &rarr; Nested Settings pages"]
        Shell --> R8["... (All 33 role-gated pages)"]
    end
```

### Lazy Loading

Every page is **lazily loaded**:
```js
Component: lazy(() => import("./page/Dashboard/newDashboard2"))
```
Wrapped in `<Suspense fallback={<GlobalLoading />}>` — pages load on demand, reducing initial bundle size.

---

## 7. Layout & Shell Architecture

When a user is logged in and on a protected route, the app renders this shell:

```mermaid
flowchart TD
    Layout["&lt;DashboardLayout&gt;<br>(src/App/component/Layout/DashboardLayout/index.jsx)"]
    
    Layout --> Sidebar["&lt;Sidebar&gt;<br>(Left Navigation)"]
    Layout --> Topbar["&lt;Topbar&gt;<br>(Global Header)"]
    Layout --> Content["&lt;Content&gt;<br>(Main viewport)"]
    Layout --> ApptModal["&lt;AppointmentModal&gt;<br>(Global Overlay)"]
    Layout --> EqueueModal["&lt;EqueueModal&gt;<br>(Queue Management)"]

    Sidebar --> S1["index.js (Menu items)"]
    Sidebar --> S2["index.css (Styles)"]

    Content --> Outlet["&lt;Outlet /&gt;<br>(Renders Active Page Component)"]
```

### Special Case: Prescription Preview

When `/prescription` is open and `prescriptionPreviewActive === true`:
- Sidebar is **hidden**
- Layout becomes full-width, overflow locked
- `body` and `html` get `overflow: hidden`

### Responsive Layout

```
<MyDesktop>   (renders children only on ≥ 768px screens)
<MyMobile>    (renders children only on < 768px screens)
```
Located in `src/App/component/UtilComponents/MyDesktop.js` and `MyMobile.js`.

---

## 8. State Management (Contexts)

The app uses **React Context + useReducer** (no Redux). All providers are stacked in `src/index.js`.

### Context Stack (outer to inner)

```mermaid
flowchart TD
    Progress["&lt;ProgressProvider&gt;<br>(Global Progress Bar)"]
    Progress --> Auth["&lt;AuthProvider&gt;<br>(JWT &amp; User State)"]
    Auth --> Data["&lt;DataProvider&gt;<br>(Doctor, Branch &amp; Layout settings)"]
    Data --> Sub["&lt;SubscriptionDataProvider&gt;<br>(Plan &amp; Quota status)"]
```

---

### AuthContext — `src/context/auth-context.js`

**Hook:** `useAuth()`

| Property | Type | Description |
|----------|------|-------------|
| `token` | string | JWT access token |
| `currUser` | object | Logged-in user data from API |
| `authInitialized` | bool | Whether bootstrap check is done |
| `loginLoading` | bool | Loading state during login |
| `changePassword` | bool | Show change-password modal |
| `loginHandler(values)` | fn | Log in with contact + password |
| `logoutHandler()` | fn | Log out, clear storage |
| `otpHandler(token)` | fn | Log in via OTP token |
| `refetchCurrentUser()` | fn | Re-fetch and refresh user data |
| `changePasswordHandler()` | fn | Toggle password modal |

**currUser object shape:**
```js
{
  id, name, email, contact,
  roles: { id: 1|4|6|7|8, name: "..." },
  master_data: { id, ... },       // doctor info
  default_branch: { id, ... },    // default clinic branch
  service_charges: [ ... ]
}
```

---

### DataContext — `src/context/data-context.js`

**Hook:** `useData()`

Stores app-wide operational data (persisted to `localStorage`):

| Key | Description |
|-----|-------------|
| `selectedDoctor` | Currently selected doctor ID |
| `selectedDoctorDetails` | Full doctor object |
| `selectedBranch` | Currently selected branch ID |
| `selectedBranchDetails` | Full branch object |
| `settings` | Prescription settings (font, margins, layout) |
| `globalLoading` | Global spinner state |
| `openEqueueModal` | Whether queue modal is open |
| `openAppointmentModal` | Whether appointment modal is open |
| `prescriptionLayout` | Layout toggle (true = default) |
| `prescriptionPreviewActive` | Hides sidebar during prescription preview |
| `appointmentCounter` | Count of appointments |

**To update state from any component:**
```js
const { dispatch } = useData();

dispatch({
  type: "SET_STATE",
  payload: {
    key: "globalLoading",
    value: true,
    // skipPersist: true  ← add this to NOT save to localStorage
  }
});
```

---

### SubscriptionDataContext — `src/context/subscription-data-context.js`

**Hook:** `useSubscriptionData()`

| Property | Description |
|----------|-------------|
| `subscription` | Subscription plan array from `/apiV1/dashboard/` |
| `loading` | Fetch loading state |
| `fetchSubscriptionData({ doctor, branch })` | Fetch plan data |
| `isSubscriptionActive()` | Returns true/false |
| `getSubscriptionRemainingDays()` | Days until expiry |

---

### ProgressContext — `src/context/ProgressContext.js`

Used for a global progress bar at the top of the page during navigation.

---

## 9. Styling System

CSS is organized in **4 clear layers**:

### Layer 1 — Browser Reset
**File:** `src/index.css`
- Base resets, box-sizing, font normalization

### Layer 2 — Design Tokens (SCSS Variables)
**File:** `src/App/assest/css/mixins.scss`

```scss
// Key color variables
$primary:    var(--color-primary);   // #01549a (deep blue)
$blue-light: #42baf9;
$danger:     #f5222e;
$success:    #41b883;
$gray-1:     #f2f4f8;                // App background

// Shadows
$shadow:     0 0 40px -10px rgba(#141322, 0.2);
```

### Layer 3 — Global Utility Classes
**File:** `src/App/assest/css/general.css`

This is the **most important CSS file**. Imported in `src/App/index.js`.

| Class | Description |
|-------|-------------|
| `th-primary` | Text color: `#01549a` |
| `th-white` / `th-black` | Text colors |
| `th-bg-white` / `th-bg-primary` | Background colors |
| `th-btn-primary` | Custom yellow primary button |
| `th-btn-white` | White outlined button |
| `th-btn-black` | Black button |
| `th-pointer` | `cursor: pointer` |
| `th-flex-center` | Flexbox center (both axes) |
| `th-hidden-sm` | Hide on mobile (< 768px) |
| `th-hidden-lg` | Hide on desktop (> 991px) |
| `th-no-scroll` | Hide scrollbar |
| `th-container` | Padded container (8% horizontal padding) |
| `fadeIn` | Fade-in animation |

**CSS custom properties (`:root`):**
```css
:root {
  --color-primary: #01549a;
  --secondary-color: linear-gradient(to right, rgba(8,155,171,1), rgba(13,181,200,1));
}
```

### Layer 4 — Ant Design Overrides
**Files:** `src/App/assest/css/antd/`

| File | What it overrides |
|------|------------------|
| `buttons.scss` | `.ant-btn` hover/active/focus colors, primary button color, disabled state |
| `inputs.scss` | `.ant-input` focus states |
| `tables.scss` | `.ant-table` row styles |

### Layer 5 — Component-Scoped CSS
Each component may include its own CSS right next to the JSX:
```
Sidebar/
  ├── index.js       ← component
  └── index.css      ← styles only for this component
```

**Font:** The app uses **Poppins** (Google Fonts) globally:
```css
body {
  font-family: "Poppins", sans-serif;
}
```

---

## 10. Component Architecture

### Two Component Folders (Important!)

| Folder | Contents | When to use |
|--------|----------|-------------|
| `src/App/component/` | General UI — modals, layout, navigation | Non-EMR UI pieces |
| `src/App/components/` | EMR-specific — clinical sections | Inside prescription/EMR workflow |

### Component Pattern

Most components follow this pattern:
```
ComponentName/
  ├── index.jsx (or index.js / ComponentName.jsx)
  └── index.css   (optional — only if component has unique styles)
```

### Buttons

Buttons are **almost always** from Ant Design:

```jsx
import { Button } from "antd";

// Types: "primary" | "default" | "dashed" | "text" | "link"
<Button type="primary" onClick={handleSave}>Save</Button>
<Button type="default" danger onClick={handleDelete}>Delete</Button>
<Button loading={isLoading}>Submitting...</Button>
```

The custom `BackButton` component wraps antd Button:
```jsx
// src/App/component/BackButton/BackButton.jsx
import { Button } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";

<BackButton onClick={() => navigate(-1)} label="Go Back" />
```

### EMR Architecture (EMR Container)

The EMR (Electronic Medical Record) system is orchestrated by `EMRContainer.tsx`:

```mermaid
flowchart TD
    EMR["EMRContainer.tsx<br>(Coordinates prescription layout &amp; data loading)"]
    
    EMR --> C1["Complaints/<br>(Chief complaints)"]
    EMR --> C2["Diagnosis/<br>(ICD-10 classifications)"]
    EMR --> C3["Medicines/<br>(Rx drug catalog &amp; dosages)"]
    EMR --> C4["VitalSigns/<br>(Vitals: BP, pulse, temp, BMI)"]
    EMR --> C5["MedicalHistory/<br>(Pre-existing conditions)"]
    EMR --> C6["DiagnosticTests/<br>(Lab work orders)"]
    EMR --> C7["Findings/<br>(Clinical exam findings)"]
    EMR --> C8["Followup/<br>(Next visit schedule)"]
    EMR --> C9["Investigation/<br>(Investigation orders)"]
    EMR --> C10["Advice/<br>(Doctor instructions)"]
    EMR --> C11["Summary/<br>(Prescription PDF generation)"]
```

---

## 11. API Layer

### Base Configuration

```js
// src/App/utils/apiConfig.js
const BASE_URL = "https://staging-api.welldonehealth.in/"; // demo
// const BASE_URL = "https://api.welldonehealth.in/";  // production
```

`axios.defaults.baseURL = BASE_URL` is set in `src/App/index.js`.

### JWT Auto-Injection

`src/App/utils/axiosInterceptor.js` intercepts **every** outgoing request:

```js
axios.interceptors.request.use((config) => {
  const token = getCurrentToken(); // reads from cookie OR localStorage
  if (token) {
    config.headers.Authorization = `JWT ${token}`;
  }
  return config;
});
```

It also intercepts responses — logs 401/403 errors.

### Making API Calls (Pattern)

```js
import axios from "axios";

// Direct in a component (simple case):
const fetchData = async () => {
  const res = await axios.get("/apiV1/patients/", {
    params: { doctor: doctorId, branch: branchId }
  });
  setData(res.data);
};

// Via a service file (preferred for reusable calls):
// src/App/services/patientVitalsService.js
export const getPatientVitals = (patientId) =>
  axios.get(`/apiV1/vitals/${patientId}/`);
```

### Key API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/token/` | POST | Login — get JWT |
| `/apiV1/current-user/` | GET | Get logged-in user info |
| `/apiV1/change-branch/` | POST | Switch clinic branch |
| `/apiV1/master-settings/` | GET | Get prescription settings |
| `/apiV1/dashboard/` | GET | Get subscription/plan info |
| `/apiV1/vitals/` | GET/POST | Patient vitals |

### WebSocket

For real-time features (queue updates):
```js
// src/App/utils/wsManager.js
const WEB_SOCKET_URL = "wss://apidemo.welldonehealth.in/ws";
```

---

## 12. Role-Based Access Control

### User Roles

| Role ID | Role Name | Access |
|---------|-----------|--------|
| `1` | Admin | Full access |
| `4` | Doctor | Clinical + config |
| `6` | Staff | Limited (equeue, patient list) |
| `7` | Owner | Full access like admin |
| `8` | Manager | Full access like admin |

### How it Works

Each route in the `routes` array has a `roles` array:

```js
{ path: "/billing", roles: [1, 4, 6, 7, 8] }   // all roles
{ path: "/drug-list", roles: [1, 7, 8] }         // admin/owner/manager only
{ path: "/config/medicine", roles: [4, 7] }      // doctor/owner only
```

The router checks:
```jsx
roles?.includes(Number(currUserData?.roles?.id))
  ? <Component />
  : <NotFound />
```

If the user's role is not in the list, they see the **404 page** instead.

---

## 13. Key Feature Flows

### Flow A: Doctor Opens Prescription

```mermaid
sequenceDiagram
    autonumber
    actor Dr as Doctor
    participant EQ as Equeue Page
    participant PM as PrescriptionModel Page
    participant EMR as EMRContainer
    participant DL as DashboardLayout
    participant PDF as PDF Generator (generateInvoice.js)

    Dr->>EQ: Click patient in queue list
    EQ->>PM: Route to /prescription?patientId=...
    PM->>EMR: Mount EMR components
    EMR->>EMR: Load section details (Vitals, Complaints, etc.)
    Dr->>EMR: Edit clinical sections (Medicines, Diagnoses, Advice)
    Dr->>PM: Click "Preview"
    PM->>DL: Dispatch prescriptionPreviewActive = true
    DL->>DL: Hide sidebar, toggle full-width CSS styles
    Dr->>PM: Click "Print/Download"
    PM->>PDF: Construct and trigger PDF download/print
```

### Flow B: New Appointment

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Doctor/Staff)
    participant TB as Topbar Component
    participant DC as DataContext
    participant DL as DashboardLayout
    participant AM as AppointmentModal
    participant API as Backend API

    User->>TB: Click "New Appointment" button
    TB->>DC: Dispatch syncAppointmentModalState(true)
    DC->>DL: State change: openAppointmentModal = true
    DL->>AM: Render modal overlay
    User->>AM: Enter details & submit form
    AM->>API: POST /apiV1/appointments/
    API-->>AM: Return 201 Created
    AM->>DC: Close modal & increment appointmentCounter
```

### Flow C: Billing / Invoice

```mermaid
flowchart TD
    A["Navigate to /billing"] --> B["Fetch patient visit records from API"]
    B --> C["Select billing items & adjust quantities/prices"]
    C --> D["Click 'Generate Invoice'"]
    D --> E["generateInvoice.js executes jsPDF + autoTable"]
    E --> F["Browser triggers PDF download / printer print spool"]
```

### Flow D: Multi-Branch / Doctor Selection

```mermaid
flowchart TD
    A["Successful login & authentication"] --> B["Set selectedDoctor & selectedBranch from currUser.master_data"]
    B --> C["Persist details in localStorage and DataContext"]
    C --> D["Branch switch requested (Optional)"]
    D --> E["POST /apiV1/change-branch/"]
    E --> F["Update storage & state with new selections"]
    C --> G["Append selected doctor & branch IDs as API request params"]
    F --> G
```

---

## 14. Adding New Features

### Add a New Page

1. **Create the page component:**
   ```
   src/App/page/MyNewPage/
     ├── index.js
     └── MyNewPage.css  (optional)
   ```

2. **Register the route** in `src/App/index.js`:
   ```js
   {
     path: "/my-new-page",
     exact: true,
     Component: lazy(() => import("./page/MyNewPage")),
     roles: [1, 4, 7, 8],
   },
   ```

3. **Add navigation link** in `src/App/component/Layout/DashboardLayout/Sidebar/index.js`

### Add a New Reusable Component

```
src/App/component/MyComponent/
  ├── index.jsx         ← component code
  └── index.css         ← styles (only if needed)
```

### Make an API Call

```js
import axios from "axios";
import { useData } from "../../../context/data-context";

const { dataState } = useData();
const { selectedDoctor, selectedBranch } = dataState;

const fetchMyData = async () => {
  const res = await axios.get("/apiV1/my-endpoint/", {
    params: {
      doctor: selectedDoctor,
      branch: selectedBranch,
    }
  });
  return res.data;
};
```

### Use Global State

```js
// Read
const { dataState } = useData();
const { selectedDoctor } = dataState;

// Write
const { dispatch } = useData();
dispatch({
  type: "SET_STATE",
  payload: { key: "globalLoading", value: true }
});
```

---

## 15. Quick Reference

### Where is X?

| "Where is..." | Answer |
|--------------|--------|
| App entry point | `src/index.js` |
| All routes | `src/App/index.js` (lines 40–499) |
| Login logic | `src/context/auth-context.js` → `loginHandler()` |
| Logged-in user | `useAuth().currUser` |
| Selected doctor/branch | `useData().dataState.selectedDoctor` |
| Global loading spinner | `useData().dispatch({ type: "SET_STATE", payload: { key: "globalLoading", value: true } })` |
| Primary color | `--color-primary: #01549a` in `general.css` |
| Button CSS override | `src/App/assest/css/antd/buttons.scss` |
| App-wide utility classes | `src/App/assest/css/general.css` |
| SCSS variables/tokens | `src/App/assest/css/mixins.scss` |
| Sidebar | `src/App/component/Layout/DashboardLayout/Sidebar/` |
| Topbar | `src/App/component/Layout/DashboardLayout/Topbar/` |
| API base URL | `src/App/utils/apiConfig.js` |
| JWT token header | `src/App/utils/axiosInterceptor.js` |
| Route auth guard | `src/App/utils/PrivateRoutes.js` |
| Medical record (EMR) | `src/App/components/EMR/EMRContainer.tsx` |
| PDF generation | `src/App/utils/generateInvoice.js` |
| Date utilities | `src/App/utils/timeProvider.js` |
| Subscription plan | `useSubscriptionData().subscription` |

### CSS Class Cheatsheet

```html
<!-- Colors -->
<span class="th-primary">Blue text</span>
<div class="th-bg-primary">Blue background</div>
<span class="th-grey">Grey text</span>

<!-- Buttons -->
<button class="th-btn-primary">Primary Action</button>
<button class="th-btn-white">Secondary Action</button>
<button class="th-btn-black">Dark Action</button>

<!-- Layout -->
<div class="th-flex-center">Centered content</div>
<div class="th-container">Padded page container</div>
<div class="th-no-scroll">No scrollbar</div>

<!-- Responsive -->
<div class="th-hidden-sm">Desktop only</div>
<div class="th-hidden-lg">Mobile only</div>

<!-- Utilities -->
<div class="th-pointer">Clickable element</div>
<div class="fadeIn">Fade-in animation</div>
```

### Key localStorage Keys

| Key | What it stores |
|-----|---------------|
| `authToken` | JWT access token |
| `jwt_token` | JWT access token (alias) |
| `user` | Full currUser JSON |
| `selectedDoctor` | Doctor ID |
| `selectedDoctorDetails` | Full doctor object |
| `selectedBranch` | Branch ID |
| `selectedBranchDetails` | Full branch object |
| `settings` | Prescription layout settings |
| `fixedTokenExpiry` | Timestamp of next 1AM (session expiry) |

---

*Last updated: June 2026 — Welldone Clinic Dashboard v2.1*