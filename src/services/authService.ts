import { UserRole } from './Database.types'; 

// Define the expected structure for login credentials
export interface UserLoginData {
  username: string;
  password: string;
}

// Define the expected structure for registration data
export interface UserRegisterData {
  email: string;
  password: string;
  role?: UserRole; // Optional role for registration
}

// Define the expected structure for the aggregated user profile response
export interface UserProfileAggregated {
  id: number;
  email: string;
  role: string;
  is_active: boolean;
  profile: {
    full_name?: string;
    contact_number?: string;
    assigned_zones: string[];
    preferences: { [key: string]: any };
  };
}

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

/**
 * Authenticates a user and returns a JWT.
 * @param credentials User's username (email) and password.
 * @returns The JWT access token.
 */
export async function loginUser(credentials: UserLoginData): Promise<string> {
  const formData = new URLSearchParams();
  formData.append('username', credentials.username);
  formData.append('password', credentials.password);

  const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString(),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Login failed');
  }

  const data = await response.json();
  return data.access_token;
}

/**
 * Registers a new user.
 * @param userData User's email, password, and optional role.
 */
export async function registerUser(userData: UserRegisterData): Promise<void> {
  const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Registration failed');
  }
}

/**
 * Fetches the current user's profile data.
 * @param token The JWT access token.
 * @returns Aggregated user and profile data.
 */
export async function getProfile(token: string): Promise<UserProfileAggregated> {
  const response = await fetch(`${BACKEND_URL}/api/profile/me`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || 'Failed to fetch profile');
  }

  return response.json();
}