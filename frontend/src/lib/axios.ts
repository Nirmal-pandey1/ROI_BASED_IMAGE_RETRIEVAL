import axios from "axios";

export const api = axios.create({
  baseURL: "https://roi-based-image-retrieval.onrender.com",
});
// https://roi-based-image-retrieval.onrender.com
// http://localhost:5000