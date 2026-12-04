import { User } from '../types';

// Hardcoded demo users for Stage 1 mock data strictly matching target data model
export const MOCK_USERS: User[] = [
  {
    id: 'mentor_abc',
    name: 'Mentor ABC',
    email: 'mentor@iitb.ac.in',
    role: 'mentor',
  },
  {
    id: 'smpc_admin',
    name: 'Admin XYZ (SMPC)',
    email: 'smpc@iitb.ac.in',
    role: 'smpc_admin',
  },
];
