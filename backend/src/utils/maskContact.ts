export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "XXXX";
  const last3 = digits.slice(-3);
  if (digits.length >= 12 && digits.startsWith("91")) {
    return `+91 XXXXXXX${last3}`;
  }
  if (phone.startsWith("+")) {
    const country = phone.slice(0, phone.length - digits.length + Math.min(3, digits.length));
    return `${country}${"X".repeat(Math.max(7, digits.length - 6))}${digits.slice(-3)}`;
  }
  return `${"X".repeat(Math.max(7, digits.length - 3))}${last3}`;
}

export function maskWhatsApp(whatsapp: string): string {
  return maskPhone(whatsapp);
}
