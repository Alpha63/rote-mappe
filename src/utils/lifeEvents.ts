import { LifeEvent, LifeEventCategory, LifeEventType } from '../types';

export interface LifeEventSource {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  birthDate?: string;
  birthPlace?: string;
  birthCountry?: string;
  marriageDate?: string;
  divorceDate?: string;
  children?: {
    firstName: string;
    middleName: string;
    lastName: string;
    birthDate: string;
    birthPlace: string;
  }[];
  lifeEvents?: LifeEvent[];
}

export interface LifeEventRecord extends Omit<LifeEvent, 'id'> {
  source: 'profile' | 'event';
}

const categoryOrder: LifeEventCategory[] = ['family', 'education', 'career', 'residence'];

const emptyEvent = (
  category: LifeEventCategory,
  type: LifeEventType,
  values: Partial<LifeEventRecord>,
): LifeEventRecord => ({
  category,
  type,
  fromDate: '',
  toDate: '',
  institution: '',
  title: '',
  personName: '',
  street: '',
  houseNumber: '',
  zipCode: '',
  city: '',
  country: '',
  notes: '',
  source: 'profile',
  ...values,
});

export function getLifeEventGroups(source: LifeEventSource) {
  const records: LifeEventRecord[] = [];
  const fullName = [source.firstName, source.middleName, source.lastName].filter(Boolean).join(' ');

  if (source.birthDate || source.birthPlace || source.birthCountry) {
    records.push(emptyEvent('family', 'birth', {
      fromDate: source.birthDate || '',
      personName: fullName,
      city: source.birthPlace || '',
      country: source.birthCountry || '',
    }));
  }
  if (source.marriageDate) {
    records.push(emptyEvent('family', 'marriage', { fromDate: source.marriageDate }));
  }
  if (source.divorceDate) {
    records.push(emptyEvent('family', 'divorce', { fromDate: source.divorceDate }));
  }
  source.children?.forEach((child) => {
    if (child.birthDate || child.birthPlace || child.firstName || child.lastName) {
      records.push(emptyEvent('family', 'childBirth', {
        fromDate: child.birthDate || '',
        personName: [child.firstName, child.middleName, child.lastName].filter(Boolean).join(' '),
        city: child.birthPlace || '',
      }));
    }
  });
  source.lifeEvents?.forEach((event) => {
    const hasDetails = [
      event.fromDate, event.toDate, event.institution, event.title, event.personName,
      event.street, event.houseNumber, event.zipCode, event.city, event.country, event.notes,
    ].some(Boolean);
    if (hasDetails) records.push({ ...event, source: 'event' });
  });

  return categoryOrder
    .map((category) => ({
      category,
      events: records
        .filter((event) => event.category === category)
        .sort((a, b) => {
          if (!a.fromDate) return b.fromDate ? 1 : 0;
          if (!b.fromDate) return -1;
          return a.fromDate.localeCompare(b.fromDate);
        }),
    }))
    .filter((group) => group.events.length > 0);
}
