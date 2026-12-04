import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n from '../src/i18n';
import { initialFormData } from '../src/types';
import { getLocalizedDocumentTitle } from '../src/utils/pdf/coverPage';
import { generatePDFBlob } from '../src/utils/pdfGenerator';
import { templates } from '../src/utils/pdfTemplates';

const completeData = {
  ...initialFormData,
  documentTitle: 'Familie Müller – Notfallakte',
  firstName: 'Erika',
  lastName: 'Müller',
  street: 'Lange Straße',
  houseNumber: '123',
  zipCode: '10115',
  city: 'Berlin',
  birthDate: '1975-04-12',
  birthPlace: 'Berlin',
  birthCountry: 'Deutschland',
  contacts: [{ id: 'contact-1', type: 'Tochter', name: 'Anna Müller', phone: '+49 30 123456', email: 'anna@example.test' }],
  children: [{ id: 'child-1', firstName: 'Anna', middleName: '', lastName: 'Müller', birthDate: '2002-08-03', birthPlace: 'Berlin', phone: '+49 30 654321' }],
  medicalData: {
    ...initialFormData.medicalData,
    bloodType: 'A+',
    conditions: 'Asthma und chronische Migräne',
    medications: 'Beispielmedikament 10 mg morgens',
    allergies: 'Penicillin',
    doctors: [{ id: 'doctor-1', type: 'Hausarzt', name: 'Praxis Beispiel', phone: '+49 30 111111', website: 'https://example.test', address: 'Beispielweg 1, 10115 Berlin' }],
  },
  bankAccounts: [{ id: 'bank-1', iban: 'DE02120300000000202051', bic: 'BYLADEM1001', bankName: 'Beispielbank', bankAddress: 'Bankweg 1', accountHolder: 'Erika Müller', powerOfAttorneys: [] }],
  contracts: [{ id: 'contract-1', type: 'Versicherung', provider: 'Beispielversicherung', contractNumber: 'POL-123' }],
  digitalIdentities: [{ id: 'digital-1', type: 'account' as const, title: 'E-Mail', username: 'erika@example.test', password: 'not-a-real-password', url: 'https://example.test' }],
  lifeEvents: [
    {
      id: 'school-1',
      category: 'education' as const,
      type: 'school' as const,
      fromDate: '1981-08-01',
      toDate: '1994-06-30',
      institution: 'Gymnasium am Park',
      title: 'Abitur',
      personName: '',
      street: 'Parkallee',
      houseNumber: '12',
      zipCode: '53111',
      city: 'Bonn',
      country: 'Deutschland',
      notes: '',
    },
    {
      id: 'career-1',
      category: 'career' as const,
      type: 'career' as const,
      fromDate: '2000-09-01',
      toDate: '',
      institution: 'Beispiel GmbH',
      title: 'Projektleiterin',
      personName: '',
      street: 'Beispielstraße',
      houseNumber: '5',
      zipCode: '10115',
      city: 'Berlin',
      country: 'Deutschland',
      notes: '',
    },
  ],
  customChapters: [{ id: 'chapter-1', title: 'Wichtige Hinweise', content: 'Langer Text mit **Markdown** und https://example.test für die Angehörigen.' }],
  keys: [{ id: 'key-1', name: 'Haustür', purpose: 'Zugang', location: 'Schlüsselkasten' }],
  pets: [{ id: 'pet-1', name: 'Milo', species: 'Hund', caregiver: 'Anna Müller', vetInfo: 'Praxis Beispiel', chipId: '123456789', notes: 'Futter steht im Schrank.' }],
};

afterEach(async () => {
  await i18n.changeLanguage('de');
  vi.unstubAllGlobals();
});

describe('complete PDF export', () => {
  it('localizes the default document title and preserves custom titles', async () => {
    await i18n.changeLanguage('en');
    expect(getLocalizedDocumentTitle('Notfallakte')).toBe('EMERGENCY DOSSIER');
    expect(getLocalizedDocumentTitle('A custom title')).toBe('A custom title');
  });

  it('renders complete data in every template in German and English', async () => {
    for (const language of ['de', 'en']) {
      await i18n.changeLanguage(language);
      for (const template of Object.keys(templates)) {
        const blob = await generatePDFBlob(completeData, template, true, true);
        const document = await PDFDocument.load(await blob.arrayBuffer());
        expect(document.getPageCount(), `${language}/${template}`).toBeGreaterThan(5);
        expect(blob.size).toBeGreaterThan(5000);
      }
    }
  });

  it('adds one bank power-of-attorney form for each authorized person', async () => {
    const templateBytes = new Uint8Array(readFileSync('public/Konto_und_Depotvollmacht.pdf'));
    const templatePageCount = (await PDFDocument.load(templateBytes)).getPageCount();
    vi.stubGlobal('fetch', vi.fn(async () => new Response(templateBytes)));

    const bankAccount = completeData.bankAccounts[0];
    const withoutPowers = await generatePDFBlob({
      ...completeData,
      bankAccounts: [{ ...bankAccount, powerOfAttorneys: [] }],
    });
    const withTwoPowers = await generatePDFBlob({
      ...completeData,
      bankAccounts: [{
        ...bankAccount,
        powerOfAttorneys: [
          { id: 'poa-1', firstName: 'Anna', lastName: 'Müller', address: 'Beispielweg 1', birthDate: '', phone: '' },
          { id: 'poa-2', firstName: 'Lukas', lastName: 'Müller', address: 'Beispielweg 2', birthDate: '', phone: '' },
        ],
      }],
    });

    const withoutPowersPdf = await PDFDocument.load(await withoutPowers.arrayBuffer());
    const withTwoPowersPdf = await PDFDocument.load(await withTwoPowers.arrayBuffer());
    expect(withTwoPowersPdf.getPageCount() - withoutPowersPdf.getPageCount()).toBe(templatePageCount * 2);
  });
});
