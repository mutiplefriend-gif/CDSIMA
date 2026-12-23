import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { MockTestsPage } from './MockTestsPage.js';

describe('Phase 12 MockTestsPage', () => {
  it('renders catalogue, shows instructions, runs timed exam with mark-for-review, submits, and reviews', () => {
    render(
      <MemoryRouter>
        <MockTestsPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/CDS Mini Practice Test/i)).toBeInTheDocument();
    expect(screen.getByText('DEMO PRACTICE')).toBeInTheDocument();

    // Open instructions and start exam
    fireEvent.click(screen.getByRole('button', { name: /View Instructions/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Start Timed Attempt' }));

    // Timer & question visible
    expect(screen.getByLabelText('Time remaining')).toBeInTheDocument();
    expect(screen.getByText('Question 1 of 4')).toBeInTheDocument();

    // Select answer and mark for review
    fireEvent.click(screen.getByRole('button', { name: /B\.\s*1/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Mark for Review' }));
    expect(screen.getByRole('button', { name: 'Unmark Review' })).toBeInTheDocument();

    // Clear response works
    fireEvent.click(screen.getByRole('button', { name: 'Clear Response' }));
    fireEvent.click(screen.getByRole('button', { name: /B\.\s*1/i }));

    // Submit with confirmation dialog
    fireEvent.click(screen.getByRole('button', { name: 'Submit Test' }));
    expect(screen.getByText('Confirm Test Submission')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Submit' }));

    // Result & breakdown shown
    expect(screen.getByText('Mock Test Result & Analysis')).toBeInTheDocument();
    expect(screen.getByText('Subject-wise Performance')).toBeInTheDocument();

    // Review answers
    fireEvent.click(screen.getByRole('button', { name: /Review Answers/i }));
    expect(screen.getByText(/Pythagorean trigonometric identity/i)).toBeInTheDocument();

    // History records the attempt
    fireEvent.click(screen.getByRole('button', { name: /Attempt History \(1\)/i }));
    expect(screen.getByText(/Status: submitted/i)).toBeInTheDocument();
  });
});
