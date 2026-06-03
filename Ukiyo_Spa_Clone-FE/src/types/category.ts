import type { Service } from './service';

export interface Category {
    id: number;
    name: string;
    description: string;
    heroImageUrl: string;
    isActive: boolean;
    services?: Service[];
    createdAt?: string;
    updatedAt?: string;
}