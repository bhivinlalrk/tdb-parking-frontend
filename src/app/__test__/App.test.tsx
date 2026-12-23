import { screen } from '@testing-library/react';
import { en } from '@/i18n/en';
import { renderApp } from '@/test/renderApp';

describe('App', () => {
  it('shows the app title as the page heading', () => {
    renderApp();
    expect(screen.getByRole('heading', { level: 1, name: en.appTitle })).toBeInTheDocument();
  });
});
