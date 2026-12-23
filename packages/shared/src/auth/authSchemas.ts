import { z } from 'zod';

export type UserRole = 'aspirant' | 'editor' | 'admin';

export const USER_ROLES: readonly UserRole[] = ['aspirant', 'editor', 'admin'] as const;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(120, 'Full name must be at most 120 characters'),
    email: z.string().trim().toLowerCase().email('Enter a valid email address').max(254),
    password: z
      .string()
      .min(10, 'Password must be at least 10 characters long')
      .max(128, 'Password must be at most 128 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    targetAcademy: z.enum(['IMA', 'INA', 'AFA', 'OTA']).default('IMA'),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email('Enter a valid email address'),
    password: z.string().min(1, 'Password is required').max(128),
  })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required').max(128),
    newPassword: z
      .string()
      .min(10, 'New password must be at least 10 characters long')
      .max(128)
      .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'New password must contain at least one number'),
  })
  .strict()
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from the current password',
    path: ['newPassword'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export interface AuthenticatedUserDTO {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  targetAcademy: 'IMA' | 'INA' | 'AFA' | 'OTA';
  isActive: boolean;
  createdAt: string;
}
