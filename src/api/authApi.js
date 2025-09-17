import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const user = localStorage.getItem('user');

export const loginUser = async (email, password) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
        // Return the whole response object for context
        return response.data;
    } catch (error) {
        console.error("Login failed:", error);
        throw error; 
    }
};

export const getCurrentUser = () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
}

export const logoutUser = () => {
    localStorage.removeItem("user");
}