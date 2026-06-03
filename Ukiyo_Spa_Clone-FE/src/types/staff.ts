export interface StaffSchedule {
    dayOfWeek: 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
    startTime: string; // Định dạng "HH:mm"
    endTime: string;   // Định dạng "HH:mm"
}

export interface Staff {
    id: number;
    fullName: string;
    phone: string;
    specialty: string;
    isActive: boolean;
    image?: string;
    schedules: StaffSchedule[];
    serviceIds?: number[];
    serviceNames?: string[];
}