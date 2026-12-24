'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { isAdminEmail } from '@/lib/supabase/admin';
import { syncAdminRole } from '@/lib/supabase/admin-server';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

async function requireAdmin(
  supabase: Awaited<ReturnType<typeof createClient>>
) {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user || !isAdminEmail(data.user.email)) {
    throw new Error('You must be signed in as an administrator.');
  }
  return data.user;
}

async function requireCommerceAdmin(supabase: Awaited<ReturnType<typeof createClient>>) {
  const user = await requireAdmin(supabase);
  const { syncAdminRole } = await import('@/lib/supabase/admin-server');
  await syncAdminRole(user.id);
  return user;
}

export async function savePaymentMethodsAction(formData: FormData) {
  const supabase = await createClient();
  const user = await requireAdmin(supabase);
  const methods = ['JazzCash', 'Easypaisa', 'Bank transfer'] as const;
  const settings = Object.fromEntries(methods.map((method) => {
    const accountTitle = String(formData.get(`${method}-title`) || '').trim();
    const number = String(formData.get(`${method}-number`) || '').trim();
    if (!accountTitle || !number || accountTitle.length > 100 || number.length > 50) {
      throw new Error(`Enter a valid account title and number for ${method}.`);
    }
    return [method, { accountTitle, number }];
  }));
  try {
    await syncAdminRole(user.id);
    const { error } = await supabase.from('eventnova_settings').upsert({
      key: 'payment_methods',
      value: settings,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'key' });
    if (error) throw error;
  } catch {
    // Local development remains manageable until the Supabase commerce schema is installed.
    await writeFile(path.join(process.cwd(), 'data/payment-methods.json'), `${JSON.stringify(settings, null, 2)}\n`, 'utf8');
  }
  revalidatePath('/admin');
  revalidatePath('/order');
}

export async function verifyOrderPaymentAction(paymentId: string) {
  const supabase = await createClient();
  await requireCommerceAdmin(supabase);
  if (!paymentId || paymentId.length > 50) throw new Error('Payment reference is invalid.');
  const { error } = await supabase.rpc('eventnova_admin_verify_payment', { p_payment_id: paymentId });
  if (error) throw new Error(error.message || 'Could not verify payment.');
  revalidatePath('/admin');
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  const supabase = await createClient();
  await requireCommerceAdmin(supabase);
  if (!orderId || orderId.length > 50 || !['in_progress', 'completed', 'cancelled'].includes(status)) {
    throw new Error('Order status change is invalid.');
  }
  const { error } = await supabase.rpc('eventnova_admin_update_order_status', { p_order_id: orderId, p_status: status });
  if (error) throw new Error(error.message || 'Could not update order status.');
  revalidatePath('/admin');
}

// Helper function to handle image uploads to Supabase Storage
async function uploadImage(
  file: File,
  bucket: string,
  pathPrefix: string
) {
  if (!file || file.size === 0) return null;

  const supabase = await createClient();
  const fileExt = file.name.split('.').pop() || 'jpeg';
  const fileName = `${pathPrefix}_${Date.now()}.${fileExt}`;

  console.log(`Uploading image to: ${bucket}/${fileName}`);
  console.log(`Image size: ${file.size} bytes`);

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, {
      upsert: true,
    });

  if (error) {
    console.error('Error uploading image:', error);
    return null;
  }

  const { data: publicUrlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);

  return publicUrlData.publicUrl;
}

export async function saveWeddingDetailsAction(formData: FormData) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  const weddingId = formData.get('wedding_id') as string;
  const groomName = formData.get('groom_name') as string;
  const brideName = formData.get('bride_name') as string;
  const groomImageFile = formData.get('groom_image') as File | null;
  const brideImageFile = formData.get('bride_image') as File | null;

  let groomImageUrl = null;

  if (groomImageFile && groomImageFile.size > 0 && weddingId) {
    groomImageUrl = await uploadImage(
      groomImageFile,
      'groom',
      `groom_${weddingId}`
    );
  }

  let brideImageUrl = null;

  if (brideImageFile && brideImageFile.size > 0 && weddingId) {
    brideImageUrl = await uploadImage(
      brideImageFile,
      'bride',
      `bride_${weddingId}`
    );
  }

  const updateData: Record<string, string> = {
    groom_name: groomName,
    bride_name: brideName,
    updated_at: new Date().toISOString(),
  };

  if (groomImageUrl) {
    updateData.groom_image = groomImageUrl;
  }

  if (brideImageUrl) {
    updateData.bride_image = brideImageUrl;
  }

  const { error } = await supabase
    .from('weddings')
    .update(updateData)
    .eq('id', weddingId);

  if (error) {
    console.error('Wedding update error:', error);
    throw new Error(error.message);
  }

  revalidatePath('/dashboard');

  return {
    success: true,
  };
}

export async function addFamilyMemberAction(formData: FormData) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  const weddingId = formData.get('wedding_id') as string;
  const name = formData.get('name') as string;
  const role = formData.get('role') as string;
  const imageFile = formData.get('profile_image') as File | null;

  let profileImageUrl = null;

  if (imageFile && imageFile.size > 0 && weddingId) {
    const uniqueId = crypto.randomUUID();

    profileImageUrl = await uploadImage(
      imageFile,
      'family-members',
      `family_${weddingId}_${uniqueId}`
    );
  }

  const { data, error } = await supabase
    .from('family_members')
    .insert({
      wedding_id: weddingId,
      name,
      role,
      profile_image: profileImageUrl,
    })
    .select()
    .single();

  if (error) {
    console.error('Error adding family member:', error);
    throw new Error(error.message);
  }

  revalidatePath('/dashboard');

  return {
    success: true,
    data,
  };
}

export async function removeFamilyMemberAction(
  memberIdOrFormData: string | FormData
) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  const memberId =
    typeof memberIdOrFormData === 'string'
      ? memberIdOrFormData
      : (memberIdOrFormData.get('memberId') as string);

  if (!memberId) {
    throw new Error('Family member ID is missing or invalid.');
  }

  const { error: deleteError } = await supabase
    .from('family_members')
    .delete()
    .eq('id', memberId);

  if (deleteError) {
    console.error(
      'Error deleting family member:',
      deleteError
    );

    throw new Error(deleteError.message);
  }

  revalidatePath('/dashboard');

  return {
    success: true,
  };
}

/**
 * Toggle user approval status from the admin portal.
 */
export async function toggleUserApprovalAction(
  userId: string,
  currentStatus: boolean
) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  if (!userId) {
    throw new Error('User ID is missing.');
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      is_approved: !currentStatus,
    })
    .eq('id', userId);

  if (error) {
    console.error('Error updating user approval:', error);
    throw new Error(error.message);
  }

  revalidatePath('/admin');
  revalidatePath('/dashboard');

  return {
    success: true,
    is_approved: !currentStatus,
  };
}
