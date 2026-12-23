// Settings used in many places of the project

// where our json-server (fake REST api) is running
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const ALLOWED_DOMAIN = "@chitkara.edu.in";
export const ADMIN_EMAIL = "admin@chitkara.edu.in";

export const EMAILJS = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};

// the 3 roles of our app
export const ROLES = {
  student: "student",
  clubAdmin: "clubAdmin",
  superAdmin: "superAdmin",
};

export const ROLE_LABEL = {
  student: "Student",
  clubAdmin: "Club Admin",
  superAdmin: "Super Admin",
};

// where each role goes after login
export const DASHBOARD_PATH = {
  student: "/student",
  clubAdmin: "/club-admin",
  superAdmin: "/super-admin",
};

// sidebar links of each dashboard
export const DASHBOARD_LINKS = {
  student: [
    { to: "/student", label: "Overview", end: true },
    { to: "/student/history", label: "Participation history" },
    { to: "/student/certificates", label: "Certificates" },
    { to: "/student/clubs", label: "My clubs" },
  ],
  clubAdmin: [
    { to: "/club-admin", label: "Overview", end: true },
    { to: "/club-admin/events", label: "Manage events" },
    { to: "/club-admin/registrations", label: "Registrations" },
    { to: "/club-admin/announcements", label: "Announcements" },
    { to: "/club-admin/feedback", label: "Feedback" },
  ],
  superAdmin: [
    { to: "/super-admin", label: "Analytics", end: true },
    { to: "/super-admin/clubs", label: "Approve clubs" },
    { to: "/super-admin/users", label: "Manage users" },
    { to: "/super-admin/feedback", label: "All feedback" },
  ],
};

export const CLUB_CATEGORIES = [
  "Coding & Technology",
  "Arts & Culture",
  "Dance & Music",
  "Sports & Fitness",
  "Social Impact",
  "Literature & Writing",
  "Other",
];
