import axios from "axios";

// Every request goes to the Spring Boot backend.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
});

// Attach the JWT (if we have one) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 responses: if unauthorized and token is present, clear stale session.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    return Promise.reject(error);
  }
);

// Turn any error into a simple message we can show on screen.
export function errorMessage(err) {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.response?.status === 401) {
    return "Session expired. Please log in again.";
  }
  if (err?.response?.status === 403) {
    return "You do not have permission to perform this action.";
  }
  if (err?.response?.status >= 500) {
    return "A server error occurred. Please try again shortly.";
  }
  return "Could not reach the server. Please check your connection and try again.";
}

export default api;
