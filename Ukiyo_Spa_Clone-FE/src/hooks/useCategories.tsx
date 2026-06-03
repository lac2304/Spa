import { useQuery } from '@tanstack/react-query';
import { fetchCategoriesApi } from '../services/clientApi';


export function useCategories() {
    return useQuery({
        queryKey: ['categories'],
        queryFn: fetchCategoriesApi, // Gọi hàm từ file service
    });
}
