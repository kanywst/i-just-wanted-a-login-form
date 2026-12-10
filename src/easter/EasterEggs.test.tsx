import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EasterEggs } from './EasterEggs';
import { KONAMI, openLogin } from './secrets';

const press = (keys: readonly string[]) => keys.forEach((key) => fireEvent.keyDown(window, { key }));
const type = (s: string) => press([...s]);

afterEach(() => {
  window.location.hash = '';
  document.documentElement.className = '';
  vi.useRealTimers();
});

// The login form only opens once the footer has been seen; the test
// IntersectionObserver reports everything as in view.
const Page = ({ children }: { children?: React.ReactNode }) => (
  <>
    {children}
    <EasterEggs />
    <footer />
  </>
);

describe('EasterEggs', () => {
  it('keeps the login form locked until the end of the story', () => {
    render(<EasterEggs />);
    act(() => openLogin());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/read the story first/)).toBeInTheDocument();
  });

  it('closes the shortcut sheet before opening the login form', () => {
    render(<Page />);
    press(['?']);
    act(() => openLogin());
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByRole('dialog', { name: 'Log in' })).toBeInTheDocument();
  });

  it('shows a toast for a typed word', () => {
    render(<EasterEggs />);
    type('sudo');
    expect(screen.getByText(/not in the sudoers file/)).toBeInTheDocument();
  });

  it('ignores words typed into a text field', () => {
    render(
      <>
        <input aria-label="search" />
        <EasterEggs />
      </>,
    );
    const input = screen.getByLabelText('search');
    [...'sudo'].forEach((key) => fireEvent.keyDown(input, { key }));
    expect(screen.queryByText(/sudoers/)).not.toBeInTheDocument();
  });

  it('opens the shortcut sheet on ? and closes it on Escape', () => {
    render(<EasterEggs />);
    press(['?']);
    expect(screen.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '/.well-known/security.txt' })).toHaveAttribute('href', '.well-known/security.txt');
    press(['Escape']);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('escalates and then denies on the Konami code', () => {
    vi.useFakeTimers();
    render(<EasterEggs />);
    press(KONAMI);
    expect(screen.getByRole('dialog', { name: 'Privilege escalation' })).toBeInTheDocument();
    // One line at a time: each tick renders, which schedules the next.
    for (let i = 0; i < 10; i++) act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText(/Cheat codes are not an authorization model/)).toBeInTheDocument();
  });

  it('toggles askew on the root element', () => {
    render(<EasterEggs />);
    type('askew');
    expect(document.documentElement).toHaveClass('egg-askew');
    type('askew');
    expect(document.documentElement).not.toHaveClass('egg-askew');
  });

  it('runs the login spiral all the way to an expired session', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Page />);
    act(() => openLogin());

    await user.type(screen.getByLabelText('Username'), 'kt');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    await user.click(screen.getByRole('button', { name: 'Okta' }));
    await user.type(screen.getByLabelText('Code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(screen.getByRole('button', { name: 'I approved all four' })).toHaveAccessibleDescription(
      'Approve the sign-in request on your phone.',
    );
    await user.click(screen.getByRole('button', { name: 'I approved all four' }));
    await user.click(screen.getByRole('button', { name: 'Allow' }));
    expect(screen.getByText(/expired while you were logging in/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Log in again' }));
    expect(screen.getByLabelText('Username')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Give up' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/never find the give-up button/)).toBeInTheDocument();
  });

  it('expires the session in the tab title while the tab is hidden', () => {
    document.title = 'I Just Wanted a Login Form';
    render(<EasterEggs />);
    const setHidden = (hidden: boolean) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
      fireEvent(document, new Event('visibilitychange'));
    };
    setHidden(true);
    expect(document.title).toMatch(/Session expired/);
    setHidden(false);
    expect(document.title).toBe('I Just Wanted a Login Form');
  });

  it('closes the login form on Escape even when focus is on the page', () => {
    render(<Page />);
    act(() => openLogin());
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    press(['Escape']);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('gives focus back after the shortcut sheet closes', () => {
    render(
      <Page>
        <a href="#x">before</a>
      </Page>,
    );
    const link = screen.getByText('before');
    link.focus();
    press(['?']);
    expect(link).not.toHaveFocus();
    press(['Escape']);
    expect(link).toHaveFocus();
  });

  it('gives focus back after the login form closes', async () => {
    const user = userEvent.setup();
    render(
      <Page>
        <a href="#x">before</a>
      </Page>,
    );
    const link = screen.getByText('before');
    link.focus();
    act(() => openLogin());
    expect(screen.getByLabelText('Username')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(link).toHaveFocus();
  });

  it('keeps Tab inside the login form', async () => {
    const user = userEvent.setup();
    render(
      <Page>
        <a href="#x">behind</a>
      </Page>,
    );
    act(() => openLogin());
    const dialog = screen.getByRole('dialog');
    for (let i = 0; i < 8; i++) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
    await user.tab({ shift: true });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  it('keeps a repeated toast up for its full time', () => {
    vi.useFakeTimers();
    render(<EasterEggs />);
    type('sudo');
    act(() => vi.advanceTimersByTime(5000));
    type('sudo');
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByText(/sudoers/)).toBeInTheDocument();
  });

  it('holds a toast while the pointer is on it', () => {
    vi.useFakeTimers();
    render(<EasterEggs />);
    type('sudo');
    const toast = screen.getByText(/sudoers/);
    fireEvent.mouseEnter(toast);
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByText(/sudoers/)).toBeInTheDocument();
    fireEvent.mouseLeave(toast);
    act(() => vi.advanceTimersByTime(7000));
    expect(screen.queryByText(/sudoers/)).not.toBeInTheDocument();
  });

  it('does not leave a replacement toast paused', () => {
    vi.useFakeTimers();
    render(<EasterEggs />);
    type('sudo');
    fireEvent.mouseEnter(screen.getByText(/sudoers/));
    type('xyzzy');
    act(() => vi.advanceTimersByTime(7000));
    expect(screen.queryByText(/Nothing happens/)).not.toBeInTheDocument();
  });

  it('calls out an admin fragment', async () => {
    window.location.hash = '#admin';
    render(<EasterEggs />);
    // findBy* waits for the toast, which is shown a tick after mount.
    await screen.findByText(/Access control by URL fragment/);
  });

  it('reacts to going offline', () => {
    render(<EasterEggs />);
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText(/Your IdP is down/)).toBeInTheDocument();
  });
});
