# CampusX - Student Clubs & Events (Evaluation 3)

CampusX is a web app where Chitkara students can find clubs, join them, register for events,
rate events and collect participation certificates. Club admins manage their own events and the
super admin approves clubs and watches the analytics.

Built with **React (Vite)**, **React Router**, **Context API**, **Axios** and a **json-server REST API**.

---

## 1. How to run

You need Node.js (version 18 or newer).

```bash
npm install          # install everything
npm run seed         # makes server/db.json (the fake database) with fresh dates
npm run start:all    # starts the REST api (port 4000) and the website (port 5173) together
```

Open http://localhost:5173

Run `npm run seed` again before every demo, so there are always upcoming and past events.

Other commands

| Command | What it does |
|---|---|
| `npm run api` | only the REST api (http://localhost:4000) |
| `npm run dev` | only the website |
| `npm test` | runs all the tests (Vitest + React Testing Library) |
| `npm run build` | production build in the `dist` folder |
| `npm run preview` | opens the production build locally |

### Demo logins

| Role | Username | Password |
|---|---|---|
| Student | `aarav` | `student123` |
| Club Admin (Club Dhwani) | `dhwani` | `dhwani123` |
| Club Admin (Custody Club) | `custody` | `custody123` |
| Super Admin | `admin` | `@admin123` |

`aarav` already has upcoming tickets, a reminder, attended events, one certificate and
one feedback, so every student screen has some data.
Usernames are **not case sensitive** (`AARAV` and `aarav` both work).

---

## 2. What is new in Evaluation 3

### Event features
| Feature | Where to see it |
|---|---|
| Total club members | Club cards and the club page (`/clubs/:clubId`) |
| Seat availability (100 seats, 75 registered = 25 left) | Event cards, event page, `SeatMeter` component |
| Rating | Students rate an event after attending (`FeedbackForm`) |
| Written feedback | Same form. Shown on the event page |
| Admin can view feedback | Club admin: Feedback page. Super admin: All feedback |
| Event reminders | Bell icon in the navbar + "Event reminders" box on the student dashboard + "Remind me" button |
| Certificates | Student dashboard > Certificates (collect, view, print as PDF) |
| Participation history | Student dashboard > Participation history (attended / upcoming / missed) |

### Technical improvements
| Feature | How it is done |
|---|---|
| Lazy loading | Every page is loaded with `React.lazy` + `Suspense` (`App.jsx`). The certificate popup and the QR code library are also loaded only when needed |
| Debouncing | `hooks/useDebounce.js`. Used in event search (400ms), club search and user search |
| Form validation | `utils/validators.js` + `hooks/useForm.js`. Used in login, sign up, club form, event form, registration, feedback, announcements |

### Roles
| Role | What can he do |
|---|---|
| Student | Explore events, join clubs, register for events, collect certificates, see participation history, create a club request |
| Club Admin | Create / edit / delete events, manage registrations (mark attendance), publish announcements, read feedback |
| Super Admin | Manage users (change role, delete), approve clubs, see analytics, read all feedback |

When the super admin **approves a club**, the student who requested it automatically becomes the Club Admin of that club.

---

## 3. Login problem that was fixed

In Evaluation 2 sign up checked the username without caring about capital letters, but login
compared it exactly. So a student who signed up as `Shreem` could not log in as `shreem`
(on phones the keyboard makes the first letter capital, so it happened a lot).

Fix: the database now keeps a lowercase copy of the username (`usernameLower`) and login
searches with that (`api/index.js > findUserByUsername`). Also the old broken value saved in
the browser can not crash the app any more (`AuthContext.jsx > readSavedUser`).
There is a test for it in `src/test/auth.test.jsx` and `src/test/api.test.js`.

---

## 4. Folder structure

```
server/
  seed.js              makes db.json (users, clubs, events, registrations ...)
  seedData/            the club and event data from Evaluation 2
  db.json              the fake database used by json-server
src/
  main.jsx             starts the app, adds Router + Context providers
  App.jsx              all the routes (lazy loaded) and protected routes
  config.js            roles, dashboard links, constants
  api/
    client.js          axios object + get/post/put/remove helpers
    index.js           one function for each REST call (users, clubs, events ...)
    dashboards.js      calls many endpoints together (Promise.all) for dashboards
  context/
    AuthContext.jsx    logged in user, login, signup, logout
    ToastContext.jsx   small success / error messages
  hooks/
    useFetch.js        loading / error / data for any api call
    useDebounce.js     waits until the user stops typing
    useForm.js         controlled form + validation
  utils/               validators, dates, seats, stats, filters, reminders, email, ticket
  components/          reusable UI (EventCard, ClubCard, SeatMeter, StarRating, forms ...)
  pages/
    Home, Events, EventDetails, ClubDetails, CreateClub, NotFound
    student/           StudentOverview, ParticipationHistory, Certificates, MyClubs
    clubAdmin/         ClubAdminOverview, ManageEvents, ManageRegistrations, Announcements
    superAdmin/        Analytics, ApproveClubs, ManageUsers
    shared/            FeedbackPage (used by club admin and super admin)
  styles/app.css       styles of the new features (mobile first)
  test/                all the tests
```

---

## 5. REST API (json-server)

| Method | URL | Used for |
|---|---|---|
| GET | `/events?_expand=club&_embed=registrations&_embed=feedbacks` | event list with seats and ratings |
| GET | `/events?q=dj` | event search (debounced) |
| GET | `/events/:id` | event page |
| POST | `/events` | club admin creates an event |
| PUT | `/events/:id` | club admin edits an event |
| DELETE | `/events/:id` | club admin deletes an event |
| POST | `/registrations` | student registers (gets a ticket) |
| PUT | `/registrations/:id` | club admin marks attended |
| DELETE | `/registrations/:id` | club admin removes a registration |
| POST / DELETE | `/memberships` | student joins / leaves a club |
| POST | `/feedbacks` | rating + feedback |
| POST | `/certificates` | student collects a certificate |
| POST / DELETE | `/announcements` | club admin publishes / deletes |
| POST / DELETE | `/reminders` | "Remind me" button |
| GET / PUT / DELETE | `/users` | super admin manages users |
| POST / PUT | `/clubs` | club request, approve / reject |

Every page shows the 4 states of a request: **loading, success, empty and error** (`components/DataState.jsx`).

---

## 6. Rubric map (where to find each topic)

**HTML, CSS & JavaScript**
- Semantic HTML: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `form`, `label` in the components
- Flexbox and Grid: `styles/app.css` (dashboard layout, cards, forms, stats)
- Mobile first: `styles/app.css` starts with the phone layout, then `@media (min-width: ...)`
- ES6+: arrow functions, destructuring, spread / rest (`{ ...values, [name]: value }`), template strings, modules (`import` / `export`)
- Promises and async / await: `api/dashboards.js` (`Promise.all`), `RegisterBox.jsx`, `AuthContext.jsx`
- DOM and events: `NotificationBell.jsx` (click outside), `Events.jsx` ("/" key shortcut)

**React architecture**
- JSX + functional components + props: all files in `components/` and `pages/`
- `useState`: forms, tabs, modals everywhere
- `useEffect`: `useFetch`, `useDebounce`, `Navbar` scroll listener, toast timer
- `useRef`: focus the username box in `AuthModal`, focus search in `Events`, outside click in `NotificationBell`
- `useMemo`: filtered lists (`Events`, `Home`), analytics numbers (`Analytics`), context value
- `useCallback`: `showToast` in `ToastContext`, `reload` in `useFetch`
- `React.memo`: `EventCard`, `ClubCard`
- React Router: nested routes (`/student/*`, `/club-admin/*`, `/super-admin/*`), dynamic routes (`/events/:eventId`, `/clubs/:clubId`), protected routes
- Context API: `AuthContext`, `ToastContext`
- Controlled forms + validation: `useForm` + `validators.js`

**REST API**: `api/` folder, Axios, GET / POST / PUT / DELETE, async / await, loading / error / empty / success states

**Testing, quality and deployment**
- Unit tests: validators, seats, dates, stats, reminders, filters, hooks
- Integration tests: login, sign up, protected routes, events page, registration, feedback
- UI tests: `SeatMeter`, `StarRating`, `DataState`, `EventCard`
- Lazy loading, code splitting, memoization, production build with separate chunks (`vite.config.js`)
- Deployment: see `DEPLOYMENT.md`

---

## 7. Viva help (short answers)

**How does the app work?** React frontend -> Axios -> json-server REST API -> `db.json`.
Pages ask the API for data with `useFetch`, and show loading / error / empty / data.

**Why Context API?** The logged in user is needed in the navbar, routes and forms. Context gives it to every component without passing props through all levels.

**How is a seat count calculated?** The API gives every event with its registrations (`_embed`). `withEventStats` does `seatsLeft = seats - registrations.length`. Before saving a registration we ask the server again, so nobody can take a seat that is already gone.

**What is debouncing?** When the user types "dj" we do not call the API for "d" and then "dj". `useDebounce` waits 400ms after the last key and only then updates the value, so there is one request.

**How does login work?** `login()` in `AuthContext` finds the user by `usernameLower`, compares the password, saves the user (without password) in `localStorage` and redirects to the dashboard of his role. Passwords are plain text only because this is a college project with a fake backend. A real backend must hash them.

**How are the routes protected?** `ProtectedRoute` checks `user.role` and renders the nested route with `<Outlet />`, otherwise shows a message.

**What is lazy loading?** `React.lazy(() => import("./pages/Home"))`. The code of a page is downloaded only when the user opens it, so the first load is smaller.
