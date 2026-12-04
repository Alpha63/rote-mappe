import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { formSchema } from '../src/schema';
import { initialFormData } from '../src/types';
import { createBackupEnvelope, serializeBackup } from '../src/utils/backupFormat';
import { migrateData } from '../src/utils/migrateData';

describe('backup format compatibility', () => {
  it('keeps the demo backup valid and importable', () => {
    const demoBackup = JSON.parse(
      readFileSync('Muster_Notfallakte_Dummy_Daten.json', 'utf8'),
    ) as unknown;

    const validation = formSchema.safeParse(migrateData(demoBackup));
    expect(validation.success, JSON.stringify(validation.success ? [] : validation.error.issues)).toBe(true);
  });

  it('loads the versioned envelope and preserves its form data', () => {
    const envelope = createBackupEnvelope({ ...initialFormData, firstName: 'Erika' });

    expect(migrateData(envelope).firstName).toBe('Erika');
  });

  it('continues to load legacy unversioned backups', () => {
    expect(migrateData({ ...initialFormData, lastName: 'Musterfrau' }).lastName).toBe('Musterfrau');
  });

  it('migrates legacy single bank powers of attorney and preserves multiple entries', () => {
    const migrated = migrateData({
      bankAccounts: [
        {
          id: 'bank-1',
          iban: '',
          bic: '',
          bankName: 'Musterbank',
          bankAddress: '',
          accountHolder: 'Max Mustermann',
          hasPowerOfAttorney: true,
          poaFirstName: 'Erika',
          poaLastName: 'Mustermann',
          poaAddress: 'Musterstraße 1',
          poaBirthDate: '1982-04-12',
          poaPhone: '01234-56789',
        },
        {
          id: 'bank-2',
          iban: '',
          bic: '',
          bankName: 'Beispielbank',
          bankAddress: '',
          accountHolder: 'Max Mustermann',
          powerOfAttorneys: [
            { id: 'poa-1', firstName: 'Erika', lastName: 'Mustermann', address: '', birthDate: '', phone: '' },
            { id: 'poa-2', firstName: 'Lisa', lastName: 'Mustermann', address: '', birthDate: '', phone: '' },
          ],
        },
      ],
    });

    expect(migrated.bankAccounts[0].powerOfAttorneys).toEqual([{
      id: 'bank-1-poa',
      firstName: 'Erika',
      lastName: 'Mustermann',
      address: 'Musterstraße 1',
      birthDate: '1982-04-12',
      phone: '01234-56789',
    }]);
    expect(migrated.bankAccounts[1].powerOfAttorneys).toHaveLength(2);
    expect(formSchema.shape.bankAccounts.safeParse(migrated.bankAccounts).success).toBe(true);
  });

  it('defaults the life history for backups created before that section existed', () => {
    expect(migrateData({ firstName: 'Erika' }).lifeEvents).toEqual([]);
  });

  it('preserves life history entries in backup serialization', () => {
    const lifeEvents = [{
      id: 'event-1',
      category: 'education' as const,
      type: 'study' as const,
      fromDate: '2000-09-01',
      toDate: '2004-06-30',
      institution: 'Universität Bonn',
      title: 'Geschichte',
      personName: '',
      street: 'Am Hof',
      houseNumber: '1',
      zipCode: '53113',
      city: 'Bonn',
      country: 'Deutschland',
      notes: '',
    }];

    const serialized = serializeBackup({ ...initialFormData, lifeEvents });
    expect(migrateData(JSON.parse(serialized)).lifeEvents).toEqual(lifeEvents);
  });

  it('rejects a future backup version explicitly', () => {
    expect(() => migrateData({
      formatVersion: 999,
      exportedAt: new Date().toISOString(),
      data: initialFormData,
    })).toThrow('Diese Backup-Version wird nicht unterstützt.');
  });
});
