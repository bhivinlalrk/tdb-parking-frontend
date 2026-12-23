import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiError } from '@/api/errors';
import { en } from '@/i18n/en';
import { createTestApi, NOW, renderApp } from '@/test/renderApp';

const networkError = () => Promise.reject(new ApiError('NETWORK'));

/** The text of each window in the list, once it has loaded. */
const windowTexts = async () => {
  const list = await screen.findByRole('list');
  return within(list).getAllByRole('listitem')
    .map(({ textContent }) => textContent?.replace(en.selectWindow, ''));
};

beforeEach(() => {
  // Only the clock and the periodic re-check are faked. Everything else runs normally.
  vi.useFakeTimers({ now: NOW, toFake: ['Date', 'setInterval', 'clearInterval'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('window list', () => {
  it('starts with the first ground and today, in Indian time', async () => {
    renderApp();
    expect(await windowTexts()).toEqual([
      '12:00 amAlready started',
      '4:00 amAlready started',
      '8:00 amAlready started',
      '12:00 pm25 of 40 spaces left',
      '4:00 pm3 of 40 spaces left',
      '8:00 pm18 of 40 spaces left'
    ]);
    expect(screen.getByRole('radio', { name: 'Nilakkal' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Wed, 23 Dec' })).toBeChecked();
    expect(within(screen.getByRole('group', { name: en.dateLabel })).getAllByRole('radio'))
      .toHaveLength(7);
  });

  it('shows the windows of the chosen ground and date', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole('radio', { name: 'Pampa' }));
    await user.click(screen.getByRole('radio', { name: 'Thu, 24 Dec' }));

    expect(screen.getByRole('heading', { name: 'Pampa, Thu, 24 Dec' })).toBeInTheDocument();
    expect(await windowTexts()).toEqual([
      '12:00 amFull',
      '4:00 am25 of 40 spaces left',
      '8:00 am3 of 40 spaces left',
      '12:00 pm18 of 40 spaces left',
      '4:00 pm40 of 40 spaces left',
      '8:00 pm10 of 40 spaces left'
    ]);
  });

  it('marks a window as started while the page stays open', async () => {
    renderApp();
    expect((await windowTexts())[3]).toBe('12:00 pm25 of 40 spaces left');
    act(() => { vi.advanceTimersByTime(2 * 60 * 60 * 1000); });
    expect((await windowTexts())[3]).toBe('12:00 pmAlready started');
  });

  it('says so when there are no windows', async () => {
    renderApp({ ...createTestApi(), getWindows: () => Promise.resolve([]) });
    expect(await screen.findByText(en.windowsEmpty)).toBeInTheDocument();
  });

  it('shows loading, then an error, then the windows after a retry', async () => {
    const user = userEvent.setup();
    const api = createTestApi();
    const getWindows = vi.fn(api.getWindows).mockImplementationOnce(networkError);
    renderApp({ ...api, getWindows });

    expect(await screen.findByText(en.windowsLoading)).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent(en.windowsError);
    await user.click(screen.getByRole('button', { name: en.retry }));
    expect(await windowTexts()).toHaveLength(6);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps the list but says it may be out of date when a refresh fails', async () => {
    const api = createTestApi();
    const getWindows = vi.fn(api.getWindows);
    renderApp({ ...api, getWindows });
    await windowTexts();

    getWindows.mockImplementationOnce(networkError);
    act(() => { globalThis.window.dispatchEvent(new Event('visibilitychange')); });
    expect(await screen.findByRole('alert')).toHaveTextContent(en.windowsOutdated);
    expect(await windowTexts()).toHaveLength(6);
  });

  it('offers a retry when the grounds fail to load', async () => {
    const user = userEvent.setup();
    const api = createTestApi();
    const getGrounds = vi.fn(api.getGrounds).mockImplementationOnce(networkError);
    renderApp({ ...api, getGrounds });

    expect(await screen.findByRole('alert')).toHaveTextContent(en.groundsError);
    await user.click(screen.getByRole('button', { name: en.retry }));
    expect(await screen.findByRole('radio', { name: 'Nilakkal' })).toBeInTheDocument();
  });
});
