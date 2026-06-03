import axiosClient from './axiosClient';
import type { AuthUser } from '../types';

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface RegisterData {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    image: string;
}

export const loginApi = async (credentials: LoginCredentials): Promise<AuthUser> => {
    const response = await axiosClient.post<AuthUser>('/auth/login', credentials);
    return response.data;
};

export const registerApi = async (data: RegisterData): Promise<AuthUser> => {
    const response = await axiosClient.post<AuthUser>('/auth/register', data);
    return response.data;
};