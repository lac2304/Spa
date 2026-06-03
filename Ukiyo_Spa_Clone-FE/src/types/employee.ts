export interface Employee {
    id: number;
    username: string;
    fullName: string;
    isActive: boolean;
    roles: string[]; // Mảng các tên Role: ["ROLE_ADMIN"]
}