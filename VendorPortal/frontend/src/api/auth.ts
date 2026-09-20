import { apiClient } from './client';
import {
  AuthUser,
  LoginRequest,
  UserDto,
  RegisterUserRequest,
  UpdateUserRequest,
  SelfRegisterVendorRequest,
  SelfRegisterCompanyRequest,
  RegisterResponse,
} from '../types';

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthUser> => {
    const response = await apiClient.post<{
      token: string;
      fullName: string;
      email: string;
      role: string;
      userId: number;
      vendorId: number | null;
      expiresAt: string;
    }>('/auth/login', data);
    const d = response.data;
    return {
      token: d.token,
      fullName: d.fullName,
      email: d.email,
      role: d.role as AuthUser['role'],
      userId: d.userId,
      vendorId: d.vendorId,
      expiresAt: d.expiresAt,
    };
  },

  getUsers: async (): Promise<UserDto[]> => {
    const response = await apiClient.get<UserDto[]>('/auth/users');
    return response.data;
  },

  getUser: async (id: number): Promise<UserDto> => {
    const response = await apiClient.get<UserDto>(`/auth/users/${id}`);
    return response.data;
  },

  registerUser: async (data: RegisterUserRequest): Promise<UserDto> => {
    const response = await apiClient.post<UserDto>('/auth/register', data);
    return response.data;
  },

  updateUser: async (id: number, data: UpdateUserRequest): Promise<UserDto> => {
    const response = await apiClient.put<UserDto>(`/auth/users/${id}`, data);
    return response.data;
  },

  deactivateUser: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.delete<{ message: string }>(`/auth/users/${id}`);
    return response.data;
  },

  me: async (): Promise<UserDto> => {
    const response = await apiClient.get<UserDto>('/auth/me');
    return response.data;
  },

  registerVendorSelf: async (data: SelfRegisterVendorRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/auth/register/vendor', data);
    return response.data;
  },

  registerCompanySelf: async (data: SelfRegisterCompanyRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/auth/register/company', data);
    return response.data;
  },
};
