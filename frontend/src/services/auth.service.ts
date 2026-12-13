
import api from './api';
import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  User,
} from '../types/auth';

export const login = async (data: LoginInput) => {
  const response = await api.post<AuthResponse>(
    '/auth/login',
    data
  );

  return response.data;
};

export const register = async (data: RegisterInput) => {
  const response = await api.post<{ message: string; user: User }>(
    '/auth/register',
    data
  );

  return response.data;
};
