import { describe, expect, it } from 'vitest';
import { changePasswordSchema, loginSchema, registerSchema } from './authSchemas.js';

describe('Auth Validation Schemas', () => {
  it('accepts valid registration input and normalizes email/name', () => {
    const parsed = registerSchema.parse({
      fullName: '  Vikram Batra  ',
      email: '  Cadet@Example.COM  ',
      password: 'StrongPassword1',
      targetAcademy: 'IMA',
    });
    expect(parsed.fullName).toBe('Vikram Batra');
    expect(parsed.email).toBe('cadet@example.com');
  });

  it('rejects weak passwords, bad emails, and unexpected role injection', () => {
    expect(
      registerSchema.safeParse({
        fullName: 'Test User',
        email: 'not-an-email',
        password: 'weak',
      }).success,
    ).toBe(false);

    // Must strictly reject role escalation attempts
    const escalated = registerSchema.safeParse({
      fullName: 'Test User',
      email: 'user@example.com',
      password: 'StrongPassword1',
      role: 'admin',
    });
    expect(escalated.success).toBe(false);
  });

  it('rejects empty login credentials', () => {
    expect(loginSchema.safeParse({ email: '', password: '' }).success).toBe(false);
  });

  it('rejects reusing the same password in changePasswordSchema', () => {
    const res = changePasswordSchema.safeParse({
      currentPassword: 'StrongPassword1',
      newPassword: 'StrongPassword1',
    });
    expect(res.success).toBe(false);
  });
});
