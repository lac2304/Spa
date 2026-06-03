export interface ServiceGallery {
    id?: number;
    imageUrl: string;
    altText: string | null;
    orderIndex: number | null;
}

export interface ServiceOption {
    id?: number;
    optionName: string | null;
    durationMinutes: number;
    price: number;
}

export interface Service {
    id: number;
    name: string;
    description: string;
    imageUrl: string;
    isActive: boolean;
    categoryId?: number;
    notes: string[] | null;
    gallery: ServiceGallery[] | null;
    options: ServiceOption[] | null;
}

export interface ServiceSummary {
    id: number;
    name: string;
    description: string;
    imageUrl: string;
}