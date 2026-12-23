// The logged in user is needed in many places (navbar, routes, forms).
// Context API lets every component read it without passing props down.
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createUser, findUserByUsername, getErrorMessage, getUser } from "../api";
import { ROLES } from "../config";

const AuthContext = createContext(null);
const STORAGE_KEY = "campusxUser";

// we never keep the password in the browser
function toSafeUser(user) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email || "",
    role: user.role,
    clubId: user.clubId || null,
  };
}

// read the saved user. If the saved data is old or broken we ignore it
// (an old broken value here can crash the navbar)
function readSavedUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    const validRole = saved && Object.values(ROLES).includes(saved.role);
    if (validRole && saved.id && saved.name && saved.username) return saved;
  } catch (error) {
    // ignore, we just log the user out below
  }
  localStorage.removeItem(STORAGE_KEY);
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);
  const [loginOpen, setLoginOpen] = useState(false);

  function saveUser(newUser) {
    setUser(newUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }

  // when the app opens, get the latest data of this user from the server
  // (the super admin may have changed his role or deleted him)
  useEffect(() => {
    if (!user) return;
    getUser(user.id)
      .then((fresh) => saveUser(toSafeUser(fresh)))
      .catch((error) => {
        if (error.response && error.response.status === 404) logout();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(username, password) {
    try {
      const found = await findUserByUsername(username);
      if (!found || found.password !== password) {
        return { error: "Username or password is incorrect." };
      }
      const safeUser = toSafeUser(found);
      saveUser(safeUser);
      return { user: safeUser };
    } catch (error) {
      return { error: getErrorMessage(error) };
    }
  }

  async function signup({ name, username, email, password }) {
    try {
      const existing = await findUserByUsername(username);
      if (existing) return { error: "This username is already taken. Try logging in." };

      const created = await createUser({
        name: name.trim(),
        username: username.trim(),
        usernameLower: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        password,
        role: ROLES.student,
        clubId: null,
      });
      const safeUser = toSafeUser(created);
      saveUser(safeUser);
      return { user: safeUser };
    } catch (error) {
      return { error: getErrorMessage(error) };
    }
  }

  // useMemo: the value object is created again only when something inside changes
  const value = useMemo(
    () => ({
      user,
      login,
      signup,
      logout,
      loginOpen,
      openLogin: () => setLoginOpen(true),
      closeLogin: () => setLoginOpen(false),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, loginOpen]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
