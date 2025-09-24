import { api } from './client';
import type { ApiResponse, LoginRequest, LoginResponse, RegisterRequest, User } from '../../types';

// Authentication API functions
export const authAPI = {
  // Login with Gramps Web API - expects username and password
  login: async (credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    try {
      // Gramps API expects username and password
      // The email field now contains the username
      const loginData = {
        username: credentials.email, // Contains username from frontend
        password: credentials.password
      };

      console.log('Attempting login with:', loginData);

      const response = await api.post('/api/token/', loginData);

      console.log('Login response:', response.data);

      return {
        success: true,
        data: {
          user: {
            _id: credentials.email, // Username as ID
            name: 'Administrator',
            email: credentials.email, // Username is stored in email field
            age: 0,
            phone: '',
            bloodGroup: ''
          } as User,
          token: response.data.access_token
        }
      };
    } catch (error: any) {
      console.error('Login failed:', error);
      console.error('Error details:', error.response?.data);

      return {
        success: false,
        error: error.response?.data?.message || error.response?.data?.error || 'Login failed'
      };
    }
  },

  // Register with Gramps Web API (for regular users)
  register: async (userData: RegisterRequest): Promise<ApiResponse<{ user: User; token: string }>> => {
    try {
      // Gramps registration requires a username in the URL
      const response = await api.post(`/api/users/${userData.email}/register/`, {
        email: userData.email,
        full_name: userData.name,
        password: userData.password
        // Note: Gramps registration creates unconfirmed users that need email confirmation
      });
      return {
        success: true,
        data: {
          user: {
            _id: userData.email,
            name: userData.name,
            email: userData.email,
            age: userData.age,
            phone: userData.phone || '',
            bloodGroup: userData.bloodGroup || '',
            description: userData.description
          } as User,
          token: '' // Gramps registration doesn't return a token immediately
        }
      };
    } catch (error: any) {
      console.error('Registration failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed'
      };
    }
  },

  // Create initial admin user (special endpoint)
  createAdmin: async (adminData: { password: string }): Promise<ApiResponse<{ token: string }>> => {
    try {
      // First get limited token for admin creation
      const tokenResponse = await api.post('/api/token/create_owner', {});
      const limitedToken = tokenResponse.data.access_token;

      // Use limited token to create admin
      await api.post('/api/users/admin/create_owner',
        { password: adminData.password },
        {
          headers: {
            'Authorization': `Bearer ${limitedToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Now login normally to get full token
      const loginResponse = await api.post('/api/token/', {
        username: 'admin',
        password: adminData.password
      });

      return {
        success: true,
        data: { token: loginResponse.data.access_token }
      };
    } catch (error: any) {
      console.error('Admin creation failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Admin creation failed'
      };
    }
  },

  logout: async (): Promise<ApiResponse> => {
    try {
      // For cookie-based auth, we might not need a specific logout endpoint
      // The server will handle token expiration
      return { success: true };
    } catch (error: any) {
      console.error('Logout failed:', error);
      return {
        success: false,
        error: 'Logout failed'
      };
    }
  }
};
