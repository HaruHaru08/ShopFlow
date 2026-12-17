export { type StorefrontProduct } from '../mocks/storefront';
import type { StorefrontProduct as StorefrontProductType } from '../mocks/storefront';

export function formatPrice(value: number): string {
  return `${value.toLocaleString('vi-VN')}đ`;
}

export function renderProductGraphic(icon: StorefrontProductType['icon']) {
  switch (icon) {
    case 'bottle':
    case 'serum':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="25" y="10" width="14" height="8" rx="2" />
          <path d="M22 22h20l2 30H20l2-30z" strokeLinejoin="round" />
          <path d="M26 34h12" strokeLinecap="round" />
        </svg>
      );
    case 'earbuds':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="16" y="18" width="32" height="28" rx="10" />
          <circle cx="26" cy="30" r="4" />
          <circle cx="38" cy="30" r="4" />
          <path d="M24 40h16" strokeLinecap="round" />
        </svg>
      );
    case 'lipstick':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="24" y="30" width="16" height="22" rx="3" />
          <path d="M27 30V16l10-4v18" strokeLinejoin="round" />
        </svg>
      );
    case 'fryer':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="18" y="14" width="28" height="36" rx="8" />
          <path d="M22 36h20M28 42h8" strokeLinecap="round" />
          <circle cx="32" cy="24" r="3" />
        </svg>
      );
    case 'shoe':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M12 38h40v6H12z" strokeLinejoin="round" />
          <path d="M14 38l4-12 10 4 12-6 10 14" strokeLinejoin="round" />
        </svg>
      );
    case 'watch':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="22" y="18" width="20" height="28" rx="6" />
          <path d="M26 18V10h12v8M26 46v8h12v-8M32 28v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'shirt':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M22 14l-10 8 5 7 5-3v24h20V26l5 3 5-7-10-8a10 10 0 0 1-20 0z" strokeLinejoin="round" />
        </svg>
      );
    case 'bag':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="18" y="22" width="28" height="28" rx="4" />
          <path d="M24 22v-4a8 8 0 0 1 16 0v4" />
        </svg>
      );
    case 'thermos':
      return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <rect x="23" y="18" width="18" height="34" rx="5" />
          <path d="M25 18v-5h14v5M23 28h18" />
        </svg>
      );
  }
}
