# Лабораторная работа № 6. Вариант 1

Антонова Екатерина Вадимовна, БАС2303

[Отдельный отчёт по работе](./report.pdf)

## Запуски GitHub Actions

| Этап | Коммит | GitHub Actions |
| --- | --- | --- |
| A. Исходный запуск | 45f5dad | [Открыть](URL_A) |
| Б. Учебная ошибка | 0b45d71 | [Открыть](URL_B) |
| В. Исправление |  c4c297a | [Открыть](URL_C) |

## Локальный запуск

- Node.js LTS, npm 10.9.3, Playwright 1.66.0
- Образ CI: `mcr.microsoft.com/playwright:v1.66.0-noble`
- Переменные окружения: `STUDENT_NAME`, `STUDENT_GROUP` (значения — в секретах репозитория)
- Установка: `npm ci`, `npx playwright install chromium`
- Запуск: `npx playwright test --project=chromium`
- Отчёт: `npx playwright show-report playwright-report`

## Jobs

- `collect` — выводит версии Node/npm/Playwright, собирает `tests-list.txt` (`--list`), публикует артефакт `tests-list`.
- `e2e` — запускает тесты (`--reporter=list`), использует секреты `STUDENT_NAME`/`STUDENT_GROUP`. Запускается после `collect` (`needs: collect`).

## Что изменено в Б

В `auth.spec.ts` временно изменено ожидаемое значение ФИО на «Учебная ошибка» — тест упал на проверке `toContainText`. В В изменение отменено (`git revert`), тест снова прошёл.
