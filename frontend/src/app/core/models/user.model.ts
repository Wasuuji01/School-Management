export type UserRole =
  | 'ROLE_ADMIN'
  | 'ROLE_PRINCIPAL'
  | 'ROLE_TEACHER'
  | 'ROLE_ACCOUNTANT'
  | 'ROLE_RECEPTIONIST'
  | 'ROLE_LIBRARIAN'
  | 'ROLE_PARENT'
  | 'ROLE_STUDENT';

export interface Permission {
  id: number;
  code: string;
  module: string;
  description?: string;
}

export interface Role {
  id: number;
  code: UserRole;
  name: string;
  description?: string;
  permissions: Permission[];
}

export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string;
  supabaseUid?: string;
  status: 'INVITED' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  roles: Role[];
  permissions: string[];
  displayName?: string;
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string;
}
