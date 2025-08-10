import apiClient from './api';

// Authentication functions
export const login = async (credentials) => {
    try {
        const response = await apiClient.post('/api/auth/login', credentials);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'Login failed' };
    }
};

export const signup = async (userData) => {
    try {
        const response = await apiClient.post('/api/auth/signup', userData);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'Signup failed' };
    }
};

export const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
};


// User management
export const setUser = (user) => {
    if (user) {
        localStorage.setItem('user', JSON.stringify(user));
    } else {
        localStorage.removeItem('user');
    }
};

export const getUser = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
};