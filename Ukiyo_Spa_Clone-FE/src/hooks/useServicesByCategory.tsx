import { useQuery } from '@tanstack/react-query';
import { fetchServicesByCategoryId } from '../services/clientApi';

export function useServicesByCategory(categoryId?: number) {
    return useQuery({
        queryKey: ['servicesByCategory', categoryId],
        queryFn: () => fetchServicesByCategoryId(categoryId!),
        enabled: !!categoryId,
    });
}