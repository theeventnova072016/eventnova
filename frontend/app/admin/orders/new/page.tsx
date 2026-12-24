import { createClient } from '@/lib/supabase/server';
import OrderForm from '../order-form';

export default async function NewOrderPage() {
  const supabase = await createClient();
  const { data } = await supabase.from('eventnova_templates').select('slug, name').eq('status','published').order('name');
  return <OrderForm templates={data || []}/>;
}
