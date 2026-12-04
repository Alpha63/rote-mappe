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

  const headers = i18n.t('pdf.lifeEvents.headers', { returnObjects: true }) as Record<string, string[]>;
  const columnFlexWeights = {
    family: [0.45, 1, 1.05, 1.5, 1.25],
    education: [0.45, 1, 1.35, 1.4],
    career: [0.45, 1, 1, 1.2, 0.9],
    residence: [0.45, 1.5, 1.05],
  };
  groups.forEach(({ category, events }) => {
    builder.drawLineText(i18n.t(`pdf.lifeEvents.groups.${category}`), true, 14);
    const rows = events.map((event) => {
      const range = [event.fromDate, event.toDate].map(formatDate).filter(Boolean).join(' – ');
      const address = [
        [event.street, event.houseNumber].filter(Boolean).join(' '),
        [event.zipCode, event.city].filter(Boolean).join(' '),
        event.country,
      ].filter(Boolean).join('\n');
      const additionalInfo = (...values: string[]) => values.filter(Boolean).join('\n');

      switch (category) {
        case 'family':
          return [
            range,
            i18n.t(`pdf.lifeEvents.types.${event.type}`),
            event.personName,
            address,
            additionalInfo(event.institution, event.title, event.notes),
          ];
        case 'education':
          return [
            range,
            event.institution,
            address,
            additionalInfo(
              event.title && `${i18n.t('wizardSteps.lifeEvents.qualification')}: ${event.title}`,
              event.notes,
            ),
          ];
        case 'career':
          return [
            range,
            event.institution,
            event.title,
            address,
            event.notes,
          ];
        case 'residence':
          return [
            range,
            address,
            additionalInfo(event.institution, event.title, event.personName, event.notes),
          ];
      }
    });
    builder.drawTable(headers[category], rows, { columnFlexWeights: columnFlexWeights[category] });
  });
};
