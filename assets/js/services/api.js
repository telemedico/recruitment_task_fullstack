import axios from 'axios';

const API_BASE_URL = '/api';

export const fetchCurrentRates = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/rates`);
        return response.data;
    } catch (error) {
        console.error('Error fetching current rates:', error);
        throw error;
    }
};

export const fetchHistory = async (currency) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/history/${currency}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching history for ${currency}:`, error);
        throw error;
    }
};
