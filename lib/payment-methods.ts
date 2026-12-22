import { readFile } from 'node:fs/promises';
import path from 'node:path';

export type PaymentMethodName = 'JazzCash' | 'Easypaisa' | 'Bank transfer';
export type PaymentMethodSettings = Record<PaymentMethodName, { accountTitle: string; number: string }>;

const defaults: PaymentMethodSettings = {
  JazzCash: { accountTitle: 'EventNova Demo', number: '0300 000 0000' },
  Easypaisa: { accountTitle: 'EventNova Demo', number: '0300 000 0001' },
  'Bank transfer': { accountTitle: 'EventNova Demo', number: '0000-0000-000000' },
};

export async function getPaymentMethodSettings(): Promise<PaymentMethodSettings> {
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
