import { render, screen } from '@testing-library/react';
import App from '@/app/App';
import { en } from '@/i18n/en';

describe('App', () => {
  it('shows the app title as the page heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: en.appTitle })).toBeInTheDocument();
  });
});
