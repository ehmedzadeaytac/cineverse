export type ThemeMode = "dark" | "light";

export const darkColors = {
  background: "#0B0B13",
  surface: "#171724",
  text: "#FFFFFF",
  muted: "#9CA3AF",
  primary: "#8B5CF6",
  border: "#26263A",
  danger: "#EF4444",
  star: "#FACC15",
};

export type Colors = typeof darkColors;

export const lightColors: Colors = {
  background: "#F5F3FF",
  surface: "#FFFFFF",
  text: "#0B0B13",
  muted: "#6B7280",
  primary: "#8B5CF6",
  border: "#E5E7EB",
  danger: "#DC2626",
  star: "#F59E0B",
};