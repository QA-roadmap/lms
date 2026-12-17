import Link from "next/link";
import { clsx } from "clsx";
import { Wordmark } from "@/components/site/SiteHeader";
import { container, focusRing } from "@/components/site/primitives";

const COLUMNS = [
  {
    title: "Навчання",
    links: [
      { label: "Програми", href: "/courses" },
      { label: "Кар'єрний шлях", href: "/skills" },
      { label: "Блог", href: "/blog" },
      { label: "Кабінет", href: "/academy" },
    ],
  },
  {
    title: "Підтримка",
    links: [
      { label: "Питання", href: "/#faq" },
      { label: "Написати нам", href: "mailto:support@qaroadmap.dev" },
      { label: "Нагору", href: "#top" },
    ],
  },
  {
    title: "Документи",
    links: [
      { label: "Конфіденційність", href: "/privacy" },
      { label: "Умови використання", href: "/terms" },
    ],
  },
];

const linkCls = clsx("-my-1 inline-block rounded-full py-1 text-[15px] transition-colors duration-300 hover:text-muted-foreground", focusRing);

export function Footer() {
  return (
    <footer className="relative pt-20 pb-10 sm:pt-28">
      <div className={container}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" aria-label="QA Roadmap — на головну" className={clsx("inline-flex rounded-full", focusRing)}>
              <Wordmark />
            </Link>
            <p className="mt-6 max-w-[20ch] text-[clamp(26px,2.6vw,36px)] leading-[1.1] font-medium tracking-[-0.035em]">
              Твій шлях у QA — від першого тест-кейсу до автотестів.
            </p>
            <a
              href="mailto:support@qaroadmap.dev"
              className={clsx(
                "mt-8 flex h-14 max-w-[26rem] items-center justify-between rounded-full bg-muted p-1.5 pl-5 text-[15px] text-muted-foreground transition-colors hover:text-foreground",
                focusRing,
              )}
            >
              support@qaroadmap.dev
              <span className="grid h-full place-items-center rounded-full bg-foreground px-5 text-[14px] font-medium text-background">
                Написати
              </span>
            </a>
          </div>
          <nav
            aria-label="Футер"
            className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-10 lg:col-span-6 lg:col-start-7"
          >
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="text-[13px] text-muted-foreground">{col.title}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.href.startsWith("/") ? (
                        <Link href={l.href} className={linkCls}>
                          {l.label}
                        </Link>
                      ) : (
                        <a href={l.href} className={linkCls}>
                          {l.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-20 flex flex-col gap-3 text-[13px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} QA Roadmap. Усі права захищено.</p>
          <p>Онлайн · Українською · Для тих, хто думає тест-кейсами.</p>
        </div>
      </div>
    </footer>
  );
}
