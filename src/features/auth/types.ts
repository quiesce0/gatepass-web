export interface LoginCredentials {
  national_id: string;
  password: string;
  remember_me: boolean;
}

export interface ChangePasswordInput {
  current_password: string;
  password: string;
  password_confirmation: string;
}
