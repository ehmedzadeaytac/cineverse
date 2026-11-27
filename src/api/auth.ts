import backend from "./backend";
import type { User, UserRecord } from "@/types/user";

export const getUsers = async (): Promise<UserRecord[]> => {
  const res = await backend.get<UserRecord[]>("/users");
  return res.data;
};

export const loginUser = async (
  email: string,
  password: string,
): Promise<User | null> => {
  const res = await backend.get<UserRecord[]>("/users", {
    params: { email: email.trim().toLowerCase() },
  });

  const record = res.data[0];

  if (!record || record.password !== password) {
    return null;
  }

  const { password: _password, ...user } = record;
  return user;
};

export const registerUser = async (
  name: string,
  email: string,
  password: string,
): Promise<User> => {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await backend.get<UserRecord[]>("/users", {
    params: { email: normalizedEmail },
  });

  if (existing.data.length > 0) {
    throw new Error("EMAIL_TAKEN");
  }

  const res = await backend.post<UserRecord>("/users", {
    name: name.trim(),
    email: normalizedEmail,
    password,
    avatar: null,
  });

  const { password: _password, ...user } = res.data;
  return user;
};