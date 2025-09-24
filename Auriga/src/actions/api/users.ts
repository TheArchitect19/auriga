import { api } from './client';
import type { ApiResponse, User } from '../../types';

// User API functions
export const userAPI = {
  getAllUsers: async (): Promise<ApiResponse<User[]>> => {
    try {
      const response = await api.get('/api/users');
      return { success: true, data: response.data };
    } catch (error: any) {
      console.error('Get users failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch users'
      };
    }
  },

  getUserById: async (id: string): Promise<ApiResponse<User>> => {
    try {
      const response = await api.get(`/api/users/${id}`);
      return { success: true, data: response.data };
    } catch (error: any) {
      console.error('Get user failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch user'
      };
    }
  },

  updateUser: async (id: string, userData: Partial<User>): Promise<ApiResponse<User>> => {
    try {
      const response = await api.put(`/api/users/${id}`, userData);
      return { success: true, data: response.data };
    } catch (error: any) {
      console.error('Update user failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update user'
      };
    }
  },

  deleteUser: async (id: string): Promise<ApiResponse> => {
    try {
      const response = await api.delete(`/api/users/${id}`);
      return { success: true, data: response.data };
    } catch (error: any) {
      console.error('Delete user failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete user'
      };
    }
  }
};
