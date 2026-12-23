import {
  computeExamCountdown,
  type DashboardStudyItemDTO,
  type DashboardSummaryDTO,
  type RecentTestResultDTO,
  type RevisionReminderDTO,
  type SubjectCompletionItemDTO,
  type WeakSubjectDTO,
} from '@cdsima/shared';
import {
  OlqAssessmentModel,
  RevisionScheduleModel,
  SsbPracticeRecordModel,
  StudySessionModel,
  SubjectModel,
  TestModel,
  TestResultModel,
  TopicModel,
  UserProfileModel,
  UserProgressModel,
} from '../../db/models.js';

export interface DashboardRepository {
  getDashboardSummary(userId: string, now?: Date): Promise<DashboardSummaryDTO | null>;
}

/**
 * MongoDB implementation — strictly scoped to authenticated userId.
 * Returns honest zeros / empty arrays / null when no records exist.
 */
export class MongoDashboardRepository implements DashboardRepository {
  async getDashboardSummary(
    userId: string,
    now: Date = new Date(),
  ): Promise<DashboardSummaryDTO | null> {
    const profile = await UserProfileModel.findById(userId).lean().exec();
    if (!profile) return null;

    const startOfDay = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    const startOfNextDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const [
      subjects,
      topics,
      progressDocs,
      completedSessions,
      todaysSessions,
      upcomingSessions,
      dueRevisions,
      allResults,
      tests,
      ssbRecords,
      olqNumbers,
    ] = await Promise.all([
      SubjectModel.find({ isPublished: true }).sort({ displayOrder: 1, name: 1 }).lean().exec(),
      TopicModel.find({ isPublished: true }).lean().exec(),
      UserProgressModel.find({ userId, status: 'completed' }).lean().exec(),
      StudySessionModel.find({ userId, status: 'completed' }).select('actualMinutes').lean().exec(),
      StudySessionModel.find({
        userId,
        scheduledStart: { $gte: startOfDay, $lt: startOfNextDay },
      })
        .sort({ scheduledStart: 1 })
        .limit(20)
        .lean()
        .exec(),
      StudySessionModel.find({
        userId,
        status: { $in: ['pending', 'in_progress'] },
        scheduledStart: { $gte: startOfNextDay },
      })
        .sort({ scheduledStart: 1 })
        .limit(10)
        .lean()
        .exec(),
      RevisionScheduleModel.find({ userId, status: 'due' })
        .sort({ nextReviewAt: 1 })
        .limit(10)
        .lean()
        .exec(),
      TestResultModel.find({ userId }).sort({ evaluatedAt: -1 }).lean().exec(),
      TestModel.find({}).select('_id title subjectId').lean().exec(),
      SsbPracticeRecordModel.find({ userId }).select('moduleType').lean().exec(),
      OlqAssessmentModel.distinct('olqNumber', { userId }).exec(),
    ]);

    const completedTopicSet = new Set(progressDocs.map((p) => p.topicId));
    const testMap = new Map(tests.map((t) => [t._id, t]));

    const topicsBySubject = new Map<string, string[]>();
    for (const topic of topics) {
      const list = topicsBySubject.get(topic.subjectId) ?? [];
      list.push(topic._id);
      topicsBySubject.set(topic.subjectId, list);
    }

    const accuracyBySubject = new Map<string, number[]>();
    for (const res of allResults) {
      const test = testMap.get(res.testId);
      if (!test?.subjectId) continue;
      const arr = accuracyBySubject.get(test.subjectId) ?? [];
      arr.push(res.accuracyPct);
      accuracyBySubject.set(test.subjectId, arr);
    }

    const subjectProgress: SubjectCompletionItemDTO[] = subjects.map((s) => {
      const subjectTopicIds = topicsBySubject.get(s._id) ?? [];
      const totalTopics = subjectTopicIds.length;
      const completedTopics = subjectTopicIds.filter((id) => completedTopicSet.has(id)).length;
      const accs = accuracyBySubject.get(s._id) ?? [];
      const averageAccuracyPct =
        accs.length > 0
          ? Math.round((accs.reduce((sum, v) => sum + v, 0) / accs.length) * 100) / 100
          : null;
      return {
        subjectId: s._id,
        slug: s.slug,
        name: s.name,
        category: s.category,
        totalTopics,
        completedTopics,
        completionPct:
          totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 10000) / 100 : null,
        averageAccuracyPct,
      };
    });

    const totalTopics = subjectProgress.reduce((acc, s) => acc + s.totalTopics, 0);
    const completedTopics = subjectProgress.reduce((acc, s) => acc + s.completedTopics, 0);
    const totalStudyMinutesLogged = completedSessions.reduce(
      (sum, s) => sum + (s.actualMinutes ?? 0),
      0,
    );

    const mapStudy = (row: {
      _id: string;
      title: string;
      sessionType: string;
      scheduledStart: Date;
      scheduledEnd: Date;
      status: string;
      subjectName: string | null;
    }): DashboardStudyItemDTO => ({
      id: row._id,
      title: row.title,
      sessionType: row.sessionType,
      scheduledStart: row.scheduledStart.toISOString(),
      scheduledEnd: row.scheduledEnd.toISOString(),
      status: row.status,
      subjectName: row.subjectName ?? null,
    });

    const revisionReminders: RevisionReminderDTO[] = dueRevisions.map((r) => ({
      id: r._id,
      topicId: r.topicId ?? null,
      label: r.label,
      nextReviewAt: r.nextReviewAt.toISOString(),
      status: r.status,
    }));

    const recentResults: RecentTestResultDTO[] = allResults.slice(0, 5).map((r) => ({
      attemptId: r._id,
      testId: r.testId,
      testTitle: testMap.get(r.testId)?.title ?? 'Mock Test',
      rawScore: r.rawScore,
      maxScore: r.maxScore,
      accuracyPct: r.accuracyPct,
      evaluatedAt: r.evaluatedAt.toISOString(),
    }));

    const weakSubjects: WeakSubjectDTO[] = subjectProgress
      .filter((s) => s.averageAccuracyPct !== null && s.averageAccuracyPct < 60)
      .sort((a, b) => (a.averageAccuracyPct ?? 0) - (b.averageAccuracyPct ?? 0))
      .slice(0, 5)
      .map((s) => ({
        subjectId: s.subjectId,
        subjectName: s.name,
        averageAccuracyPct: s.averageAccuracyPct ?? 0,
        attemptsCount: (accuracyBySubject.get(s.subjectId) ?? []).length,
      }));

    const completedModules = Array.from(new Set(ssbRecords.map((r) => r.moduleType)));

    return {
      generatedAt: now.toISOString(),
      user: {
        id: profile._id,
        fullName: profile.fullName,
        targetAcademy: profile.targetAcademy,
        dailyStudyGoalMinutes: profile.dailyStudyGoalMinutes,
      },
      examCountdown: computeExamCountdown(profile.targetExamDate ?? null, now),
      overallProgress: {
        totalTopics,
        completedTopics,
        completionPct:
          totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 10000) / 100 : null,
        totalStudyMinutesLogged,
        totalMockTestsTaken: allResults.length,
        dataAvailability: totalTopics > 0 ? 'available' : 'no_curriculum_seeded',
      },
      subjectProgress,
      todaysStudyPlan: todaysSessions.map(mapStudy),
      upcomingTasks: upcomingSessions.map(mapStudy),
      revisionReminders,
      recentResults,
      weakSubjects,
      ssbProgress: {
        totalPracticeEntries: ssbRecords.length,
        completedModules,
        olqsAssessedCount: olqNumbers.length,
        totalOlqs: 15,
      },
    };
  }
}
