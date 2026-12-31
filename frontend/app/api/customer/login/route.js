import { handleCredentialPost } from '@/lib/customer-auth-server';

export const runtime = 'nodejs';

export async function POST(request) {
  return handleCredentialPost(request, '/customer/login', {
    email: 254,
    password: 1024,
  });
}
