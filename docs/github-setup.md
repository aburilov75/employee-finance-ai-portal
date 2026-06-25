# Настройка GitHub для MVP

## Что нужно получить

- GitHub-репозиторий с кодом и артефактами.
- Публичная ссылка GitHub Pages, по которой владелец продукта может самостоятельно кликать демо.
- Версии прототипа через commits, pull requests и releases.

## Создание репозитория через gh

Если репозиторий еще не создан:

```bash
gh repo create employee-finance-ai-portal --public --source=. --remote=origin --push
```

Для MVP используем public repository, потому что данные обезличены, а GitHub Pages для public repository доступен на бесплатном GitHub-плане.

Если позже потребуется закрыть код, можно перейти на private repository и отдельно проверить доступность GitHub Pages на выбранном GitHub-плане.

## Включение GitHub Pages

После первого push нужно открыть настройки репозитория:

```bash
gh repo view --web
```

Дальше в GitHub:

1. Settings.
2. Pages.
3. Build and deployment.
4. Source: GitHub Actions.

После этого workflow `.github/workflows/pages.yml` будет публиковать демо при каждом push в `main`.

## Рекомендуемый цикл работы

```bash
git status
npm run build
git add .
git commit -m "Build MVP prototype workflow"
git push
```

После деплоя ссылка появится в GitHub Actions или в Settings -> Pages.

## Версии демо

Рекомендуемый формат тегов:

```text
v0.1.0-clickable-mvp
v0.2.0-product-owner-feedback
v0.3.0-lead-routing
```

Создание release через gh:

```bash
gh release create v0.1.0-clickable-mvp --title "v0.1.0 Clickable MVP" --notes "Первый кликабельный MVP: домены, AI-заглушка, подборка, мок-лид."
```

## GitHub Issues

Рекомендуемые labels:

- `scenario`;
- `copy`;
- `compliance`;
- `catalog`;
- `bug`;
- `demo-feedback`;
- `product-owner`;
- `tech`.

Создать issue из терминала:

```bash
gh issue create --title "Уточнить текст дисклеймера для кредита" --label "compliance,copy" --body "Описание задачи..."
```

## Перед каждым публичным демо

- Проверить, что каталог содержит только моковые или разрешенные данные.
- Проверить, что нет реальных ФИО, телефонов и email сотрудников.
- Выполнить `npm run build`.
- Пройти 2-3 демо-сценария.
- Убедиться, что ссылка GitHub Pages открывается без авторизации.
