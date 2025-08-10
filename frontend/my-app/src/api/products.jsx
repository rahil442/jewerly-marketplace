import apiClient from "./api";


export const getProduct = async () => {
    try {
        const response = await apiClient.get('/api/product/allproducts');
        console.log(response)
        return response.data;
    } catch (error) {
        console.error('Error fetching products:', error);
        throw error;
    }
};