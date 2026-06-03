import { useQuery } from '@tanstack/react-query';
import { fetchServiceById } from '../services/clientApi';

export function useServiceDetail(serviceId?: number) {
    return useQuery({
        queryKey: ['serviceDetail', serviceId],
        queryFn: () => fetchServiceById(serviceId!),
        enabled: !!serviceId,
    });
}