import { useFieldArray, useFormContext } from 'react-hook-form';
import { Briefcase, HeartHandshake, Home, Info, Plus, Trash2, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Input } from '../../Input';
import { Select } from '../../Select';
import { FormSchemaType } from '../../schema';
import { LifeEventCategory, LifeEventType } from '../../types';
import { getLifeEventGroups } from '../../utils/lifeEvents';

const categoryConfig: {
  category: LifeEventCategory;
  icon: typeof HeartHandshake;
  eventTypes: LifeEventType[];
  defaultType: LifeEventType;
}[] = [
  { category: 'family', icon: HeartHandshake, eventTypes: ['childDeath', 'spouseDeath', 'otherFamily'], defaultType: 'otherFamily' },
  { category: 'education', icon: BookOpen, eventTypes: ['school', 'study'], defaultType: 'school' },
  { category: 'career', icon: Briefcase, eventTypes: ['career'], defaultType: 'career' },
  { category: 'residence', icon: Home, eventTypes: ['residence'], defaultType: 'residence' },
];

const createLifeEvent = (category: LifeEventCategory, type: LifeEventType) => ({
  id: crypto.randomUUID(),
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
});

const formatDate = (date: string) => {
  if (!date) return '';
  const [year, month, day] = date.split('-');
  return day && month && year ? `${day}.${month}.${year}` : date;
};

export function StepLebenslauf() {
  const { register, control, watch, formState: { errors } } = useFormContext<FormSchemaType>();
  const { t } = useTranslation();
  const { fields, append, remove } = useFieldArray({ control, name: 'lifeEvents' });
  const lifeEvents = watch('lifeEvents') || [];
  const eventGroups = getLifeEventGroups(watch());
  const profileEvents = eventGroups.flatMap((group) => group.events.filter((event) => event.source === 'profile'));

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500">
      <div className="mb-8">
        <h2 className="text-3xl font-serif text-slate-900 dark:text-slate-100 mb-3">{t('wizardSteps.lifeEvents.title')}</h2>
        <p className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
          <Info size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
          {t('wizardSteps.lifeEvents.desc')}
        </p>
      </div>

      {profileEvents.length > 0 && (
        <section className="mb-8 rounded-xl border border-indigo-100 bg-indigo-50/70 p-5 dark:border-indigo-900/50 dark:bg-indigo-900/20" aria-labelledby="life-events-profile-title">
          <h3 id="life-events-profile-title" className="font-medium text-indigo-900 dark:text-indigo-200">
            {t('wizardSteps.lifeEvents.profileTitle')}
          </h3>
          <p className="mb-3 mt-1 text-sm text-indigo-800 dark:text-indigo-300">{t('wizardSteps.lifeEvents.profileDesc')}</p>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {profileEvents.map((event, index) => (
              <li key={`${event.type}-${event.fromDate}-${index}`} className="flex flex-wrap gap-x-3">
                <span className="min-w-24 font-medium">{formatDate(event.fromDate) || t('wizardSteps.lifeEvents.noDate')}</span>
                <span>{t(`wizardSteps.lifeEvents.types.${event.type}`)}</span>
                <span>{event.personName || [event.city, event.country].filter(Boolean).join(', ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="space-y-10">
        {categoryConfig.map(({ category, icon: Icon, eventTypes, defaultType }) => {
          const categoryLabel = t(`wizardSteps.lifeEvents.groups.${category}.title`);
          return (
            <section key={category} aria-labelledby={`life-events-${category}-title`}>
              <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-2 dark:border-slate-800">
                <Icon size={20} className="text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <h3 id={`life-events-${category}-title`} className="text-lg font-medium text-slate-800 dark:text-slate-200">{categoryLabel}</h3>
              </div>

              {category === 'family' && (
                <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">{t('wizardSteps.lifeEvents.familyHint')}</p>
              )}
              <div className="space-y-4">
                {fields.map((field, index) => {
                  if (lifeEvents[index]?.category !== category) return null;
                  const isEducation = category === 'education';
                  const isCareer = category === 'career';
                  const isFamily = category === 'family';
                  const identityField = isFamily ? 'personName' : 'institution';
                  const identityLabel = isFamily
                    ? t('wizardSteps.lifeEvents.personName')
                    : isCareer
                      ? t('wizardSteps.lifeEvents.employer')
                      : t('wizardSteps.lifeEvents.institution');

                  return (
                    <fieldset key={field.id} className="relative rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
                      <legend className="sr-only">{t('wizardSteps.lifeEvents.entryTitle', { number: index + 1 })}</legend>
                      <button
                        type="button"
                        aria-label={t('wizardSteps.lifeEvents.removeEvent', { number: index + 1 })}
                        onClick={() => remove(index)}
                        className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                      >
                        <Trash2 size={18} />
                      </button>

                      <div className="grid grid-cols-1 gap-4 pr-10 md:grid-cols-2">
                        <Select
                          label={t('wizardSteps.lifeEvents.eventType')}
                          {...register(`lifeEvents.${index}.type`)}
                          options={eventTypes.map((eventType) => ({
                            value: eventType,
                            label: t(`wizardSteps.lifeEvents.types.${eventType}`),
                          }))}
                        />
                        <Input
                          label={t('wizardSteps.lifeEvents.fromDate')}
                          type="date"
                          {...register(`lifeEvents.${index}.fromDate`)}
                          error={errors.lifeEvents?.[index]?.fromDate?.message}
                        />
                        <Input
                          label={t('wizardSteps.lifeEvents.toDate')}
                          type="date"
                          {...register(`lifeEvents.${index}.toDate`)}
                          error={errors.lifeEvents?.[index]?.toDate?.message}
                        />
                        {(isEducation || isCareer || isFamily) && (
                          <Input
                            label={identityLabel}
                            maxLength={300}
                            {...register(`lifeEvents.${index}.${identityField}`)}
                            error={isFamily
                              ? errors.lifeEvents?.[index]?.personName?.message
                              : errors.lifeEvents?.[index]?.institution?.message}
                          />
                        )}
                        {(isEducation || isCareer) && (
                          <Input
                            label={isCareer ? t('wizardSteps.lifeEvents.jobTitle') : t('wizardSteps.lifeEvents.qualification')}
                            maxLength={300}
                            {...register(`lifeEvents.${index}.title`)}
                            error={errors.lifeEvents?.[index]?.title?.message}
                          />
                        )}
                      </div>

                      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-700">
                        <h4 className="mb-3 text-sm font-medium text-slate-800 dark:text-slate-200">
                          {t('wizardSteps.lifeEvents.addressTitle')}
                        </h4>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                          <div className="md:col-span-3">
                            <Input label={t('wizardSteps.lifeEvents.street')} maxLength={300} {...register(`lifeEvents.${index}.street`)} />
                          </div>
                          <Input label={t('wizardSteps.lifeEvents.houseNumber')} maxLength={50} {...register(`lifeEvents.${index}.houseNumber`)} />
                          <Input label={t('wizardSteps.lifeEvents.zipCode')} maxLength={30} {...register(`lifeEvents.${index}.zipCode`)} />
                          <div className="md:col-span-2">
                            <Input label={t('wizardSteps.lifeEvents.city')} maxLength={200} {...register(`lifeEvents.${index}.city`)} />
                          </div>
                          <Input label={t('wizardSteps.lifeEvents.country')} maxLength={100} {...register(`lifeEvents.${index}.country`)} />
                        </div>
                      </div>

                      <div className="mt-4">
                        <Input
                          label={t('wizardSteps.lifeEvents.notes')}
                          maxLength={1000}
                          {...register(`lifeEvents.${index}.notes`)}
                          error={errors.lifeEvents?.[index]?.notes?.message}
                        />
                      </div>
                    </fieldset>
                  );
                })}

                <button
                  type="button"
                  onClick={() => append(createLifeEvent(category, defaultType))}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 py-3 font-medium text-indigo-600 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:text-indigo-400 dark:hover:bg-slate-800/50"
                >
                  <Plus size={20} />
                  {t(`wizardSteps.lifeEvents.groups.${category}.add`)}
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
