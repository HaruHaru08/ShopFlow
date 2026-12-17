import { splitEmailOrPhone } from './identifier';

export const AUTH_MESSAGES = {
  identifierRequired: 'Vui lòng nhập email hoặc số điện thoại',
  identifierInvalid: 'Email hoặc số điện thoại không hợp lệ',
  passwordRequired: 'Vui lòng nhập mật khẩu',
  passwordMin: 'Mật khẩu tối thiểu 8 ký tự',
  passwordMax: 'Mật khẩu tối đa 100 ký tự',
  fullNameRequired: 'Vui lòng nhập họ và tên',
  fullNameMax: 'Họ và tên tối đa 255 ký tự',
  confirmRequired: 'Vui lòng nhập lại mật khẩu',
  confirmMismatch: 'Mật khẩu nhập lại không khớp',
  termsRequired: 'Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật',
} as const;

export interface LoginForm {
  identifier: string;
  password: string;
}

export type LoginField = keyof LoginForm;
export type LoginErrors = Partial<Record<LoginField, string>>;

export interface RegisterForm {
  fullName: string;
  emailOrPhone: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

export type RegisterField = keyof RegisterForm;
export type RegisterErrors = Partial<Record<RegisterField, string>>;

export function validateLoginField(field: LoginField, form: LoginForm): string | undefined {
  switch (field) {
    case 'identifier': {
      const value = form.identifier.trim();
      if (!value) return AUTH_MESSAGES.identifierRequired;
      return splitEmailOrPhone(value) ? undefined : AUTH_MESSAGES.identifierInvalid;
    }
    case 'password':
      return form.password ? undefined : AUTH_MESSAGES.passwordRequired;
  }
}

export function validateLogin(form: LoginForm): LoginErrors {
  const errors: LoginErrors = {};
  for (const field of ['identifier', 'password'] as const) {
    const message = validateLoginField(field, form);
    if (message) errors[field] = message;
  }
  return errors;
}

export function validateRegisterField(field: RegisterField, form: RegisterForm): string | undefined {
  switch (field) {
    case 'fullName': {
      const value = form.fullName.trim();
      if (!value) return AUTH_MESSAGES.fullNameRequired;
      return value.length > 255 ? AUTH_MESSAGES.fullNameMax : undefined;
    }
    case 'emailOrPhone': {
      const value = form.emailOrPhone.trim();
      if (!value) return AUTH_MESSAGES.identifierRequired;
      return splitEmailOrPhone(value) ? undefined : AUTH_MESSAGES.identifierInvalid;
    }
    case 'password':
      if (!form.password) return AUTH_MESSAGES.passwordRequired;
      if (form.password.length < 8) return AUTH_MESSAGES.passwordMin;
      return form.password.length > 100 ? AUTH_MESSAGES.passwordMax : undefined;
    case 'confirmPassword':
      if (!form.confirmPassword) return AUTH_MESSAGES.confirmRequired;
      return form.confirmPassword === form.password ? undefined : AUTH_MESSAGES.confirmMismatch;
    case 'terms':
      return form.terms ? undefined : AUTH_MESSAGES.termsRequired;
  }
}

export function validateRegister(form: RegisterForm): RegisterErrors {
  const errors: RegisterErrors = {};
  for (const field of ['fullName', 'emailOrPhone', 'password', 'confirmPassword', 'terms'] as const) {
    const message = validateRegisterField(field, form);
    if (message) errors[field] = message;
  }
  return errors;
}
