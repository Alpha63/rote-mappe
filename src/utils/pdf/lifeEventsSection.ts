import i18n from '../../i18n';
import { PdfBuilder } from './PdfBuilder';
import { formatDate } from './helpers';
import { getLifeEventGroups } from '../lifeEvents';

export const addLifeEventsSection = (builder: PdfBuilder) => {
  const groups = getLifeEventGroups(builder.data);
  if (groups.length === 0) return;

  builder.addChapterCover(
    i18n.t('pdf.lifeEvents.coverTitle'),
    i18n.t('pdf.lifeEvents.coverDesc'),
  );

  const headers = i18n.t('pdf.lifeEvents.headers', { returnObjects: true }) as string[];
  groups.forEach(({ category, events }) => {
    builder.drawLineText(i18n.t(`pdf.lifeEvents.groups.${category}`), true, 14);
    const rows = events.map((event) => {
      const range = [event.fromDate, event.toDate].map(formatDate).filter(Boolean).join(' – ');
      const details = [
        event.institution,
        event.title,
        event.personName,
        [event.street, event.houseNumber].filter(Boolean).join(' '),
        [event.zipCode, event.city].filter(Boolean).join(' '),
        event.country,
        event.notes,
      ].filter(Boolean).join(', ');

      return [
        range,
        i18n.t(`pdf.lifeEvents.types.${event.type}`),
        details,
      ];
    });
    builder.drawTable(headers, rows);
  });
};
