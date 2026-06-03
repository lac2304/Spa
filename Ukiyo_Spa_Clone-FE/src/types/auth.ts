export interface AuthUser {
    token: string;
    username: string;
    fullName: string;
    authorities: string[];
    image?: string;
}