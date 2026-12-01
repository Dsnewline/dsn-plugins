# DSN DaData

Серверный плагин для подсказок адресов, организаций, банков, ФИО и email через DaData.

## Установка

Выберите плагин в мастере `dsn setup` либо установите его в существующий DSN-проект после публикации версии в каталоге:

```sh
dsn plugin install dadata
dsn plugin enable dadata
```

Для разработки используйте `dsn plugin install dadata --libs <workspace>`, где в `<workspace>` находится checkout `dsn-plugins`. Локальная установка не проверяется подписью npm registry.

Плагин требует включённые PostgreSQL и Plugin Storage API. Перед запросами сохраните `DADATA_API_KEY` через защищённую настройку установщика. Ключ хранится на сервере в Plugin Storage, зашифрованном `PLUGIN_MASTER_KEY`; клиентский SDK не получает его.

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
