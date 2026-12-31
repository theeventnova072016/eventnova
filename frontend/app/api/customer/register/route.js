import { handleCredentialPost } from '@/lib/customer-auth-server';

export const runtime = 'nodejs';

export async function POST(request) {
  return handleCredentialPost(request, '/customer/register', {
    name: 120,
    email: 254,
    password: 1024,
    password_confirmation: 1024,
  });
}
