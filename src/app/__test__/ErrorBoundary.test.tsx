import { render, screen } from '@testing-library/react';
import ErrorBoundary from '@/app/ErrorBoundary';
import { en } from '@/i18n/en';
import LanguageProvider from '@/i18n/LanguageProvider';
import { ml } from '@/i18n/ml';

const Crash = (): never => {
  throw new Error('crash');
};

const renderCrash = () => render(
  <LanguageProvider><ErrorBoundary><Crash /></ErrorBoundary></LanguageProvider>
);

describe('error boundary', () => {
  // React logs every crash, which would look like a failure in the test output.
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('shows a message and a way to start again when a component crashes', () => {
    renderCrash();
    expect(screen.getByRole('alert')).toHaveTextContent(en.crashHeading);
    expect(screen.getByRole('link', { name: en.startAgain })).toHaveAttribute('href', '/');
  });

  it('uses the chosen language', () => {
    localStorage.setItem('parking.language', 'ml');
    renderCrash();
    expect(screen.getByRole('alert')).toHaveTextContent(ml.crashHeading);
  });
});
