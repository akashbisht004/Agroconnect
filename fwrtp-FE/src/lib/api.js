import axios from "axios";

export const BASE_URL = "http://localhost:8080/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token"); 
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; 
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    if (response.config.url.endsWith("/auth/login") && response.data?.data?.token) {
      localStorage.setItem("token", response.data.data.token);
      // console.log(localStorage.getItem("token"))
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export { api };
