import type { UpdateProfileInput, UserProfileDTO } from '@cdsima/shared';
import { UserModel, UserProfileModel } from '../../db/models.js';

export interface UserProfileRepository {
  getProfileByUserId(userId: string): Promise<UserProfileDTO | null>;
  updateProfileByUserId(
    userId: string,
    patch: UpdateProfileInput,
  ): Promise<UserProfileDTO | null>;
}

export class MongoUserProfileRepository implements UserProfileRepository {
  async getProfileByUserId(userId: string): Promise<UserProfileDTO | null> {
    const [user, profile] = await Promise.all([
      UserModel.findById(userId).lean().exec(),
      UserProfileModel.findById(userId).lean().exec(),
    ]);
    if (!user || !profile) return null;
    return {
      userId: user._id,
      email: user.email,
      role: user.role,
      fullName: profile.fullName,
      targetAcademy: profile.targetAcademy,
      targetExamDate: profile.targetExamDate ?? null,
      educationLevel: profile.educationLevel ?? null,
      timezone: profile.timezone,
      dailyStudyGoalMinutes: profile.dailyStudyGoalMinutes,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      updatedAt: profile.updatedAt.toISOString(),
    };
  }

  async updateProfileByUserId(
    userId: string,
    patch: UpdateProfileInput,
  ): Promise<UserProfileDTO | null> {
    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (patch.fullName !== undefined) update.fullName = patch.fullName;
    if (patch.targetAcademy !== undefined) update.targetAcademy = patch.targetAcademy;
    if (patch.targetExamDate !== undefined) update.targetExamDate = patch.targetExamDate;
    if (patch.educationLevel !== undefined) update.educationLevel = patch.educationLevel;
    if (patch.timezone !== undefined) update.timezone = patch.timezone;
    if (patch.dailyStudyGoalMinutes !== undefined) {
      update.dailyStudyGoalMinutes = patch.dailyStudyGoalMinutes;
    }

    const updated = await UserProfileModel.findByIdAndUpdate(
      userId,
      { $set: update },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();

    if (!updated) {
      return null;
    }
    return this.getProfileByUserId(userId);
  }
}
