import axios from "axios";

const backend = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default backend;