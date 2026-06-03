export interface Promotion {
    id: number;
    code: string;
    description: string;
    discountPercent?: number;
    discountAmount?: number;
    startDate: string;
    endDate: string;
    isActive: boolean;
}

export interface PromotionPayload {
    code: string;
    description: string;
    discountPercent?: number;
    discountAmount?: number;
    startDate: string; // YYYY-MM-DDTHH:mm
    endDate: string;   // YYYY-MM-DDTHH:mm
}