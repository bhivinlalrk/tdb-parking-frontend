import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ParkingWindow } from '@/api/types';
import { en } from '@/i18n/en';
import { createTestApi, NOW, renderApp } from '@/test/renderApp';

const openLink = (search: string) => window.history.replaceState(null, '', `/${search}`);

const choice = (name: string) => screen.findByRole('radio', { name });

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('shareable selection', () => {
  it('shows the ground and date from a shared link', async () => {
    openLink('?ground=pampa&date=2026-12-26');
    renderApp();
    expect(await choice('Pampa')).toBeChecked();
    expect(await choice('Sat, 26 Dec')).toBeChecked();
    expect(screen.queryByText(/isn’t available/)).not.toBeInTheDocument();
  });

  it('puts the starting selection in the URL without adding to the history', async () => {
    const entries = window.history.length;
    renderApp();
    await choice('Nilakkal');
    expect(window.location.search).toBe('?ground=nilakkal&date=2026-12-23');
    expect(window.history.length).toBe(entries);
  });

  it('keeps the selection after a refresh', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();
    await user.click(await choice('Erumeli'));
    await user.click(await choice('Fri, 25 Dec'));
    unmount();

    renderApp();
    expect(await choice('Erumeli')).toBeChecked();
    expect(await choice('Fri, 25 Dec')).toBeChecked();
  });

  it('returns to the previous selection with the back button', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await choice('Pampa'));
    await user.click(await choice('Thu, 24 Dec'));

    act(() => window.history.back());
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Wed, 23 Dec' })).toBeChecked());
    expect(await choice('Pampa')).toBeChecked();
    act(() => window.history.back());
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Nilakkal' })).toBeChecked());
  });

  it.each([
    ['a past date', '2026-12-22'],
    ['a date too far ahead', '2026-12-30'],
    ['a malformed date', '2026-13-45']
  ])('falls back to today and says so for %s', async (_, date) => {
    openLink(`?ground=pampa&date=${date}`);
    renderApp();
    expect(await choice('Pampa')).toBeChecked();
    expect(await choice('Wed, 23 Dec')).toBeChecked();
    expect(screen.getByText(en.dateUnavailable('Wed, 23 Dec'))).toBeInTheDocument();
  });

  it('explains an unknown ground until the pilgrim makes a choice', async () => {
    const user = userEvent.setup();
    openLink('?ground=nowhere&date=2026-12-24');
    renderApp();
    expect(await screen.findByText(en.groundUnavailable('Nilakkal'))).toBeInTheDocument();
    await user.click(await choice('Fri, 25 Dec'));
    expect(screen.queryByText(en.groundUnavailable('Nilakkal'))).not.toBeInTheDocument();
    expect(window.location.search).toBe('?ground=nilakkal&date=2026-12-25');
  });

  describe('share button', () => {
    const PAMPA_LINK = `${window.location.origin}/?ground=pampa&date=2026-12-26`;

    const openPampa = async () => {
      const user = userEvent.setup();
      // The view parameter isn't part of the selection, so it must not be shared.
      openLink('?ground=pampa&date=2026-12-26&view=book');
      renderApp();
      return { user, button: await screen.findByRole('button', { name: en.shareLink }) };
    };

    afterEach(() => {
      Reflect.deleteProperty(navigator, 'share');
    });

    it('opens the share menu with a link to the ground and date', async () => {
      const share = vi.fn(() => Promise.resolve());
      Object.assign(navigator, { share });
      const { user, button } = await openPampa();
      await user.click(button);
      expect(share).toHaveBeenCalledWith({
        text: `${en.appTitle}: Pampa, Sat, 26 Dec`, url: PAMPA_LINK
      });
    });

    it('copies the link when there is no share menu', async () => {
      const { user, button } = await openPampa();
      await user.click(button);
      expect(await screen.findByText(en.linkCopied)).toBeInTheDocument();
      await expect(navigator.clipboard.readText()).resolves.toBe(PAMPA_LINK);

      // The message belongs to that link, so it goes when the selection changes.
      await user.click(await choice('Erumeli'));
      expect(screen.queryByText(en.linkCopied)).not.toBeInTheDocument();
    });

    it('does nothing when the pilgrim closes the share menu', async () => {
      const share = vi.fn(() => Promise.reject(new DOMException('closed', 'AbortError')));
      Object.assign(navigator, { share });
      const { user, button } = await openPampa();
      const writeText = vi.spyOn(navigator.clipboard, 'writeText');
      await user.click(button);
      expect(share).toHaveBeenCalled();
      expect(writeText).not.toHaveBeenCalled();
    });

    it('shows the link to copy by hand when copying is blocked', async () => {
      const { user, button } = await openPampa();
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('blocked'));
      await user.click(button);
      expect(await screen.findByLabelText(en.copyByHand)).toHaveValue(PAMPA_LINK);
    });
  });

  it('ignores a slow response for a selection that was already left', async () => {
    const user = userEvent.setup();
    const answer = new Map<string, (windows: ParkingWindow[]) => void>();
    renderApp({
      ...createTestApi(),
      getWindows: (groundId) => new Promise((resolve) => { answer.set(groundId, resolve); })
    });
    const respond = async (groundId: string, remaining: number) => {
      await act(async () => {
        answer.get(groundId)?.([{
          id: groundId, groundId, startsAt: '2026-12-23T12:00:00+05:30', capacity: 40, remaining
        }]);
        // Lets the response reach the page before the test looks at it.
        await new Promise((resolve) => { setTimeout(resolve, 20); });
      });
    };

    await user.click(await choice('Pampa'));
    await user.click(await choice('Erumeli'));
    await respond('erumeli', 5);
    expect(screen.getByRole('listitem')).toHaveTextContent('5 of 40 spaces left');

    await respond('pampa', 33);
    expect(screen.getByRole('listitem')).toHaveTextContent('5 of 40 spaces left');

    // Nor are the old windows left on the page while the next selection loads.
    await user.click(await choice('Thu, 24 Dec'));
    expect(screen.getByText(en.windowsLoading)).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});
