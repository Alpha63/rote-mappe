import { afterEach, describe, expect, it, vi } from 'vitest';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import i18n from '../src/i18n';
import { initialFormData } from '../src/types';
import { PdfBuilder } from '../src/utils/pdf/PdfBuilder';
import { addLifeEventsSection } from '../src/utils/pdf/lifeEventsSection';

afterEach(async () => {
  await i18n.changeLanguage('de');
});

describe('PDF life events tables', () => {
  it('uses category-specific columns and keeps each life-event detail in its own column', async () => {
    await i18n.changeLanguage('de');
    const pdf = await PDFDocument.create();
    const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const fontItalic = await pdf.embedFont(StandardFonts.HelveticaOblique);
    const fontBoldItalic = await pdf.embedFont(StandardFonts.HelveticaBoldOblique);
    const fontSerif = await pdf.embedFont(StandardFonts.TimesRoman);
    const builder = new PdfBuilder(
      pdf,
      {
        ...initialFormData,
        lifeEvents: [
          {
            id: 'family-event',
            category: 'family',
            type: 'otherFamily',
            fromDate: '2000-01-01',
            toDate: '',
            institution: '',
            title: '',
            personName: 'Alex Beispiel',
            street: '',
            houseNumber: '',
            zipCode: '',
            city: '',
            country: '',
            notes: '',
          },
          {
            id: 'education-event',
            category: 'education',
            type: 'school',
            fromDate: '1990-01-01',
            toDate: '1995-01-01',
            institution: 'Schule am Park',
            title: 'Abschluss',
            personName: '',
            street: 'Parkstraße',
            houseNumber: '1',
            zipCode: '12345',
            city: 'Berlin',
            country: 'Deutschland',
            notes: 'Zusätzliche Information',
          },
          {
            id: 'career-event',
            category: 'career',
            type: 'career',
            fromDate: '2000-01-01',
            toDate: '',
            institution: 'Beispiel GmbH',
            title: 'Projektleitung',
            personName: '',
            street: 'Hauptstraße',
            houseNumber: '2',
            zipCode: '10115',
            city: 'Berlin',
            country: 'Deutschland',
            notes: 'Teamleitung',
          },
          {
            id: 'residence-event',
            category: 'residence',
            type: 'residence',
            fromDate: '2020-01-01',
            toDate: '',
            institution: '',
            title: '',
            personName: '',
            street: 'Neue Straße',
            houseNumber: '3',
            zipCode: '20095',
            city: 'Hamburg',
            country: 'Deutschland',
            notes: 'Hauptwohnsitz',
          },
        ],
      },
      'default',
      fontRegular,
      fontBold,
      fontItalic,
      fontBoldItalic,
      fontSerif,
    );
    const drawTable = vi.spyOn(builder, 'drawTable');

    addLifeEventsSection(builder);

    expect(drawTable).toHaveBeenCalledTimes(4);
    expect(drawTable.mock.calls[0][0]).toEqual(['Zeitraum', 'Ereignis', 'Person', 'Adresse', 'Weitere Angaben']);
    expect(drawTable.mock.calls[0][1][0]).toEqual(['01.01.2000', 'Weiteres Familienereignis', 'Alex Beispiel', '', '']);
    expect(drawTable.mock.calls[1][0]).toEqual(['Zeitraum', 'Schule / Hochschule', 'Adresse', 'Weitere Angaben']);
    expect(drawTable.mock.calls[1][1][0]).toEqual([
      '01.01.1990 – 01.01.1995',
      'Schule am Park',
      'Parkstraße 1\n12345 Berlin\nDeutschland',
      'Abschluss / Studiengang: Abschluss\nZusätzliche Information',
    ]);
    expect(drawTable.mock.calls[2][0]).toEqual(['Zeitraum', 'Arbeitgeber', 'Position', 'Adresse', 'Weitere Angaben']);
    expect(drawTable.mock.calls[2][1][0]).toEqual([
      '01.01.2000',
      'Beispiel GmbH',
      'Projektleitung',
      'Hauptstraße 2\n10115 Berlin\nDeutschland',
      'Teamleitung',
    ]);
    expect(drawTable.mock.calls[3][0]).toEqual(['Zeitraum', 'Adresse', 'Weitere Angaben']);
    expect(drawTable.mock.calls[3][1][0]).toEqual([
      '01.01.2020',
      'Neue Straße 3\n20095 Hamburg\nDeutschland',
      'Hauptwohnsitz',
    ]);
  });
});
