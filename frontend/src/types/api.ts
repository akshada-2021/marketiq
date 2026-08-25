export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface ProfileResponse {
  success: boolean;
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}