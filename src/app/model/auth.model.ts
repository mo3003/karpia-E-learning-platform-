export interface User {
  id?: number;
  studentId?: number;
  name: string;
  username?: string;
  email: string;
  avatar?: string;
  phoneNumber?: string;
  address?: string;
  gender?: string | null;
}

export interface StudentProfileResponse {
  id?: number;
  studentId?: number;
  userId?: number;
  name?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  gender?: string | null;
  avatar?: string;
  data?: StudentProfileResponse;
}
export interface StudentRegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  gender: string | null;
}

export interface StudentRegisterResponse {
  userId: number;
  studentId: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  gender: string | null;
}
export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
  confirmPassword: string;
}

export interface LoginPayload {
  token?: string | {
    accessToken?: string;
    refreshToken?: string;
    tokenType?: string;
    expiresIn?: number;
  };
  accessToken?: string;
  refreshToken?: string;
  jwt?: string;
  user?: User;
  id?: number;
  userId?: number;
  studentId?: number;
  name?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  avatar?: string;
}

export interface LoginResponse extends LoginPayload {
  data?: LoginPayload;
}

export interface GoogleExchangeResponse {
  type?: 'LoginSuccess' | 'VerificationRequired' | 'login_success' | 'verification_required' | string;
  status?: 'LoginSuccess' | 'VerificationRequired' | 'login_success' | 'verification_required' | string;
  result?: 'LoginSuccess' | 'VerificationRequired' | 'login_success' | 'verification_required' | string;
  data?: LoginPayload & Partial<GoogleLinkChallenge> & {
    type?: string;
    authResponse?: LoginPayload;
  };
  challengeId?: string;
  email?: string;
  expiresIn?: number;
  token?: LoginPayload['token'];
  accessToken?: string;
  refreshToken?: string;
  jwt?: string;
  user?: User;
}

export interface GoogleLinkChallenge {
  challengeId: string;
  email: string;
  expiresIn: number;
}

export interface GoogleLinkChallengeResponse {
  success: boolean;
  message: string;
  data: GoogleLinkChallenge;
}
