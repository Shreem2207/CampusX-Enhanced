// One axios object that every api call uses.
// baseURL means we only write "/events" instead of the full address.
import axios from "axios";
import { API_URL } from "../config";

const client = axios.create({ baseURL: API_URL, timeout: 10000 });

// small helpers for the 4 REST methods. Each one returns only the data.
export const get = (url, params) => client.get(url, { params }).then((res) => res.data);
export const post = (url, body) => client.post(url, body).then((res) => res.data);
export const put = (url, body) => client.put(url, body).then((res) => res.data);
export const remove = (url) => client.delete(url).then((res) => res.data);

// turns an axios error into a message we can show to the user
export function getErrorMessage(error) {
  if (error.response) {
    if (error.response.status === 404) return "We could not find what you were looking for.";
    return `Server error (${error.response.status}). Please try again.`;
  }
  if (error.code === "ERR_NETWORK" || error.code === "ECONNABORTED") {
    return "Cannot reach the server. Please check that the API is running (npm run api).";
  }
  return error.message || "Something went wrong.";
}

export default client;
