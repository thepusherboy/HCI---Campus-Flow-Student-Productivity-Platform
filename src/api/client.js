import axios from "axios";

// One shared Axios instance for the whole app.
// This is the only place that knows the API address.
const client = axios.create({
  baseURL: "http://localhost:3001",
});

export default client;
