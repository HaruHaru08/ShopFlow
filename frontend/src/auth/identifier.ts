// Nhận dạng ô "Email/SĐT" theo Figma (1 ô duy nhất): có @ → email, số điện thoại → phone, khác → lỗi.
// Ruling: chấp nhận + trước số (VD +84912345678) vì người Việt hay nhập kèm mã vùng; sau khi bỏ dấu + phải 9-11 chữ số.
export interface EmailOrPhone {
  email?: string;
  phone?: string;
}

export function splitEmailOrPhone(value: string): EmailOrPhone | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? { email: trimmed.toLowerCase() } : null;
  }
  if (/^\+?\d{9,11}$/.test(trimmed)) {
    return { phone: trimmed };
  }
  return null;
}
