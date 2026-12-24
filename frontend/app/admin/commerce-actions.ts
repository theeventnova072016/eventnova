'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { createClient } from '@/lib/supabase/server';
import { isAdminEmail } from '@/lib/supabase/admin';
import { syncAdminRole } from '@/lib/supabase/admin-server';

async function adminClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user || !isAdminEmail(data.user.email)) throw new Error('Administrator access required.');
  await syncAdminRole(data.user.id);
  return { supabase, user: data.user };
}

function readText(formData: FormData, key: string, max = 500) {
  return String(formData.get(key) || '').trim().slice(0, max);
}

export async function savePlanAction(formData: FormData) {
  const { supabase } = await adminClient();
  const code = readText(formData, 'code', 40).toLowerCase();
  const name = readText(formData, 'name', 80);
  const price = Number(readText(formData, 'price', 20));
  if (!/^[a-z0-9_-]+$/.test(code) || !name || !Number.isFinite(price) || price < 0 || price > 10000000) throw new Error('Enter a valid plan name and price.');
  const features = readText(formData, 'features', 2000).split('\n').map((item) => item.trim()).filter(Boolean).slice(0, 30);
  const isActive = formData.get('is_active') === 'on';
  const { error } = await supabase.from('eventnova_plans').upsert({
    code, name, price_minor: Math.round(price * 100), currency: 'PKR', features, is_active: isActive, updated_at: new Date().toISOString(),
  }, { onConflict: 'code' });
  if (error) throw new Error('Could not save plan. Check that the commerce migration is applied.');
  revalidatePath('/admin');
  revalidatePath('/order');
}

export async function saveTemplateAction(formData: FormData) {
  const { supabase, user } = await adminClient();
  const id = readText(formData, 'id', 50);
  const slug = readText(formData, 'slug', 100).toLowerCase();
  const name = readText(formData, 'name', 120);
  const categorySlug = readText(formData, 'category_slug', 40).toLowerCase();
  const status = readText(formData, 'status', 20);
  const coverImageUrl = readText(formData, 'cover_image_url', 1000);
  const description = readText(formData, 'description', 1000);
  if (!/^[a-z0-9/-]+$/.test(slug) || !name || !['wedding', 'birthday', 'events'].includes(categorySlug) || !['draft', 'published', 'archived'].includes(status)) throw new Error('Enter valid template details.');
  const { data: category, error: categoryError } = await supabase.from('eventnova_categories').select('id').eq('slug', categorySlug).single();
  if (categoryError || !category) throw new Error('Template category was not found.');

  let templateId = id;
  if (templateId) {
    const { error } = await supabase.from('eventnova_templates').update({
      category_id: category.id, slug, name, description, cover_image_url: coverImageUrl || null, status, updated_at: new Date().toISOString(),
    }).eq('id', templateId);
    if (error) throw new Error('Could not update template.');
  } else {
    const { data, error } = await supabase.from('eventnova_templates').insert({
      category_id: category.id, slug, name, description, cover_image_url: coverImageUrl || null, status,
    }).select('id').single();
    if (error || !data) throw new Error('Could not create template.');
    templateId = data.id;
  }

  const { data: latest } = await supabase.from('eventnova_template_versions').select('version').eq('template_id', templateId).order('version', { ascending: false }).limit(1).maybeSingle();
  const { error: versionError } = await supabase.from('eventnova_template_versions').insert({
    template_id: templateId,
    version: Number(latest?.version || 0) + 1,
    renderer_key: `legacy/${slug}`,
    manifest: { template: slug, category: categorySlug, version: Number(latest?.version || 0) + 1 },
    published_at: status === 'published' ? new Date().toISOString() : null,
    created_by: user.id,
  });
  if (versionError) throw new Error('Template was saved but a new version could not be created. Review it in the admin panel.');
  revalidatePath('/admin');
  revalidatePath('/invitations');
  revalidatePath('/order');
}

export async function saveCmsPageAction(formData: FormData) {
  const { supabase, user } = await adminClient();
  const slug = readText(formData, 'slug', 100).toLowerCase();
  const title = readText(formData, 'title', 160);
  const status = readText(formData, 'status', 20);
  const content = readText(formData, 'content', 12000);
  if (!/^[a-z0-9/-]+$/.test(slug) || !title || !['draft', 'published', 'archived'].includes(status)) throw new Error('Enter a valid page title, URL key, and status.');
  const { data: page, error } = await supabase.from('eventnova_website_pages').upsert({
    slug, title, status, seo: {}, published_at: status === 'published' ? new Date().toISOString() : null, created_by: user.id, updated_at: new Date().toISOString(),
  }, { onConflict: 'slug' }).select('id').single();
  if (error || !page) throw new Error('Could not save CMS page.');
  const { error: sectionError } = await supabase.from('eventnova_page_sections').upsert({
    page_id: page.id, section_key: 'main', section_type: 'rich_text', sort_order: 0, is_visible: true, content: { body: content }, updated_at: new Date().toISOString(),
  }, { onConflict: 'page_id,section_key' });
  if (sectionError) throw new Error('Page saved, but its content section could not be saved.');
  revalidatePath('/admin');
  revalidatePath(`/${slug}`);
}

export async function setInvitationStatusAction(invitationId: string, status: string) {
  const { supabase } = await adminClient();
  if (!invitationId || !['draft', 'published', 'disabled', 'expired'].includes(status)) throw new Error('Invitation status is invalid.');
  const { error } = await supabase.from('eventnova_invitations').update({
    status, published_at: status === 'published' ? new Date().toISOString() : null, updated_at: new Date().toISOString(),
  }).eq('id', invitationId);
  if (error) throw new Error('Could not update invitation.');
  revalidatePath('/admin');
}

export async function createAdminOrderAction(formData: FormData) {
  const { supabase } = await adminClient();
  const value = (key: string, max = 200) => String(formData.get(key) || '').trim().slice(0, max);
  const planCode = value('plan_code', 20);
  const templateSlug = value('template_slug', 100);
  const event = { type: value('event_type', 100), date: value('event_date', 20), city: value('event_city', 100), venue: value('event_venue', 180) };
  const customerName = value('customer_name', 120);
  const customerEmail = value('customer_email', 254).toLowerCase();
  const customerPhone = value('customer_phone', 40);
  const occasion = value('occasion', 120);
  if (!customerName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) || !customerPhone || !occasion || Object.values(event).some((part) => !part) || !['signature', 'bespoke'].includes(planCode)) {
    throw new Error('Complete the customer, plan, occasion, and event details before creating this order.');
  }
  if (planCode === 'signature' && !templateSlug) throw new Error('Choose a template for the Signature plan.');
  const { data, error } = await supabase.rpc('eventnova_submit_order', { payload: {
    request_key: randomUUID(), customer_name: customerName, customer_email: customerEmail, customer_phone: customerPhone,
    contact_preference: value('contact_preference', 30), occasion, events: [event], plan_code: planCode,
    template_slug: planCode === 'signature' ? templateSlug : null, payment_method: 'bank_transfer', consent: 'true',
    invitation_details: { internalNotes: value('order_notes', 3000), createdInAdmin: true },
  } });
  if (error || !data?.[0]?.order_id) throw new Error(error?.message || 'Could not create the order. Check the commerce migration and selected template.');
  revalidatePath('/admin/orders');
  redirect(`/admin/orders/${data[0].order_id}`);
}

export async function createCustomerInvitationAction(orderItemId: string, orderId: string) {
  const { supabase } = await adminClient();
  const { data: item, error: itemError } = await supabase.from('eventnova_order_items').select('id, template_id, template_version_id, order_id').eq('id', orderItemId).single();
  if (itemError || !item || item.order_id !== orderId) throw new Error('Order item was not found.');
  const { data: invitation, error } = await supabase.from('eventnova_invitations').upsert({
    order_item_id: item.id, template_id: item.template_id, template_version_id: item.template_version_id,
    status: 'draft', content: {}, updated_at: new Date().toISOString(),
  }, { onConflict: 'order_item_id' }).select('id').single();
  if (error || !invitation) throw new Error('Could not prepare the customer invitation.');
  revalidatePath(`/admin/orders/${orderId}`);
}

export async function createCustomerLinkAction(invitationId: string, orderId: string) {
  const { supabase } = await adminClient();
  const { data: invitation, error } = await supabase.from('eventnova_invitations').select('id, eventnova_order_items(eventnova_orders(status))').eq('id', invitationId).single();
  if (error || !invitation) throw new Error('Invitation was not found.');
  const item = Array.isArray(invitation.eventnova_order_items) ? invitation.eventnova_order_items[0] : invitation.eventnova_order_items;
  const order = Array.isArray(item?.eventnova_orders) ? item.eventnova_orders[0] : item?.eventnova_orders;
  if (!['paid', 'in_progress', 'completed'].includes(order?.status || '')) throw new Error('Verify payment before publishing a customer invitation link.');
  const { error: publishError } = await supabase.from('eventnova_invitations').update({ status: 'published', published_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', invitation.id);
  if (publishError) throw new Error('Could not publish the customer invitation.');
  const token = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const { error: linkError } = await supabase.from('eventnova_invitation_links').insert({ invitation_id: invitation.id, token_hash: tokenHash, label: 'customer' });
  if (linkError) throw new Error('Could not create the customer invitation link.');
  revalidatePath(`/admin/orders/${orderId}`);
  redirect(`/admin/orders/${orderId}?customerLink=${encodeURIComponent(`/i/${token}`)}`);
}

export async function savePaymentReferenceAction(paymentId: string, orderId: string, formData: FormData) {
  const { supabase } = await adminClient();
  const reference = String(formData.get('reference') || '').trim().slice(0, 120);
  if (!paymentId || !reference) throw new Error('Enter the customer payment reference.');
  const { error } = await supabase.from('eventnova_payments').update({ provider_reference: reference, status: 'submitted', updated_at: new Date().toISOString() }).eq('id', paymentId);
  if (error) throw new Error('Could not save the payment reference.');
  revalidatePath(`/admin/orders/${orderId}`);
}

export async function saveWebsiteSettingsAction(formData: FormData) {
  const { supabase, user } = await adminClient();
  const read = (key: string, max = 500) => String(formData.get(key) || '').trim().slice(0, max);
  const siteName = read('site_name', 80);
  const headerLogoUrl = read('header_logo_url', 1000);
  const footerLogoUrl = read('footer_logo_url', 1000);
  const contactEmail = read('contact_email', 254);
  const contactRecipientEmail = read('contact_recipient_email', 254);
  const whatsappNumber = read('whatsapp_number', 40);
  const validImage = (value: string) => value.startsWith('/') || (value.startsWith('https://') && URL.canParse(value));
  if (!siteName || !validImage(headerLogoUrl) || !validImage(footerLogoUrl) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactRecipientEmail)) {
    throw new Error('Enter a site name, valid logo paths, and valid contact email addresses.');
  }
  const { error } = await supabase.from('eventnova_settings').upsert({
    key: 'website', value: { siteName, headerLogoUrl, footerLogoUrl, contactEmail, contactRecipientEmail, whatsappNumber },
    updated_by: user.id, updated_at: new Date().toISOString(),
  }, { onConflict: 'key' });
  if (error) throw new Error('Could not save website settings. Check service-role setup and the commerce migration.');
  for (const route of ['/', '/contact', '/about', '/faq', '/pricing', '/invitations']) revalidatePath(route);
}
