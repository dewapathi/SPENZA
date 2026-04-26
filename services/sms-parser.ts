import { Transaction } from '@/types';
import { generateId } from '@/utils/format';

interface ParsedSMS {
  amount: number;
  type: 'income' | 'expense';
  category: string;
  note: string;
}

const BANK_PATTERNS: { pattern: RegExp; handler: (m: RegExpMatchArray) => ParsedSMS | null }[] = [
  // Sampath Bank: "Your Sampath Bank A/C ... debited Rs.XXX"
  {
    pattern: /sampath.*(?:debited|debit).*Rs\.?\s*([\d,]+\.?\d*)/i,
    handler: m => ({ amount: parseAmount(m[1]), type: 'expense', category: 'other', note: 'Sampath Bank Debit' }),
  },
  // Sampath Bank credit
  {
    pattern: /sampath.*(?:credited|credit).*Rs\.?\s*([\d,]+\.?\d*)/i,
    handler: m => ({ amount: parseAmount(m[1]), type: 'income', category: 'salary', note: 'Sampath Bank Credit' }),
  },
  // Commercial Bank
  {
    pattern: /commercial bank.*(?:debited|dr).*Rs\.?\s*([\d,]+\.?\d*)/i,
    handler: m => ({ amount: parseAmount(m[1]), type: 'expense', category: 'other', note: 'Commercial Bank Debit' }),
  },
  // Dialog / Mobitel bill
  {
    pattern: /(?:dialog|mobitel).*Rs\.?\s*([\d,]+\.?\d*)/i,
    handler: m => ({ amount: parseAmount(m[1]), type: 'expense', category: 'telecom', note: 'Telecom Bill' }),
  },
  // Generic debit
  {
    pattern: /(?:debited|debit|spent|paid).*Rs\.?\s*([\d,]+\.?\d*)/i,
    handler: m => ({ amount: parseAmount(m[1]), type: 'expense', category: 'other', note: 'Bank Debit' }),
  },
  // Generic credit
  {
    pattern: /(?:credited|credit|received).*Rs\.?\s*([\d,]+\.?\d*)/i,
    handler: m => ({ amount: parseAmount(m[1]), type: 'income', category: 'other', note: 'Bank Credit' }),
  },
];

function parseAmount(str: string): number {
  return parseFloat(str.replace(/,/g, ''));
}

function detectCategory(sms: string): string {
  const s = sms.toLowerCase();
  if (/dialog|mobitel|hutch/.test(s)) return 'telecom';
  if (/fuel|petrol|ceypetco|lak auto/.test(s)) return 'fuel';
  if (/supermarket|keells|arpico|cargills|laugfs/.test(s)) return 'groceries';
  if (/restaurant|kfc|mcdonalds|pizza|burger/.test(s)) return 'food';
  if (/electricity|water|leco|nwsdb/.test(s)) return 'bills';
  if (/hospital|pharmacy|health|doctor/.test(s)) return 'health';
  if (/salary|payroll/.test(s)) return 'salary';
  return 'other';
}

export function parseSMS(body: string, date: string): Transaction | null {
  for (const { pattern, handler } of BANK_PATTERNS) {
    const match = body.match(pattern);
    if (match) {
      const result = handler(match);
      if (!result || result.amount <= 0) continue;
      return {
        id: generateId(),
        amount: result.amount,
        type: result.type,
        category: detectCategory(body) !== 'other' ? detectCategory(body) : result.category,
        note: result.note,
        date,
        source: 'sms',
        currency: 'LKR',
      };
    }
  }
  return null;
}
