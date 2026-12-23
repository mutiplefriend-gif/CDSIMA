import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Alert, Badge, Button, Card, CardHeader, EmptyState, Input } from './index.js';

describe('UI Design System Primitives', () => {
  it('renders Button variants, handles clicks, and disables when loading', () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Start Mock</Button>);
    const btn = screen.getByRole('button', { name: 'Start Mock' });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button isLoading onClick={onClick}>
        Submitting
      </Button>,
    );
    const loadingBtn = screen.getByRole('button', { name: 'Submitting' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
  });

  it('wires Input label, hint, and error alert via accessible attributes', () => {
    const { rerender } = render(
      <Input label="Email Address" name="email" hint="Use your registered email" />,
    );
    const input = screen.getByLabelText('Email Address');
    expect(input).toHaveAttribute('aria-describedby', 'email-hint');

    rerender(<Input label="Email Address" name="email" error="Invalid email format" />);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email format');
  });

  it('renders Alert roles properly for status vs alert tones', () => {
    const { rerender } = render(
      <Alert tone="success" title="Saved">
        Progress recorded.
      </Alert>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Saved');

    rerender(
      <Alert tone="error" title="Failed">
        Database offline.
      </Alert>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Database offline.');
  });

  it('renders Card, CardHeader, Badge, and EmptyState cleanly', () => {
    render(
      <Card>
        <CardHeader title="Mathematics" subtitle="Official CDS Syllabus" action={<Badge tone="olive">Official</Badge>} />
        <EmptyState
          title="No attempts yet"
          description="Complete a chapter test to see real accuracy metrics."
        />
      </Card>,
    );
    expect(screen.getByText('Mathematics')).toBeInTheDocument();
    expect(screen.getByText('Official')).toBeInTheDocument();
    expect(screen.getByText('No attempts yet')).toBeInTheDocument();
  });
});
