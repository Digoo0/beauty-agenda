export const onlyDigits = (v: string) => v.replace(/\D/g, '');

/** Máscara BR: (11) 98765-4321 / (11) 3456-7890 */
export function maskPhone(v: string): string {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const isValidBRPhone = (v: string) => {
  const d = onlyDigits(v);
  return d.length === 10 || d.length === 11;
};

/** Adiciona DDI 55 a números nacionais. */
export function toWhatsAppNumber(phone: string): string {
  const d = onlyDigits(phone);
  return d.length === 10 || d.length === 11 ? `55${d}` : d;
}

export function whatsappLink(phone: string | null | undefined, text: string): string {
  const base = phone ? `https://wa.me/${toWhatsAppNumber(phone)}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(text)}`;
}
