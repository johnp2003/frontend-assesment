import axios from "axios";

export const api = axios.create({
  baseURL: "https://assessment.rooftop.my",
  headers: {
    "Content-Type": "application/json",
  },
});
