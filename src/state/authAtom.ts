import { atom } from 'jotai';

export interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
}

export const userAtom = atom<User | null>(null);
