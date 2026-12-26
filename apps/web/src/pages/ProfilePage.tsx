import { useEffect, useState } from 'react';
import type { AcademyTarget, UserProfileDTO } from '@cdsima/shared';
import { CheckSquare, KeyRound, Square, User as UserIcon } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.js';
import { updateDocumentChecklistApi } from '../features/study/studyApi.js';
import { Alert, Badge, Button, Card, CardHeader, Input, ThemeSwitcher } from '../components/ui/index.js';

const CHECKLIST_STORAGE_KEY = 'cdsima_doc_checklist_v1';

function checklistKeyForUser(userId?: string): string {
  return userId ? `${CHECKLIST_STORAGE_KEY}_${userId}` : CHECKLIST_STORAGE_KEY;
}

const CDS_DOCUMENTS = [
  { id: 'photo-id', label: 'Valid Photo ID (Aadhaar / Passport / Voter ID / DL)' },
  { id: 'tenth-cert', label: 'Class 10th Marksheet & Certificate (DOB proof)' },
  { id: 'twelfth-cert', label: 'Class 12th Marksheet & Certificate' },
  { id: 'grad-docs', label: 'Graduation Degree / Final-Year Bonafide Certificate' },
  { id: 'admit-card', label: 'UPSC CDS Admit Card & Application Copy' },
  { id: 'photos', label: 'Recent Passport-Size Photographs (20+ copies for SSB)' },
  { id: 'ncc-cert', label: 'NCC / Sports / Extra-Curricular Certificates (if applicable)' },
] as const;

function loadLegacyChecklist(userId?: string): Record<string, boolean> {
  try {
    const rawUser = userId ? window.localStorage.getItem(checklistKeyForUser(userId)) : null;
    const rawGuest = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    const raw = rawUser ?? rawGuest;
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

function clearLegacyChecklist(userId?: string) {
  try {
    if (userId) window.localStorage.removeItem(checklistKeyForUser(userId));
    window.localStorage.removeItem(CHECKLIST_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup errors
  }
}

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<UserProfileDTO | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [targetAcademy, setTargetAcademy] = useState<AcademyTarget>('IMA');
  const [targetExamDate, setTargetExamDate] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [dailyStudyGoalMinutes, setDailyStudyGoalMinutes] = useState('180');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMessage, setPwMessage] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);
  const [updatingPw, setUpdatingPw] = useState(false);

  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [checklistError, setChecklistError] = useState<string | null>(null);
  const [checklistSynced, setChecklistSynced] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/users/profile', { credentials: 'include' })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
          setLoadError(body.error?.message ?? 'Unable to load profile from server.');
          return;
        }
        const data = (await res.json()) as { profile: UserProfileDTO };
        setProfile(data.profile);
        setFullName(data.profile.fullName);
        setTargetAcademy(data.profile.targetAcademy);
        setTargetExamDate(data.profile.targetExamDate ?? '');
        setEducationLevel(data.profile.educationLevel ?? '');
        setTimezone(data.profile.timezone);
        setDailyStudyGoalMinutes(String(data.profile.dailyStudyGoalMinutes));

        const serverChecklist =
          data.profile.documentChecklist && typeof data.profile.documentChecklist === 'object'
            ? data.profile.documentChecklist
            : {};
        const legacy = loadLegacyChecklist(user?.id);
        const validIds = new Set<string>(CDS_DOCUMENTS.map((d) => d.id));
        const filteredLegacy: Record<string, boolean> = {};
        for (const [k, v] of Object.entries(legacy)) {
          if (validIds.has(k) && !(k in serverChecklist)) {
            filteredLegacy[k] = Boolean(v);
          }
        }
        if (Object.keys(filteredLegacy).length > 0) {
          try {
            const migrated = await updateDocumentChecklistApi(filteredLegacy, 'merge_missing');
            if (!active) return;
            setCheckedDocs(migrated.documentChecklist);
            clearLegacyChecklist(user?.id);
            setChecklistSynced(true);
            return;
          } catch {
            // Fall through to showing server checklist if migration fails
          }
        }
        setCheckedDocs(serverChecklist);
        setChecklistSynced(true);
      })
      .catch(() => {
        if (!active) return;
        setLoadError('Network error while loading profile.');
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    const goal = Number(dailyStudyGoalMinutes);
    if (!Number.isInteger(goal) || goal < 15 || goal > 960) {
      setSaveError('Daily study goal must be a whole number between 15 and 960 minutes.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName: fullName.trim(),
          targetAcademy,
          targetExamDate: targetExamDate.trim() ? targetExamDate.trim() : null,
          educationLevel: educationLevel.trim() ? educationLevel.trim() : null,
          timezone: timezone.trim(),
          dailyStudyGoalMinutes: goal,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        profile?: UserProfileDTO;
        error?: { message?: string };
      };
      if (!res.ok || !body.profile) {
        setSaveError(body.error?.message ?? 'Failed to save profile.');
        return;
      }
      setProfile(body.profile);
      setSaveMessage('Profile saved successfully.');
      await refreshUser();
    } catch {
      setSaveError('Network error while saving profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPwMessage(null);
    setPwError(null);

    if (!currentPassword || newPassword.length < 10) {
      setPwError('Enter your current password and a new password (min 10 characters).');
      return;
    }
    if (currentPassword === newPassword) {
      setPwError('New password must be different from your current password.');
      return;
    }

    setUpdatingPw(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      if (!res.ok) {
        setPwError(body.error?.message ?? 'Failed to update password.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setPwMessage('Password updated successfully.');
    } catch {
      setPwError('Network error while updating password.');
    } finally {
      setUpdatingPw(false);
    }
  }

  function toggleDocument(docId: string) {
    const nextVal = !checkedDocs[docId];
    setChecklistError(null);
    setCheckedDocs((prev) => ({ ...prev, [docId]: nextVal }));
    void updateDocumentChecklistApi({ [docId]: nextVal }, 'replace')
      .then((res) => {
        setCheckedDocs(res.documentChecklist);
        setChecklistSynced(true);
      })
      .catch((err) => {
        setCheckedDocs((prev) => ({ ...prev, [docId]: !nextVal }));
        setChecklistError(
          err instanceof Error ? err.message : 'Unable to save checklist change to server.',
        );
      });
  }

  const readyCount = CDS_DOCUMENTS.filter((doc) => checkedDocs[doc.id]).length;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-navy-900 p-2.5 text-white">
              <UserIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy-900">Profile &amp; Settings</h1>
              <p className="text-sm text-slate-600">
                {profile?.email ?? user?.email}
              </p>
            </div>
          </div>
          <Badge tone="olive">Role: {profile?.role ?? user?.role ?? 'aspirant'}</Badge>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Account roles are read-only and enforced strictly server-side. Users can only view and
          edit their own profile.
        </p>
      </Card>

      {loadError ? (
        <Alert tone="warning" title="Profile API Notice">
          {loadError}
        </Alert>
      ) : null}

      <Card padding="lg">
        <CardHeader
          title="Appearance & Theme"
          subtitle="Switch between Dark, Light, and Army (signature CDSIMA) modes. Saved automatically in your browser."
        />
        <ThemeSwitcher variant="detailed" />
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="lg">
          <CardHeader
            title="Preparation Profile"
            subtitle="Target academy, exam date, and daily study goal"
          />

          {saveMessage ? (
            <Alert tone="success" className="mb-4">
              {saveMessage}
            </Alert>
          ) : null}
          {saveError ? (
            <Alert tone="error" className="mb-4">
              {saveError}
            </Alert>
          ) : null}

          <form onSubmit={handleProfileSave} className="space-y-4" noValidate>
            <Input
              label="Full Name"
              name="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <div className="space-y-1.5">
              <label htmlFor="profile-academy" className="block text-sm font-medium text-navy-900">
                Target Academy
              </label>
              <select
                id="profile-academy"
                value={targetAcademy}
                onChange={(e) => setTargetAcademy(e.target.value as AcademyTarget)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20"
              >
                <option value="IMA">IMA — Indian Military Academy</option>
                <option value="INA">INA — Indian Naval Academy</option>
                <option value="AFA">AFA — Air Force Academy</option>
                <option value="OTA">OTA — Officers Training Academy</option>
              </select>
            </div>
            <Input
              label="Target Exam Date"
              name="targetExamDate"
              type="date"
              value={targetExamDate}
              onChange={(e) => setTargetExamDate(e.target.value)}
              hint="Format: YYYY-MM-DD (verify official date at upsc.gov.in)"
            />
            <Input
              label="Education Level"
              name="educationLevel"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              placeholder="e.g. B.Sc Final Year / Graduate"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Daily Study Goal (minutes)"
                name="dailyStudyGoalMinutes"
                type="number"
                min={15}
                max={960}
                value={dailyStudyGoalMinutes}
                onChange={(e) => setDailyStudyGoalMinutes(e.target.value)}
              />
              <Input
                label="Timezone"
                name="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              />
            </div>
            <Button type="submit" isLoading={saving}>
              Save Profile
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card padding="lg">
            <CardHeader
              title="Security & Password"
              subtitle="Uses scrypt hashing with constant-time verification"
              action={<KeyRound className="h-5 w-5 text-slate-400" aria-hidden="true" />}
            />

            {pwMessage ? (
              <Alert tone="success" className="mb-4">
                {pwMessage}
              </Alert>
            ) : null}
            {pwError ? (
              <Alert tone="error" className="mb-4">
                {pwError}
              </Alert>
            ) : null}

            <form onSubmit={handlePasswordChange} className="space-y-4" noValidate>
              <Input
                label="Current Password"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <Input
                label="New Password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                hint="Min 10 chars with uppercase, lowercase, and a digit."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <Button type="submit" variant="olive" isLoading={updatingPw}>
                Update Password
              </Button>
            </form>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="CDS & SSB Document Checklist"
              subtitle={`${readyCount} of ${CDS_DOCUMENTS.length} items checked${checklistSynced ? ' • Synced to account' : ''}`}
            />
            {checklistError ? (
              <Alert tone="error" className="mb-3">
                {checklistError}
              </Alert>
            ) : null}
            <ul className="space-y-2.5">
              {CDS_DOCUMENTS.map((doc) => {
                const checked = Boolean(checkedDocs[doc.id]);
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => toggleDocument(doc.id)}
                      aria-pressed={checked}
                      className="flex w-full items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-800 hover:bg-slate-100 transition-colors"
                    >
                      {checked ? (
                        <CheckSquare className="h-4 w-4 text-olive-700 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <span className={checked ? 'line-through text-slate-500' : ''}>
                        {doc.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
