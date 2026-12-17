import { describe, expect, it } from 'vitest';
import {
  validateLogin,
  validateLoginField,
  validateRegister,
  validateRegisterField,
  type LoginForm,
  type RegisterForm,
} from './validation';

const validLogin: LoginForm = { identifier: 'admin@shopflow.vn', password: 'Admin@2026' };

const validRegister: RegisterForm = {
  fullName: 'Nguyễn Văn A',
  emailOrPhone: '0901234567',
  password: 'Abcd@1234',
  confirmPassword: 'Abcd@1234',
  terms: true,
};

describe('validateLogin', () => {
  it('hợp lệ với email hoặc số điện thoại đúng định dạng', () => {
    expect(validateLogin(validLogin)).toEqual({});
    expect(validateLogin({ identifier: '0901234567', password: 'x' })).toEqual({});
    expect(validateLogin({ identifier: '+84912345678', password: 'x' })).toEqual({});
  });

  it('báo lỗi riêng cho từng trường khi bỏ trống', () => {
    expect(validateLogin({ identifier: '   ', password: '' })).toEqual({
      identifier: 'Vui lòng nhập email hoặc số điện thoại',
      password: 'Vui lòng nhập mật khẩu',
    });
  });

  it('báo lỗi định dạng khi email/số điện thoại sai', () => {
    expect(validateLoginField('identifier', { identifier: 'abc', password: 'x' })).toBe(
      'Email hoặc số điện thoại không hợp lệ',
    );
    expect(validateLoginField('identifier', { identifier: '123', password: 'x' })).toBe(
      'Email hoặc số điện thoại không hợp lệ',
    );
  });
});

describe('validateRegister', () => {
  it('hợp lệ khi đủ dữ liệu (email hoặc số điện thoại)', () => {
    expect(validateRegister(validRegister)).toEqual({});
    expect(validateRegister({ ...validRegister, emailOrPhone: 'ban@example.com' })).toEqual({});
  });

  it('báo lỗi riêng cho từng trường khi bỏ trống hết', () => {
    expect(
      validateRegister({
        fullName: '',
        emailOrPhone: '',
        password: '',
        confirmPassword: '',
        terms: false,
      }),
    ).toEqual({
      fullName: 'Vui lòng nhập họ và tên',
      emailOrPhone: 'Vui lòng nhập email hoặc số điện thoại',
      password: 'Vui lòng nhập mật khẩu',
      confirmPassword: 'Vui lòng nhập lại mật khẩu',
      terms: 'Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật',
    });
  });

  it('kiểm tra độ dài mật khẩu, khớp mật khẩu và định dạng liên hệ', () => {
    expect(validateRegisterField('password', { ...validRegister, password: '123' })).toBe(
      'Mật khẩu tối thiểu 8 ký tự',
    );
    expect(validateRegisterField('password', { ...validRegister, password: 'a'.repeat(101) })).toBe(
      'Mật khẩu tối đa 100 ký tự',
    );
    expect(validateRegisterField('confirmPassword', { ...validRegister, confirmPassword: 'khac' })).toBe(
      'Mật khẩu nhập lại không khớp',
    );
    expect(validateRegisterField('emailOrPhone', { ...validRegister, emailOrPhone: 'abc' })).toBe(
      'Email hoặc số điện thoại không hợp lệ',
    );
    expect(validateRegisterField('fullName', { ...validRegister, fullName: '   ' })).toBe(
      'Vui lòng nhập họ và tên',
    );
    expect(validateRegisterField('terms', { ...validRegister, terms: false })).toBe(
      'Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật',
    );
  });
});
