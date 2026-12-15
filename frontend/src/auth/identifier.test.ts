import { describe, expect, it } from 'vitest';
import { splitEmailOrPhone } from './identifier';

describe('splitEmailOrPhone', () => {
  it.each([
    ['ban@example.com', { email: 'ban@example.com', phone: undefined }],
    ['  Ban@Example.COM ', { email: 'ban@example.com', phone: undefined }],
    ['0912345678', { email: undefined, phone: '0912345678' }],
    ['+84912345678', { email: undefined, phone: '+84912345678' }],
  ])('%s → %j', (input, expected) => {
    expect(splitEmailOrPhone(input)).toEqual(expected);
  });

  it.each(['abc', '123', '12345678', '123456789012', 'a@b', '@example.com'])('"%s" → null', (input) => {
    expect(splitEmailOrPhone(input)).toBeNull();
  });
});
