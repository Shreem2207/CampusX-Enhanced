import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AuthModal from "./components/AuthModal";
import PageLoader from "./components/PageLoader";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import { useAuth } from "./context/AuthContext";
import { ROLES } from "./config";

// Lazy loading: each page is a separate file which is downloaded
// only when the user opens that page (code splitting).
const Home = lazy(() => import("./pages/Home"));
const Events = lazy(() => import("./pages/Events"));
const EventDetails = lazy(() => import("./pages/EventDetails"));
const ClubDetails = lazy(() => import("./pages/ClubDetails"));
const CreateClub = lazy(() => import("./pages/CreateClub"));
const NotFound = lazy(() => import("./pages/NotFound"));

const StudentOverview = lazy(() => import("./pages/student/StudentOverview"));
const ParticipationHistory = lazy(() => import("./pages/student/ParticipationHistory"));
const Certificates = lazy(() => import("./pages/student/Certificates"));
const MyClubs = lazy(() => import("./pages/student/MyClubs"));

const ClubAdminOverview = lazy(() => import("./pages/clubAdmin/ClubAdminOverview"));
const ManageEvents = lazy(() => import("./pages/clubAdmin/ManageEvents"));
const ManageRegistrations = lazy(() => import("./pages/clubAdmin/ManageRegistrations"));
const Announcements = lazy(() => import("./pages/clubAdmin/Announcements"));
const ClubAdminFeedback = lazy(() => import("./pages/clubAdmin/ClubAdminFeedback"));

const Analytics = lazy(() => import("./pages/superAdmin/Analytics"));
const ApproveClubs = lazy(() => import("./pages/superAdmin/ApproveClubs"));
const ManageUsers = lazy(() => import("./pages/superAdmin/ManageUsers"));
const AllFeedback = lazy(() => import("./pages/superAdmin/AllFeedback"));

function App() {
  const location = useLocation();
  const { loginOpen } = useAuth();

  // go to the top when the page changes
  useEffect(() => {
    if (location.state?.scrollTo) return;
    window.scrollTo(0, 0);
  }, [location.pathname, location.state]);

  return (
    <>
      <Navbar />

      <main style={{ flex: 1 }}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* public pages */}
            <Route path="/" element={<Home />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:eventId" element={<EventDetails />} />
            <Route path="/clubs/:clubId" element={<ClubDetails />} />

            {/* student only */}
            <Route element={<ProtectedRoute roles={[ROLES.student]} />}>
              <Route path="/create-club" element={<CreateClub />} />
              <Route path="/student" element={<DashboardLayout role={ROLES.student} />}>
                <Route index element={<StudentOverview />} />
                <Route path="history" element={<ParticipationHistory />} />
                <Route path="certificates" element={<Certificates />} />
                <Route path="clubs" element={<MyClubs />} />
              </Route>
            </Route>

            {/* club admin only */}
            <Route element={<ProtectedRoute roles={[ROLES.clubAdmin]} />}>
              <Route path="/club-admin" element={<DashboardLayout role={ROLES.clubAdmin} />}>
                <Route index element={<ClubAdminOverview />} />
                <Route path="events" element={<ManageEvents />} />
                <Route path="registrations" element={<ManageRegistrations />} />
                <Route path="announcements" element={<Announcements />} />
                <Route path="feedback" element={<ClubAdminFeedback />} />
              </Route>
            </Route>

            {/* super admin only */}
            <Route element={<ProtectedRoute roles={[ROLES.superAdmin]} />}>
              <Route path="/super-admin" element={<DashboardLayout role={ROLES.superAdmin} />}>
                <Route index element={<Analytics />} />
                <Route path="clubs" element={<ApproveClubs />} />
                <Route path="users" element={<ManageUsers />} />
                <Route path="feedback" element={<AllFeedback />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />

      {/* the login popup is only on the screen when loginOpen is true */}
      {loginOpen && <AuthModal />}
    </>
  );
}

export default App;
