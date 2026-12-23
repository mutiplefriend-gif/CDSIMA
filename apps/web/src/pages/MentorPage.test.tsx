import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MentorPage } from './UtilityPages.js';

const CONV_1 = {
  id: '11111111-1111-4111-8111-111111111111',
  subject: 'mathematics',
  title: 'Trigonometry Revision Drill',
  messageCount: 4,
  updatedAt: '2026-12-23T10:00:00.000Z',
};

const CONV_2 = {
  id: '22222222-2222-4222-8222-222222222222',
  subject: 'ssb',
  title: 'PPDT Story Practice',
  messageCount: 2,
  updatedAt: '2026-12-23T11:00:00.000Z',
};

function setupFetch(options?: { deleteStatus?: number; deleteErrorMessage?: string }) {
  const deleteStatus = options?.deleteStatus ?? 200;
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = typeof input === 'string' ? input : input.toString();
    const method = init?.method ?? 'GET';

    if (url.includes('/api/ai/status')) {
      return new Response(
        JSON.stringify({
          configured: true,
          provider: 'gemini',
          model: 'gemini-3.5-flash-lite',
          message: 'AI Mentor service is configured with provider "gemini".',
        }),
        { status: 200 },
      );
    }
    if (url.endsWith('/api/ai/conversations') && method === 'GET') {
      return new Response(JSON.stringify({ items: [CONV_1, CONV_2] }), { status: 200 });
    }
    if (url.includes(`/api/ai/conversations/${CONV_1.id}`) && method === 'GET') {
      return new Response(
        JSON.stringify({
          conversation: CONV_1,
          messages: [
            { id: 'm1', role: 'user', content: 'Explain sin²θ + cos²θ = 1', createdAt: '2026-12-23T10:00:00.000Z' },
            { id: 'm2', role: 'assistant', content: 'By Pythagoras theorem...', createdAt: '2026-12-23T10:00:01.000Z' },
          ],
        }),
        { status: 200 },
      );
    }
    if (url.includes('/api/ai/conversations/') && method === 'DELETE') {
      if (deleteStatus >= 400) {
        return new Response(
          JSON.stringify({ error: { message: options?.deleteErrorMessage ?? 'Delete denied.' } }),
          { status: deleteStatus },
        );
      }
      return new Response(JSON.stringify({ deleted: true }), { status: 200 });
    }
    return new Response('{}', { status: 404 });
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MentorPage — Welcome Message & Delete Chat', () => {
  it('renders the instructor welcome message and populates prompt from starter questions', async () => {
    setupFetch();
    render(<MentorPage />);

    expect(
      await screen.findByText(/Welcome, Cadet — Your Personal CDS, SSB & IMA Instructor/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Suggested Starting Questions/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /CDS Math/i }));
    const input = screen.getByLabelText(/Your question/i) as HTMLInputElement;
    expect(input.value).toContain('trigonometric identities');
  });

  it('shows only Delete Chat in the three-dot menu, confirms with title, and cancels without deleting', async () => {
    const fetchSpy = setupFetch();
    render(<MentorPage />);

    expect(await screen.findByText('Trigonometry Revision Drill')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Options for Trigonometry Revision Drill' }));
    const menu = screen.getByRole('menu', { name: 'Conversation options' });
    const menuItems = within(menu).getAllByRole('menuitem');
    expect(menuItems).toHaveLength(1);
    const deleteItem = menuItems[0]!;
    expect(deleteItem).toHaveTextContent('Delete Chat');

    fireEvent.click(deleteItem);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Trigonometry Revision Drill/)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Delete' })).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Trigonometry Revision Drill')).toBeInTheDocument();
    expect(fetchSpy.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false);
  });

  it('deletes the active conversation, updates sidebar immediately, resets to welcome state, and shows success alert', async () => {
    const fetchSpy = setupFetch({ deleteStatus: 200 });
    render(<MentorPage />);

    const convButton = await screen.findByText('Trigonometry Revision Drill');
    fireEvent.click(convButton);
    expect(await screen.findByText('By Pythagoras theorem...')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Options for Trigonometry Revision Drill' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Delete Chat/i }));

    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(screen.queryByText('Trigonometry Revision Drill')).not.toBeInTheDocument();
    });
    expect(screen.getByText('PPDT Story Practice')).toBeInTheDocument();
    expect(
      screen.getByText(/Welcome, Cadet — Your Personal CDS, SSB & IMA Instructor/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Deleted conversation "Trigonometry Revision Drill"\./i),
    ).toBeInTheDocument();
    expect(
      fetchSpy.mock.calls.some(
        ([url, init]) =>
          String(url).includes(`/api/ai/conversations/${CONV_1.id}`) && init?.method === 'DELETE',
      ),
    ).toBe(true);
  });

  it('shows error notification and keeps conversation when delete fails', async () => {
    setupFetch({ deleteStatus: 404, deleteErrorMessage: 'Conversation not found.' });
    render(<MentorPage />);

    expect(await screen.findByText('Trigonometry Revision Drill')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Options for Trigonometry Revision Drill' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Delete Chat/i }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Conversation not found.')).toBeInTheDocument();
    expect(screen.getByText('Trigonometry Revision Drill')).toBeInTheDocument();
  });
});
