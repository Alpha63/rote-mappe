import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider } from '../src/FormContext';
import { Step3Finanzen } from '../src/components/steps/Step3Finanzen';

describe('bank account powers of attorney', () => {
  it('allows multiple representatives on one account and removes them independently', async () => {
    const user = userEvent.setup();
    render(
      <FormProvider>
        <Step3Finanzen />
      </FormProvider>,
    );

    await user.click(await screen.findByRole('button', { name: /add account.*portfolio|konto.*depot hinzufügen/i }));
    await user.click(screen.getByRole('button', { name: /add power of attorney|vollmacht hinzufügen/i }));
    await user.click(screen.getByRole('button', { name: /add power of attorney|vollmacht hinzufügen/i }));

    const firstNames = screen.getAllByLabelText(/first name|vorname/i);
    expect(firstNames).toHaveLength(2);
    await user.type(firstNames[0], 'Anna');
    await user.type(firstNames[1], 'Lukas');

    await user.click(screen.getByRole('button', { name: /remove power of attorney 1|vollmacht entfernen 1/i }));

    const remainingFirstNames = screen.getAllByLabelText(/first name|vorname/i);
    expect(remainingFirstNames).toHaveLength(1);
    expect(remainingFirstNames[0]).toHaveValue('Lukas');
  });
});
