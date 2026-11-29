import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Wizard } from '../src/components/Wizard';

describe('Wizard navigation without animated transitions', () => {
  it('moves forward and backward directly', async () => {
    const user = userEvent.setup();
    render(<Wizard />);

    await user.type(await screen.findByPlaceholderText('Max'), 'Anna');
    await user.type(screen.getByPlaceholderText('Mustermann'), 'Schmidt');
    fireEvent.change(screen.getByLabelText(/geburtsdatum|date of birth/i), { target: { value: '1990-04-15' } });
    await user.click(screen.getByRole('button', { name: /weiter|next/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /lebenslauf|life history/i })).toBeInTheDocument();
    });
    expect(screen.getByText('15.04.1990')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /weiter|next/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/medizinische daten|medical/i).length).toBeGreaterThan(0);
    });
    expect(document.startViewTransition).toBeUndefined();

    const backButtons = screen.getAllByRole('button', { name: /zurück|back/i });
    await user.click(backButtons[backButtons.length - 1]);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /lebenslauf|life history/i })).toBeInTheDocument();
    });
    const lifeHistoryBackButtons = screen.getAllByRole('button', { name: /zurück|back/i });
    await user.click(lifeHistoryBackButtons[lifeHistoryBackButtons.length - 1]);
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Max')).toBeInTheDocument();
    });
    expect(document.startViewTransition).toBeUndefined();
  });

  it('adds an addressable school entry to the life history', async () => {
    const user = userEvent.setup();
    render(<Wizard />);
    await user.type(await screen.findByPlaceholderText('Max'), 'Anna');
    await user.type(screen.getByPlaceholderText('Mustermann'), 'Schmidt');
    await user.click(screen.getByRole('button', { name: /weiter|next/i }));

    await screen.findByRole('heading', { name: /lebenslauf|life history/i });
    await user.click(screen.getByRole('button', { name: /schul- oder studienzeit hinzufügen|add school or study period/i }));

    const schoolName = screen.getByLabelText(/name der schule.*hochschule|school.*university name/i);
    await user.type(schoolName, 'Gymnasium am Park');
    await user.type(screen.getByLabelText(/straße|street/i), 'Parkallee');
    await user.type(screen.getByLabelText(/ort|city/i), 'Bonn');

    expect(schoolName).toHaveValue('Gymnasium am Park');
    expect(screen.getByLabelText(/straße|street/i)).toHaveValue('Parkallee');
    expect(screen.getByLabelText(/ort|city/i)).toHaveValue('Bonn');

    const familySection = screen.getByRole('region', { name: /persönliches & familie|personal & family/i });
    await user.click(within(familySection).getByRole('button', { name: /familiäres ereignis hinzufügen|add family event/i }));
    expect(within(familySection).getByRole('combobox')).toHaveValue('otherFamily');
  });

  it('does not use the removed transition dataset', () => {
    expect(document.documentElement.dataset.transitionDirection).toBeUndefined();
    expect(document.startViewTransition).toBeUndefined();
  });
});
