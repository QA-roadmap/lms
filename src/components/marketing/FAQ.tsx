import { clsx } from "clsx";
import { faqSchema, type FAQItem } from "@/lib/seo";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { ArrowIcon, container, ease, focusRing, h2, lead, Reveal } from "@/components/site/primitives";
import { Words } from "@/components/site/Words";

const FAQS: FAQItem[] = [
  {
    q: "Кому підійдуть ці курси?",
    a: "Тим, хто хоче увійти в IT через тестування з нуля, а також ручним тестувальникам, які хочуть прокачатись до автоматизації. Спеціальний досвід не потрібен — досить впевненого користування комп'ютером.",
  },
  {
    q: "Чи отримую я довічний доступ?",
    a: "Так — кожен курс купується один раз. Заплатив один раз — і курс назавжди твій, разом з усіма майбутніми оновленнями контенту. Жодних підписок чи повторних списань.",
  },
  {
    q: "Чи можна спробувати безкоштовно?",
    a: "Так — перші уроки кожного курсу відкриті без реєстрації та оплати. Можна одразу зануритись і зрозуміти, чи підходить тобі формат подачі.",
  },
  {
    q: "Які інструменти й теми ви розглядаєте?",
    a: "Тест-дизайн і тест-кейси, баг-репортинг, тестування API (Postman), основи SQL і Git, а також автоматизацію на Selenium і Playwright. Фокус на тому, чим реально користуються QA-команди в продуктах.",
  },
  {
    q: "Чим це відрізняється від безкоштовних відео на YouTube?",
    a: "Кожна тема прив'язана до реального проєкту, який ти доводиш до кінця. Ми розбираємо складні речі — пріоритизацію тестування, роботу з вимогами, регресію, комунікацію з розробниками — те, що відео на YouTube зазвичай оминають. Плюс — сертифікат і доступ до спільноти.",
  },
  {
    q: "Чи видаєте ви сертифікат?",
    a: "Так. Після завершення всіх модулів курсу ти отримуєш сертифікат з унікальним публічним посиланням, яким можна поділитись у LinkedIn чи резюме.",
  },
  {
    q: "Чи можна повернути кошти за курс?",
    a: "Курс — цифровий продукт, тому після відкриття доступу кошти не повертаються (детально — в Умовах використання). Щоб ти міг оцінити формат заздалегідь, перші уроки кожного курсу відкриті безкоштовно й без реєстрації. Якщо ж після оплати доступ не відкрився з технічних причин — напиши на support@qaroadmap.dev, і ми надамо доступ або повернемо кошти.",
  },
];

/** Template FAQ: heading + «still curious» card on the left, accordion on the right */
export function FaqSection({ faqs, id = "faq" }: { faqs: FAQItem[]; id?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative scroll-mt-24 py-24 sm:py-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faqs)) }} />
      <div className={clsx(container, "grid gap-12 lg:grid-cols-12 lg:gap-10")}>
        <div className="lg:col-span-5">
          <Words id={`${id}-title`} text="Питання," muted="і відповіді" className={clsx(h2, "max-w-[12ch]")} />
          <Reveal>
            <p className={clsx(lead, "mt-6 max-w-[24rem]")}>Коротко про те, що зазвичай питають перед першим уроком.</p>
          </Reveal>
          <Reveal className="relative mt-10 max-w-[26rem]">
            <div className="notch notch-br overflow-hidden rounded-[32px] bg-foreground p-7 text-background">
              <p className="text-[20px] font-medium tracking-[-0.02em]">Ще є питання?</p>
              <p className="mt-2 max-w-[min(17rem,calc(100%-56px))] text-[14.5px] leading-snug text-background/65">
                Напиши нам — жива людина відповість протягом дня.
              </p>
            </div>
            <a
              href="mailto:support@qaroadmap.dev"
              aria-label="Написати на support@qaroadmap.dev"
              className={clsx(
                "absolute right-0 bottom-0 grid size-[68px] place-items-center rounded-full bg-muted transition-[rotate,scale] duration-500 hover:-rotate-45 active:scale-95",
                ease,
                focusRing,
              )}
            >
              <ArrowIcon direction="up-right" />
            </a>
          </Reveal>
        </div>
        <div className="lg:col-span-7">
          <FaqAccordion items={faqs} />
        </div>
      </div>
    </section>
  );
}

export function FAQ() {
  return <FaqSection faqs={FAQS} />;
}
