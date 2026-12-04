import { vi } from 'vitest';

const localFormState = vi.hoisted(() => ({
  load: vi.fn(async (): Promise<string | null> => null),
  save: vi.fn(async (): Promise<void> => {}),
  clear: vi.fn(async (): Promise<void> => {}),
}));

vi.mock('../src/utils/localStorage', () => ({
  loadLocalFormState: localFormState.load,
  saveLocalFormState: localFormState.save,
  clearLocalFormState: localFormState.clear,
}));

import { beforeEach, describe, expect, it, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import { Welcome } from '../src/components/Welcome';

describe('local session lifecycle', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localFormState.load.mockResolvedValue(null);
    localFormState.save.mockResolvedValue(undefined);
    localFormState.clear.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns to the start page after clearing the local session', async () => {
    const user = userEvent.setup();
    const staleData = JSON.stringify({ firstName: 'Old', lastName: 'Data' });
    sessionStorage.setItem('notfallakte_data', staleData);
    localFormState.load.mockResolvedValue(staleData);

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /reset local session|lokale sitzung zurücksetzen/i }));
    const resetDialog = screen.getByRole('dialog');
    await user.click(within(resetDialog).getByRole('button', { name: /reset session|sitzung zurücksetzen/i }));

    expect(await screen.findByRole('button', { name: /start now|jetzt starten/i })).toBeInTheDocument();
    expect(sessionStorage.getItem('notfallakte_data')).toBeNull();
    expect(localFormState.clear).toHaveBeenCalledOnce();
  });

  it('clears cached state before replacing it with a valid imported backup', async () => {
    const user = userEvent.setup();
    const staleSessionData = JSON.stringify({ firstName: 'Old' });
    sessionStorage.setItem('notfallakte_data', staleSessionData);
    localFormState.clear.mockImplementation(async () => {
      expect(sessionStorage.getItem('notfallakte_data')).toBe(staleSessionData);
    });

    const onStart = vi.fn();
    render(<Welcome onStart={onStart} />);
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const backup = new File(
      [JSON.stringify({ firstName: 'New', lastName: 'Mustermann' })],
      'backup.json',
      { type: 'application/json' },
    );

    await user.upload(fileInput, backup);

    await waitFor(() => expect(onStart).toHaveBeenCalledOnce());
    expect(localFormState.clear).toHaveBeenCalledOnce();
    expect(JSON.parse(sessionStorage.getItem('notfallakte_data') ?? '{}').firstName).toBe('New');
  });
});
