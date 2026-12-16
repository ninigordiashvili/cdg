import type { Metadata } from 'next';
import Events from '@/components/pages/Events';
import { getDictionary } from '@/get-dictionary';
import type { Locale } from '@/i18n-config';
import { listPublicEvents } from '@/server/events';

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const lang = (await props.params).lang as Locale;
  const dictionary = await getDictionary(lang);
  return { title: dictionary.nav.events };
}

export default async function Page(props: Props) {
  const lang = (await props.params).lang as Locale;
  const dictionary = await getDictionary(lang);
  const rows = await listPublicEvents();
  const locale = lang === 'ge' ? 'ka' : 'en';
  const month = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
  const events = rows.map((e) => {
    const date = new Date(`${e.date}T00:00:00Z`);
    return {
      id: e.id,
      day: String(date.getUTCDate()),
      month: month.format(date),
      year: String(date.getUTCFullYear()),
      location: e.location,
      title: (lang === 'en' && e.titleEn) || e.titleGe,
      text: (lang === 'en' && e.textEn) || e.textGe,
    };
  });
  return (
    <Events dictionary={dictionary.events} common={dictionary.common} lang={lang} events={events} />
  );
}
