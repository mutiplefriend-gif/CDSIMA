import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CdsPage } from './CdsPage.js';

const ROUTER_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true } as const;

function renderCdsAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]} future={ROUTER_FUTURE}>
      <Routes>
        <Route path="/cds" element={<CdsPage />} />
        <Route path="/cds/:section" element={<CdsPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CdsPage & Interactive Eligibility Calculator', () => {
  it('renders CDS Overview, Exam Pattern (300/200 written vs 600/400 combined), and Academies', () => {
    const { unmount } = renderCdsAt('/cds');
    expect(screen.getByRole('heading', { name: /What is the CDS Examination/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Permanent Commission \(PC\) — IMA, INA, AFA/i }),
    ).toBeInTheDocument();
    unmount();

    const { unmount: u2 } = renderCdsAt('/cds/exam-pattern');
    expect(screen.getByText(/Written Marks vs Combined Merit Marks/i)).toBeInTheDocument();
    expect(screen.getByText(/\+ 300 SSB = 600 Final Merit/i)).toBeInTheDocument();
    expect(screen.getByText(/\+ 200 SSB = 400 Final Merit/i)).toBeInTheDocument();
    u2();

    renderCdsAt('/cds/academies');
    expect(screen.getByText(/Indian Military Academy \(IMA\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Indian Naval Academy \(INA\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Air Force Academy \(AFA\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Officers Training Academy \(OTA\)/i)).toBeInTheDocument();
  });

  it('renders Application Process (URN/CAF), Selection Process, FAQs, and Notification Archive', () => {
    const { unmount } = renderCdsAt('/cds/application-process');
    expect(screen.getByText(/Universal Registration Number \(URN\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Common Application Form \(CAF\)/i).length).toBeGreaterThanOrEqual(2);
    unmount();

    const { unmount: u2 } = renderCdsAt('/cds/selection-process');
    expect(screen.getByText(/End-to-End CDS Selection Journey/i)).toBeInTheDocument();
    u2();

    const { unmount: u3 } = renderCdsAt('/cds/faqs');
    expect(screen.getByText(/Are male divorcees or widowers eligible for CDS/i)).toBeInTheDocument();
    u3();

    renderCdsAt('/cds/notifications');
    expect(screen.getByText(/UPSC CDS \(I\) 2026 Examination Notice/i)).toBeInTheDocument();
    expect(screen.getByText(/UPSC CDS \(II\) 2026 Examination Notice/i)).toBeInTheDocument();
  });

  it('evaluates incomplete and complete profiles independently per academy in the calculator', () => {
    renderCdsAt('/cds/eligibility');

    // Empty form submission -> NEVER marked eligible
    fireEvent.click(screen.getByRole('button', { name: 'Check Academy-Wise Eligibility' }));
    const resultsRegion = screen.getByRole('region', { name: 'Eligibility check results' });
    expect(within(resultsRegion).getAllByText('Needs Additional Verification')).toHaveLength(4);

    // Fill eligible male general graduate without 10+2 Physics/Maths for CDS-II-2026
    fireEvent.change(screen.getByLabelText(/Date of Birth/i), { target: { value: '2005-03-15' } });
    fireEvent.change(screen.getByLabelText('Nationality'), { target: { value: 'citizen_india' } });
    fireEvent.change(screen.getByLabelText('Gender'), { target: { value: 'male' } });
    fireEvent.change(screen.getByLabelText(/Marital Status/i), { target: { value: 'unmarried' } });
    fireEvent.change(screen.getByLabelText('Educational Qualification'), {
      target: { value: 'general_degree' },
    });
    fireEvent.change(screen.getByLabelText(/Physics & Mathematics/i), { target: { value: 'no' } });
    fireEvent.change(screen.getByLabelText(/Graduation Completion Status/i), {
      target: { value: 'completed' },
    });

    // Results update reactively: IMA & OTA eligible; INA & AFA not eligible
    expect(within(resultsRegion).getAllByText('Eligible (Baseline Match)')).toHaveLength(2);
    expect(within(resultsRegion).getAllByText('Not Eligible')).toHaveLength(2);

    // Reset clears results
    fireEvent.click(screen.getByRole('button', { name: 'Reset Form' }));
    expect(screen.queryByRole('region', { name: 'Eligibility check results' })).not.toBeInTheDocument();
  });
});
