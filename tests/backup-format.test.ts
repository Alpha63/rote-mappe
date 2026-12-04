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
