# DSN DaData

Серверный плагин для подсказок адресов, организаций, банков, ФИО и email через DaData.

## Установка

Выберите плагин в мастере `dsn setup` либо установите опубликованную версию кнопкой «Установить» в разделе «Маркетплейс» админки. Установка доступна, когда приложение запущено через `dsn setup` или `dsn serve`: сервер сам скачает пакет, перезапустит API и подтвердит запуск Health Check.

CLI-команды доступны как запасной вариант:

```sh
dsn plugin install dadata
dsn plugin configure dadata
dsn plugin enable dadata
```

Для разработки используйте `dsn plugin install dadata --libs <workspace>`, где в `<workspace>` находится checkout `dsn-plugins`. Локальная установка не проверяется подписью npm registry.

Плагин требует включённые PostgreSQL и Plugin Storage API. После установки можно задать `DADATA_API_KEY` в форме настроек плагина в админке. Значение хранится в Plugin Storage и никогда не возвращается клиенту. Команда `dsn plugin configure dadata` остаётся доступной из CLI.

## Операции

Все операции требуют авторизованную сессию и отдельное permission:

- `dadata.address.suggest` — `{ "query": "Москва", "count": 5 }`
- `dadata.company.suggest` — `{ "query": "Сбербанк", "count": 5 }`
- `dadata.bank.suggest` — `{ "query": "Сбербанк", "count": 5 }`
- `dadata.name.suggest` — `{ "query": "Иван", "count": 5 }`
- `dadata.email.suggest` — `{ "query": "ivan@example", "count": 5 }`
- `dadata.company.find` — `{ "inn": "7707083893" }`
- `dadata.bank.find` — `{ "bic": "044525225" }`

Пример вызова из JavaScript/TypeScript:

```ts
const suggestions = await dsn.call('dadata.address.suggest', {
  query: 'Москва',
  count: 5,
});
```

Ограничения и политика ошибок DaData описаны в `src/services/dadata.service.js`. Плагин выполняется внутри процесса приложения, а не в OS-level sandbox; устанавливайте только доверенные пакеты.
