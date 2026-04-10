export interface UserData {
  name: string;
  email: string;
  password: string;
  gender: "male" | "female";
}

const USERS_KEY = "weathernow_users";
const CURRENT_USER_KEY = "weathernow_current_user";

function getUsers(): UserData[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function registerUser(user: UserData): { success: boolean; error?: string } {
  const users = getUsers();
  if (users.find((u) => u.email === user.email)) {
    return { success: false, error: "Email already registered" };
  }
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return { success: true };
}

export function loginUser(email: string, password: string): { success: boolean; user?: UserData; error?: string } {
  const users = getUsers();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return { success: false, error: "Invalid email or password" };
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  return { success: true, user };
}

export function getCurrentUser(): UserData | null {
  try {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function logoutUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}
