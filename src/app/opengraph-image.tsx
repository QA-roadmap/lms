import { ogImage, ogSize, ogContentType } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({
    eyebrow: "Курси з тестування ПЗ",
    title: "Маршрут у QA — від першого тест-кейсу до офера",
    description: "Ручне тестування, API та автоматизація на Playwright і Selenium — короткі уроки й практика.",
  });
}
