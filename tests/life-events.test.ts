import { describe, expect, it } from 'vitest';
import { getLifeEventGroups } from '../src/utils/lifeEvents';

describe('life event timeline', () => {
  it('adds profile milestones and sorts entries chronologically within thematic groups', () => {
    const groups = getLifeEventGroups({
      firstName: 'Erika',
      lastName: 'Musterfrau',
      birthDate: '1975-04-12',
      birthPlace: 'Berlin',
      marriageDate: '2000-06-15',
      children: [{
        firstName: 'Anna',
        middleName: '',
        lastName: 'Musterfrau',
        birthDate: '2002-08-03',
        birthPlace: 'Bonn',
      }],
      lifeEvents: [
        {
          id: 'later-school',
          category: 'education',
          type: 'study',
          fromDate: '1997-10-01',
          toDate: '2001-07-01',
          institution: 'Universität Bonn',
          title: 'Geschichte',
          personName: '',
          street: '',
          houseNumber: '',
          zipCode: '',
          city: '',
          country: '',
          notes: '',
        },
        {
          id: 'earlier-school',
          category: 'education',
          type: 'school',
          fromDate: '1981-08-01',
          toDate: '1994-06-30',
          institution: 'Gymnasium am Park',
          title: 'Abitur',
          personName: '',
          street: '',
          houseNumber: '',
          zipCode: '',
          city: '',
          country: '',
          notes: '',
        },
        {
          id: 'empty',
          category: 'career',
          type: 'career',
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
        },
      ],
    });

    expect(groups.map(({ category }) => category)).toEqual(['family', 'education']);
    expect(groups[0].events.map(({ type }) => type)).toEqual(['birth', 'marriage', 'childBirth']);
    expect(groups[0].events[0].personName).toBe('Erika Musterfrau');
    expect(groups[1].events.map(({ institution }) => institution)).toEqual(['Gymnasium am Park', 'Universität Bonn']);
  });
});
