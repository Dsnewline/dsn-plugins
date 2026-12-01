# DSN DaData

Плагин добавляет в приложение DSNewLine операции подсказок и поиска DaData: адреса, компании, банки, имена и email. Пользователи устанавливают его через DSN CLI или CMS, когда опубликованная версия доступна в каталоге.

Разработчикам для изменений понадобятся совместимые версии DSN Core, Protocol, API и SDK. Если доступа к библиотекам нет, запросите его у команды DSNewLine. Первый плагин и его lifecycle описаны в [руководстве разработчика](../../docs/CREATE-FIRST-PLUGIN.md).

## Операции

Каждая операция требует авторизованную сессию и отдельное разрешение:

- `dadata.address.suggest` — `{ "query": "Москва", "count": 5 }`
- `dadata.company.suggest` — `{ "query": "Сбербанк", "count": 5 }`
- `dadata.bank.suggest` — `{ "query": "Сбербанк", "count": 5 }`
- `dadata.name.suggest` — `{ "query": "Иван", "count": 5 }`
- `dadata.email.suggest` — `{ "query": "ivan@example", "count": 5 }`
- `dadata.company.find` — `{ "inn": "7707083893" }`
- `dadata.bank.find` — `{ "bic": "044525225" }`

Клиент вызывает операцию через DSN SDK:

```ts
const suggestions = await dsn.call("dadata.address.suggest", {
  query: "Москва",
  count: 5,
});
```

Ключ DaData хранится на сервере и не передаётся клиенту. Плагин выполняется в процессе API, а не в изолированной среде. Подробности сетевых запросов и обработки ошибок находятся в исходниках `src/services/`.
