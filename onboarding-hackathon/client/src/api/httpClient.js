// Single axios instance. All API calls go through src/api/*, never directly from components.
import axios from 'axios';

const httpClient = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// TODO (A): attach JWT from AuthContext/localStorage in a request interceptor.
// TODO (A): response interceptor → unwrap { success, data } and turn errors into readable messages.

export default httpClient;
