import axios from 'axios'

// one axios setup for the whole app
// baseURL comes from frontend/.env (VITE_API_URL), so we never hardcode the backend address
const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true // send the login cookie with every request
})

// get a readable error message from a failed request
export const getErrorMessage = (err) => {
    return err.response?.data?.message || "Something went wrong, please try again"
}

export default client
