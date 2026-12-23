// Integration tests: login, sign up and protected routes
// (the api is mocked, the real AuthContext, forms and router are used)
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

vi.mock("../api", () => ({
  findUserByUsername: vi.fn(),
  createUser: vi.fn(),
  getUser: vi.fn(),
  getErrorMessage: (error) => error.message,
}));

import { createUser, findUserByUsername, getUser } from "../api";
import AuthModal from "../components/AuthModal";
import ProtectedRoute from "../components/ProtectedRoute";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";

const aarav = { id: 5, name: "Aarav Mehta", username: "Aarav", email: "aarav@chitkara.edu.in", password: "student123", role: "student", clubId: null };

function Where() {
  return <p data-testid="where">{useLocation().pathname}</p>;
}

function renderWithApp(ui, startAt = "/") {
  return render(
    <MemoryRouter initialEntries={[startAt]}>
      <ToastProvider>
        <AuthProvider>
          {ui}
          <Where />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("login", () => {
  it("shows errors when the form is empty", async () => {
    renderWithApp(<AuthModal />);
    await userEvent.click(document.querySelector(".auth-submit"));
    expect(screen.getByText("Please enter your username.")).toBeInTheDocument();
    expect(screen.getByText("Please enter your password.")).toBeInTheDocument();
    expect(findUserByUsername).not.toHaveBeenCalled();
  });

  it("logs a student in and opens the student dashboard", async () => {
    findUserByUsername.mockResolvedValue(aarav);
    renderWithApp(<AuthModal />);

    // typed in capital letters on purpose: this was the old login bug
    await userEvent.type(screen.getByPlaceholderText("Enter username"), "AARAV");
    await userEvent.type(screen.getByPlaceholderText("Enter password"), "student123");
    await userEvent.click(document.querySelector(".auth-submit"));

    await waitFor(() => expect(screen.getByTestId("where")).toHaveTextContent("/student"));
    const saved = JSON.parse(localStorage.getItem("campusxUser"));
    expect(saved.username).toBe("Aarav");
    expect(saved.password).toBeUndefined(); // password is never saved in the browser
  });

  it("shows an error for a wrong password", async () => {
    findUserByUsername.mockResolvedValue(aarav);
    renderWithApp(<AuthModal />);

    await userEvent.type(screen.getByPlaceholderText("Enter username"), "aarav");
    await userEvent.type(screen.getByPlaceholderText("Enter password"), "wrong");
    await userEvent.click(document.querySelector(".auth-submit"));

    expect(await screen.findByText("Username or password is incorrect.")).toBeInTheDocument();
    expect(localStorage.getItem("campusxUser")).toBeNull();
  });

  it("sends each role to its own dashboard", async () => {
    findUserByUsername.mockResolvedValue({ ...aarav, role: "clubAdmin", clubId: 4 });
    renderWithApp(<AuthModal />);

    await userEvent.type(screen.getByPlaceholderText("Enter username"), "dhwani");
    await userEvent.type(screen.getByPlaceholderText("Enter password"), "student123");
    await userEvent.click(document.querySelector(".auth-submit"));

    await waitFor(() => expect(screen.getByTestId("where")).toHaveTextContent("/club-admin"));
  });
});

describe("sign up", () => {
  async function openSignup() {
    renderWithApp(<AuthModal />);
    await userEvent.click(screen.getByText("Sign up"));
  }

  it("validates all fields", async () => {
    await openSignup();
    await userEvent.type(screen.getByPlaceholderText("Choose a username"), "a b");
    await userEvent.type(screen.getByPlaceholderText("yourname@chitkara.edu.in"), "me@gmail.com");
    await userEvent.type(screen.getByPlaceholderText("At least 6 characters"), "123");
    await userEvent.click(document.querySelector(".auth-submit"));

    expect(screen.getByText("Please enter your full name.")).toBeInTheDocument();
    expect(screen.getByText(/Only letters, numbers/)).toBeInTheDocument();
    expect(screen.getByText(/Use your college email/)).toBeInTheDocument();
    expect(screen.getByText(/at least 6 characters/)).toBeInTheDocument();
    expect(createUser).not.toHaveBeenCalled();
  });

  it("does not allow a username which is already taken", async () => {
    findUserByUsername.mockResolvedValue(aarav);
    await openSignup();
    await userEvent.type(screen.getByPlaceholderText("Your name"), "Another Aarav");
    await userEvent.type(screen.getByPlaceholderText("Choose a username"), "aarav");
    await userEvent.type(screen.getByPlaceholderText("yourname@chitkara.edu.in"), "x@chitkara.edu.in");
    await userEvent.type(screen.getByPlaceholderText("At least 6 characters"), "secret1");
    await userEvent.click(document.querySelector(".auth-submit"));

    expect(await screen.findByText(/already taken/)).toBeInTheDocument();
    expect(createUser).not.toHaveBeenCalled();
  });

  it("creates a student account", async () => {
    findUserByUsername.mockResolvedValue(null);
    createUser.mockImplementation((user) => Promise.resolve({ id: 99, ...user }));
    await openSignup();
    await userEvent.type(screen.getByPlaceholderText("Your name"), "Meera Nair");
    await userEvent.type(screen.getByPlaceholderText("Choose a username"), "Meera");
    await userEvent.type(screen.getByPlaceholderText("yourname@chitkara.edu.in"), "meera@chitkara.edu.in");
    await userEvent.type(screen.getByPlaceholderText("At least 6 characters"), "secret1");
    await userEvent.click(document.querySelector(".auth-submit"));

    await waitFor(() => expect(screen.getByTestId("where")).toHaveTextContent("/student"));
    expect(createUser).toHaveBeenCalledWith(expect.objectContaining({ usernameLower: "meera", role: "student" }));
  });
});

describe("ProtectedRoute", () => {
  function renderRoute(roles) {
    return renderWithApp(
      <Routes>
        <Route element={<ProtectedRoute roles={roles} />}>
          <Route path="/" element={<p>secret page</p>} />
        </Route>
      </Routes>
    );
  }

  it("asks to log in when nobody is logged in", () => {
    renderRoute(["student"]);
    expect(screen.getByText("Please log in")).toBeInTheDocument();
    expect(screen.queryByText("secret page")).toBeNull();
  });

  it("blocks a role which is not allowed", async () => {
    localStorage.setItem("campusxUser", JSON.stringify({ id: 5, name: "Aarav Mehta", username: "Aarav", role: "student" }));
    getUser.mockResolvedValue(aarav);
    renderRoute(["superAdmin"]);
    expect(screen.getByText("This page is not for your account")).toBeInTheDocument();
  });

  it("lets the right role in", async () => {
    localStorage.setItem("campusxUser", JSON.stringify({ id: 5, name: "Aarav Mehta", username: "Aarav", role: "student" }));
    getUser.mockResolvedValue(aarav);
    renderRoute(["student"]);
    expect(screen.getByText("secret page")).toBeInTheDocument();
  });

  it("ignores broken data saved by an old version of the app", () => {
    localStorage.setItem("campusxUser", JSON.stringify({ email: "old@x.com", role: "user" }));
    renderRoute(["student"]);
    expect(screen.getByText("Please log in")).toBeInTheDocument();
  });
});
