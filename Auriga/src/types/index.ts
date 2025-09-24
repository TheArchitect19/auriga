// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

// User Types
export interface User {
  _id: string;
  name: string;
  age: number;
  phone: string;
  email: string;
  bloodGroup: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// Authentication Types
export interface LoginRequest {
  email: string; // Actually contains username for Gramps API
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterRequest {
  name: string;
  age: number;
  phone: string;
  email: string;
  password: string;
  bloodGroup: string;
  description?: string;
}

// Family Member Types
export interface FamilyMember {
  _id: string;
  name: string;
  role: string;
  age: number;
  bloodGroup: string;
  description?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFamilyMemberRequest {
  name: string;
  role: string;
  age: number;
  bloodGroup: string;
  description?: string;
  userId: string;
}

export interface UpdateFamilyMemberRequest {
  name?: string;
  role?: string;
  age?: number;
  bloodGroup?: string;
  description?: string;
}
