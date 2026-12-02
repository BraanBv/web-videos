export type Role = 'admin' | 'creator' | 'user';
export const ROLES: Role[] = ['admin', 'creator', 'user'];

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  suspended: boolean;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export const toPublicUser = ({ passwordHash, ...user }: User): PublicUser => user;
