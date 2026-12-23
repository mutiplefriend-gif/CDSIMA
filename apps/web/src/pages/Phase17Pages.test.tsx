import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { AnalyticsPage } from './AnalyticsPage.js';
import { FitnessPage } from './FitnessPage.js';
import { ImaPage } from './ImaPage.js';
import { MedicalPage } from './MedicalPage.js';
import { NotificationsPage } from './NotificationsPage.js';
import { PlannerPage } from './PlannerPage.js';
import { ResourcesPage } from './ResourcesPage.js';
import { RevisionPage } from './RevisionPage.js';

function jsonRes(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function wrap(ui: React.ReactNode) {
  return render(
    <MemoryRouter>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 17 Pages', () => {
  it('renders Fitness, Medical, IMA, and Resources publicly', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(401, {});
      if (url.includes('/api/platform/fitness/exercises')) {
        return jsonRes(200, { items: [{ id: 'e1', slug: 'jog', name: 'Easy Aerobic Jog', category: 'running', difficulty: 'beginner', description: 'Steady jog.', instructions: 'Walk first.', safetyPrecautions: 'Stop if dizzy.', beginnerModification: 'Walk/jog.', progressionGuidance: 'Add 5 min.', commonMistakes: 'Too fast.' }] });
      }
      if (url.includes('/api/platform/medical/guide')) {
        return jsonRes(200, { disclaimer: 'Not medical advice.', officialSources: [], sections: [{ title: '1. General Medical Fitness Awareness', summary: 'Overview.' }], faqs: [] });
      }
      if (url.includes('/api/platform/ima/content')) {
        return jsonRes(200, { disclaimer: 'Educational overview.', academyOverview: [{ title: 'Location & Heritage', detail: 'IMA Dehradun.' }], armyStructure: [], practiceQuestions: [] });
      }
      if (url.includes('/api/platform/resources')) {
        return jsonRes(200, { items: [{ id: 'r1', title: 'UPSC Official Portal', description: 'CDS notices', category: 'Current Affairs', resourceType: 'Portal', source: 'UPSC', url: 'https://upsc.gov.in', classification: 'official', verificationDate: '2026-12-22', isPublished: true }] });
      }
      return jsonRes(404, {});
    });

    const f = wrap(<FitnessPage />);
    expect(await screen.findByText('Easy Aerobic Jog')).toBeInTheDocument();
    f.unmount();

    const m = wrap(<MedicalPage />);
    expect(await screen.findByText(/Non-Diagnostic Medical Disclaimer/i)).toBeInTheDocument();
    m.unmount();

    const ima = wrap(<ImaPage />);
    expect(await screen.findByText('Location & Heritage')).toBeInTheDocument();
    ima.unmount();

    wrap(<ResourcesPage />);
    expect(await screen.findByText('UPSC Official Portal')).toBeInTheDocument();
  });

  it('shows honest unauthenticated notices on Planner, Revision, Analytics, and Notifications', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => jsonRes(401, {}));

    const p = wrap(<PlannerPage />);
    expect(await screen.findByText(/Sign in required/i)).toBeInTheDocument();
    p.unmount();

    const r = wrap(<RevisionPage />);
    expect(await screen.findByText(/Sign in required/i)).toBeInTheDocument();
    r.unmount();

    const a = wrap(<AnalyticsPage />);
    expect(await screen.findByText(/Sign in required/i)).toBeInTheDocument();
    a.unmount();

    wrap(<NotificationsPage />);
    expect(await screen.findByText(/Sign in required/i)).toBeInTheDocument();
  });
});
