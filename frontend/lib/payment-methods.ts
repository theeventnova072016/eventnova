import { readFile } from 'node:fs/promises';
import path from 'node:path';

export type PaymentMethodName = 'JazzCash' | 'Easypaisa' | 'Bank transfer';
export type PaymentMethodSettings = Record<PaymentMethodName, { accountTitle: string; number: string }>;
export type CommercePlanPrices = { Signature: number; Bespoke: number };

const defaults: PaymentMethodSettings = {
  JazzCash: { accountTitle: 'EventNova Demo', number: '0300 000 0000' },
  Easypaisa: { accountTitle: 'EventNova Demo', number: '0300 000 0001' },
  'Bank transfer': { accountTitle: 'EventNova Demo', number: '0000-0000-000000' },
};

export async function getPaymentMethodSettings(): Promise<PaymentMethodSettings> {
  try {
    const apiBase = process.env.LARAVEL_API_URL || 'http://127.0.0.1:8000/api';
    const response = await fetch(`${apiBase.replace(/\/$/, '')}/site-settings`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    const data = await response.json();
    if (response.ok && data?.paymentMethods) {
      return Object.fromEntries(Object.entries(defaults).map(([method, fallback]) => {
        const value = data.paymentMethods[method as PaymentMethodName];
        return [method, {
          accountTitle: typeof value?.accountTitle === 'string' ? value.accountTitle : fallback.accountTitle,
          number: typeof value?.number === 'string' ? value.number : fallback.number,
        }];
      })) as PaymentMethodSettings;
    }
  } catch { /* Keep the checkout visible if Laravel is temporarily offline. */ }
  try {
    const contents = await readFile(path.join(process.cwd(), 'data/payment-methods.json'), 'utf8');
    const saved = JSON.parse(contents) as Partial<PaymentMethodSettings>;
    return Object.fromEntries(Object.entries(defaults).map(([method, fallback]) => {
      const value = saved[method as PaymentMethodName];
      return [method, { accountTitle: value?.accountTitle || fallback.accountTitle, number: value?.number || fallback.number }];
    })) as PaymentMethodSettings;
  } catch {
    return defaults;
  }
}

export async function getCommercePlanPrices(): Promise<CommercePlanPrices> {
  const fallback = { Signature: 5000, Bespoke: 15000 };
  try {
    const apiBase = process.env.LARAVEL_API_URL || 'http://127.0.0.1:8000/api';
    const response = await fetch(`${apiBase.replace(/\/$/, '')}/site-settings`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    const data = await response.json();
    if (!response.ok || !Array.isArray(data?.plans)) return fallback;
    return {
      Signature: Number(data.plans.find((plan: { code: string }) => plan.code === 'signature')?.price) || fallback.Signature,
      Bespoke: Number(data.plans.find((plan: { code: string }) => plan.code === 'bespoke')?.price) || fallback.Bespoke,
    };
  } catch { return fallback; }
}
