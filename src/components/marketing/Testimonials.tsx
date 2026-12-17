import { clsx } from "clsx";
import { container, ease, Reveal } from "@/components/site/primitives";
import { Words } from "@/components/site/Words";
import { QuoteCarousel, type Quote } from "@/components/marketing/HomeInteractive";
import { getCourses } from "@/lib/sanity";
import { courseLessonCount } from "@/lib/courses";

export const TESTIMONIALS: Quote[] = [
  {
    quote:
      "Найкраща інвестиція в кар'єру. Вже на третьому тижні я писала перші тест-кейси, а через два місяці після курсу отримала офер на позицію QA Engineer.",
    name: "Олена Ткаченко",
    title: "QA Engineer @ Genesis",
  },
  {
    quote:
      "Пройшов з десяток курсів з тестування. Це єдиний, де реально показують, як працює QA в продуктовій команді — баг-репорти, регресія, робота з розробниками.",
    name: "Андрій Мельник",
    title: "Senior QA Engineer @ EPAM",
  },
  {
    quote:
      "Модуль з автоматизації повністю змінив мій підхід до тестування. Перейшла від ручних чек-листів до власних тестових фреймворків на Playwright.",
    name: "Юлія Коваленко",
    title: "QA Automation Engineer @ Grammarly",
  },
  {
    quote:
      "Дуже цінний практичний матеріал. Після кожного уроку відчуваєш реальний прогрес. Тест-дизайн та API-тестування розібрані чітко і по суті.",
    name: "Максим Іванченко",
    title: "QA Engineer @ Preply",
  },
  {
    quote:
      "Курс допоміг систематизувати знання після 2 років хаотичного навчання. Тепер розумію як тестувати API, пишу нормальні тест-кейси і не боюся SQL.",
    name: "Катерина Борисова",
    title: "Manual QA @ Readdle",
  },
  {
    quote:
      "Зміна сфери з бухгалтерії в QA здавалась нереальною — але цей курс буквально взяв мене за руку і провів від «що таке API» до першого офера.",
    name: "Наталія Семенюк",
    title: "QA Engineer @ MacPaw",
  },
];

/** "урок" / "уроки" / "уроків" for a count */
function lessonsWord(n: number) {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return "урок";
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return "уроки";
  return "уроків";
}

/** Template «proof» block: quote carousel + a dark stat card and a soft one */
export async function Testimonials({
  quotes = TESTIMONIALS,
  title = "Студенти, що починали з нуля,",
  muted = "вже працюють у QA",
}: {
  quotes?: Quote[];
  title?: string;
  muted?: string;
}) {
  // Real figure from the catalog (not a marketing number)
  const courses = await getCourses();
  const lessons = courses.reduce((acc, c) => acc + courseLessonCount(c), 0);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className={container}>
        <Words
          id="reviews-title"
          text={title}
          muted={muted}
          className="max-w-[18ch] text-[clamp(40px,5.4vw,84px)] leading-[0.96] font-medium tracking-[-0.05em] text-balance"
        />
        <div className="mt-14 grid gap-3 lg:mt-20 lg:grid-cols-12">
          <Reveal className="relative lg:col-span-8">
            <QuoteCarousel quotes={quotes} />
          </Reveal>
          <div className="grid grid-cols-2 gap-3 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-[1.2fr_1fr]">
            <Reveal delay={0.08} className="col-span-2 lg:col-span-1">
              <div className="group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-[40px] bg-foreground p-7 text-background sm:p-8">
                {["-top-1/3 -right-1/4 w-[90%]", "-top-1/4 -right-[12%] w-[60%]"].map((pos) => (
                  <span
                    key={pos}
                    aria-hidden
                    className={clsx(
                      "pointer-events-none absolute aspect-square rounded-full border border-background/15 transition-transform duration-[1.2s] group-hover:scale-110",
                      ease,
                      pos,
                    )}
                  />
                ))}
                <p className="relative text-[clamp(56px,6vw,88px)] leading-none font-medium tracking-[-0.055em]">{lessons}</p>
                <p className="relative max-w-[16rem] text-[15px] leading-snug text-background/70">
                  {lessonsWord(lessons)} із практикою в курсах QA Roadmap
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.14}>
              <div className="flex aspect-square flex-col items-center justify-center rounded-full bg-muted p-6 text-center lg:aspect-auto lg:h-full lg:rounded-[40px]">
                <p className="text-[clamp(40px,4vw,60px)] leading-none font-medium tracking-[-0.05em]">4,9</p>
                <p className="mt-2 text-[13.5px] leading-snug text-muted-foreground">середня оцінка курсів</p>
              </div>
            </Reveal>
            <Reveal delay={0.2} className="lg:hidden">
              <div className="flex aspect-square flex-col items-center justify-center rounded-full bg-muted p-6 text-center">
                <p className="text-[clamp(40px,4vw,60px)] leading-none font-medium tracking-[-0.05em]">30</p>
                <p className="mt-2 text-[13.5px] leading-snug text-muted-foreground">днів гарантії повернення</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
