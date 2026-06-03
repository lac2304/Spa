export type PaymentMethod = 'CASH' | 'CREDIT_CARD' | 'BANK_TRANSFER';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface Payment {
    id: number;
    bookingId: number;
    amount: number;
    paymentMethod: PaymentMethod;
    createdAt: string;
}

export interface PaymentPayload {
    bookingId: number;
    amount?: number;
    paymentMethod: PaymentMethod;
    transactionId?: string;
}