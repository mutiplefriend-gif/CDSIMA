import crypto from 'node:crypto';
import type { AuthenticatedUserDTO, UserRole } from '@cdsima/shared';
import { withMongoTransaction } from '../../config/db.js';
import { SessionModel, UserModel, UserProfileModel } from '../../db/models.js';

export interface StoredUserRecord extends AuthenticatedUserDTO {
  passwordHash: string;
}

export interface CreateUserParams {
  email: string;
  passwordHash: string;
  fullName: string;
  targetAcademy: 'IMA' | 'INA' | 'AFA' | 'OTA';
  role: UserRole;
}

export interface AuthRepository {
  findByEmail(email: string): Promise<StoredUserRecord | null>;
  findById(id: string): Promise<StoredUserRecord | null>;
  createUser(params: CreateUserParams): Promise<AuthenticatedUserDTO>;
  updatePassword(userId: string, newPasswordHash: string): Promise<void>;
  updatePasswordAndRevokeSessions(userId: string, newPasswordHash: string): Promise<void>;
  updateLastLogin(userId: string): Promise<void>;
}

export class MongoAuthRepository implements AuthRepository {
  async findByEmail(email: string): Promise<StoredUserRecord | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await UserModel.findOne({ email: normalizedEmail }).lean().exec();
    if (!user) return null;
    const profile = await UserProfileModel.findById(user._id).lean().exec();
    if (!profile) return null;
    return {
      id: user._id,
      email: user.email,
      passwordHash: user.passwordHash,
      fullName: profile.fullName,
      role: user.role,
      targetAcademy: profile.targetAcademy,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
    };
  }

  async findById(id: string): Promise<StoredUserRecord | null> {
    const user = await UserModel.findById(id).lean().exec();
    if (!user) return null;
    const profile = await UserProfileModel.findById(user._id).lean().exec();
    if (!profile) return null;
    return {
      id: user._id,
      email: user.email,
      passwordHash: user.passwordHash,
      fullName: profile.fullName,
      role: user.role,
      targetAcademy: profile.targetAcademy,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
    };
  }

  async createUser(params: CreateUserParams): Promise<AuthenticatedUserDTO> {
    const userId = crypto.randomUUID();
    const normalizedEmail = params.email.trim().toLowerCase();
    const now = new Date();

    await withMongoTransaction(async (session) => {
      await UserModel.create(
        [
          {
            _id: userId,
            email: normalizedEmail,
            passwordHash: params.passwordHash,
            role: params.role,
            isActive: true,
            lastLoginAt: null,
            createdAt: now,
            updatedAt: now,
          },
        ],
        { session },
      );

      await UserProfileModel.create(
        [
          {
            _id: userId,
            fullName: params.fullName.trim(),
            targetAcademy: params.targetAcademy,
            targetExamDate: null,
            educationLevel: null,
            timezone: 'Asia/Kolkata',
            dailyStudyGoalMinutes: 120,
            createdAt: now,
            updatedAt: now,
          },
        ],
        { session },
      );
    });

    return {
      id: userId,
      email: normalizedEmail,
      fullName: params.fullName.trim(),
      role: params.role,
      targetAcademy: params.targetAcademy,
      isActive: true,
      createdAt: now.toISOString(),
    };
  }

  async updatePassword(userId: string, newPasswordHash: string): Promise<void> {
    await UserModel.updateOne(
      { _id: userId },
      { $set: { passwordHash: newPasswordHash, updatedAt: new Date() } },
    ).exec();
  }

  async updatePasswordAndRevokeSessions(userId: string, newPasswordHash: string): Promise<void> {
    await withMongoTransaction(async (session) => {
      const updateRes = await UserModel.updateOne(
        { _id: userId },
        { $set: { passwordHash: newPasswordHash, updatedAt: new Date() } },
        { session },
      ).exec();
      if (updateRes.matchedCount !== 1) {
        throw new Error('User record not found during password update');
      }
      await SessionModel.deleteMany({ userId }, { session }).exec();
    });
  }

  async updateLastLogin(userId: string): Promise<void> {
    await UserModel.updateOne(
      { _id: userId },
      { $set: { lastLoginAt: new Date() } },
    ).exec();
  }
}
