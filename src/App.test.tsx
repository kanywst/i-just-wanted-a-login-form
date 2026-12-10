import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LazyMotion, domAnimation } from 'framer-motion';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App', () => {
  it('hands over the login form at the end of the story, not the start', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    render(
      <LazyMotion features={domAnimation}>
        <App />
      </LazyMotion>,
    );
    const button = screen.getByRole('button', { name: '$ login' });
    expect(button.closest('footer')).not.toBeNull();
    await userEvent.click(button);
    expect(screen.getByRole('dialog', { name: 'Log in' })).toBeInTheDocument();
  });
});
