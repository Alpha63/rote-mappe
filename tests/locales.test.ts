import { describe, expect, it } from 'vitest';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { de } from '../src/locales/de';
import { en } from '../src/locales/en';
import { splitTextToLines } from '../src/utils/pdf/helpers';

const flattenKeys = (value: unknown, prefix = ''): string[] => {
  if (!value || typeof value !== 'object') return prefix ? [prefix] : [];

  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return flattenKeys(child, path);
  });
};

describe('locale resources', () => {
  it('keep German and English translation key trees in sync', () => {
    const germanKeys = flattenKeys(de).sort();
    const englishKeys = flattenKeys(en).sort();

    expect(germanKeys).toEqual(englishKeys);
  });

  it('wraps long translated PDF text within the page content width', async () => {
    const pdf = await PDFDocument.create();
    const regular = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const maxWidth = 495;

    for (const locale of [de.translation, en.translation]) {
      const localizedTexts = [
        { text: locale.pdf.coverPage.legalNotice, font: regular },
        { text: locale.pdf.coverPage.confidentialDescription, font: regular },
        { text: locale.pdf.medicalSection.contradictionBody, font: regular },
        { text: locale.pdf.financeSection.warning, font: bold },
      ];

      expect(splitTextToLines(locale.pdf.coverPage.legalNotice, maxWidth, regular, 11).length).toBeGreaterThan(1);
      for (const { text, font } of localizedTexts) {
        const lines = splitTextToLines(text, maxWidth, font, 11);
        expect(lines.every(line => font.widthOfTextAtSize(line, 11) <= maxWidth)).toBe(true);
      }
    }
  });
});
