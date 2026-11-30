# DSN Plugins

Official plugin ecosystem for DSNewLine.

DSN Plugins — централизованная система расширений для приложений, разработанных на базе экосистемы DSN.

Плагины позволяют добавлять новые интеграции, сервисы и бизнес-функции без изменения основного ядра приложения.

## DSN Ecosystem


## Repository Structure

Рекомендуемая структура репозитория:

```text
dsn-plugins/
├── plugins/
│   ├── dsn-plugin-dadata/
│   ├── dsn-plugin-robokassa/
│   └── dsn-plugin-example/
├── registry/
│   └── index.json
├── scripts/
├── docs/
├── .github/
│   └── workflows/
├── README.md
└── LICENSE
```

Все официальные плагины располагаются в одном репозитории. Каждый плагин имеет независимую версию, зависимости и цикл выпуска обновлений.

## Requirements

- Node.js 24+
- npm
- Git
- DSN CLI
- DSN Core
- DSN API
- PostgreSQL — для постоянного хранения настроек и секретов

## Creating a Plugin

Запустите DSN CLI:

```bash
dsn create
```

В интерактивном меню выберите шаблон `plugin`.

Укажите название нового плагина, например:

```text
dsn-plugin-example
```

Разместите созданный проект в директории `plugins/`.

```bash
cd plugins/dsn-plugin-example
npm install
npm run dev
```

## Plugin Structure

Рекомендуемая структура отдельного плагина:

```text
dsn-plugin-example/
├── src/
│   ├── plugin.js
│   ├── services/
│   ├── configuration/
│   ├── handlers/
│   └── utils/
├── migrations/
├── tests/
├── package.json
└── README.md
```

Дополнительные директории создаются по необходимости.

## Plugin Definition

Каждый плагин должен экспортировать определение, созданное через `definePlugin` из DSN Core.

```javascript
import { definePlugin } from "@dsnewline/core";

export default definePlugin({
  manifest: {
    id: "app.dsn-plugin-example",
    name: "DSN Example",
    version: "0.1.0",
    apiVersion: 1,
    dependencies: [],
  },

  async start(context) {
    // Initialize plugin resources.
  },

  async stop(context) {
    // Release plugin resources.
  },
});
```

## Plugin Manifest

| Property | Description |
|---|---|
| `id` | Уникальный идентификатор плагина |
| `name` | Отображаемое название |
| `version` | Версия плагина |
| `apiVersion` | Версия Plugin API |
| `dependencies` | Идентификаторы зависимых плагинов |

Идентификаторы должны быть уникальными и соответствовать формату DSN Core.

```text
app.dsn-plugin-dadata
app.dsn-plugin-robokassa
app.dsn-plugin-telegram
app.dsn-plugin-sms
```

## Plugin Lifecycle

Плагин управляется через жизненный цикл DSN Core.

### Start

Метод `start()` предназначен для:

- Инициализации сервисов.
- Подготовки ресурсов.
- Установления необходимых соединений.
- Запуска внутренних механизмов плагина.

### Stop

Метод `stop()` предназначен для:

- Закрытия соединений.
- Остановки фоновых процессов.
- Освобождения ресурсов.
- Корректного завершения работы.

Плагин не должен самостоятельно завершать процесс основного приложения.

## Plugin Context

DSN Core предоставляет контекст выполнения плагина:

```typescript
interface PluginContext {
  readonly config: CoreConfig;
  readonly logger: Logger;

  resolve<T>(token: ServiceToken<T>): T;
}
```

Доступ к сервисам приложения должен осуществляться через предусмотренные механизмы DSN Core.

Не следует создавать прямые зависимости от внутренних модулей конкретного приложения.

## Plugin Services

Бизнес-логика должна располагаться в отдельных сервисах.

```javascript
export class ExampleService {
  constructor({ apiKey }) {
    if (!apiKey) {
      throw new Error("API key is required");
    }

    this.apiKey = apiKey;
  }

  async checkConnection() {
    // Implement integration check.
    return true;
  }
}
```

Для внешних интеграций необходимо предусматривать:

- Валидацию входных данных.
- Ограничение времени выполнения запросов.
- Обработку сетевых ошибок.
- Контроль частоты запросов.
- Безопасное хранение учётных данных.
- Изоляцию данных пользователей и организаций.

## Plugin Configuration

Плагины должны поддерживать настройку без изменения исходного кода приложения.

Пример конфигурации для будущего Marketplace:

```json
{
  "fields": [
    {
      "key": "API_KEY",
      "label": "API Key",
      "type": "secret",
      "required": true
    },
    {
      "key": "timeout",
      "label": "Request timeout",
      "type": "number",
      "default": 10000
    }
  ]
}
```

Данный формат является проектируемым контрактом Marketplace, а не действующим полем `PluginManifest`.

## Secrets Management

Секретные данные плагинов должны храниться на сервере.

Запрещается хранить API-ключи:

- В исходном коде.
- В клиентском JavaScript.
- В Git-репозитории.
- В открытых настройках.
- В логах.
- В ответах публичного API.

DSN API использует Plugin Storage и шифрование AES-256-GCM.

Единственный общий мастер-ключ инфраструктуры задаётся на сервере:

```env
PLUGIN_MASTER_KEY=<64 hexadecimal characters>
```

Ключи отдельных интеграций должны сохраняться в PostgreSQL в зашифрованном виде.

Настройки и секреты изолируются по идентификатору плагина и области приложения — `scopeId`.

## Database

Инфраструктура плагинов использует следующие таблицы:

| Table | Description |
|---|---|
| `dsn_plugin_releases` | Версии и архивы плагинов |
| `dsn_plugin_active` | Активные версии |
| `installed_plugins` | Метаданные установленных плагинов |
| `plugin_settings` | Настройки |
| `plugin_secrets` | Зашифрованные секреты |
| `plugin_migrations` | История миграций плагинов |
| `dsn_migration_history` | История системных миграций |

Плагины, которым необходимы собственные таблицы, должны предоставлять миграции.

```text
migrations/
└── 20261130000001_initial.sql
```

Пример:

```sql
CREATE TABLE dsn_example_records (
    id UUID PRIMARY KEY,
    scope_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

Требования к миграциям:

- Контроль версий.
- Контрольные суммы.
- Транзакционное выполнение.
- Защита от повторного применения.
- Совместимость с предыдущими версиями.
- Отсутствие несанкционированного удаления данных.

Автоматический запуск миграций при установке плагинов находится в разработке.

## API Integration

Плагин не должен предоставлять незащищённый прямой доступ к своим внутренним сервисам.

Рекомендуемая схема взаимодействия:

```text
DSN UI
   ↓
DSN SDK
   ↓
DSN API
   ↓
DSN Protocol
   ↓
Plugin Service
   ↓
External Service
```

Все запросы должны проходить предусмотренные приложением проверки авторизации, разрешений, области доступа и валидации.

## UI Integration

Для пользовательских интерфейсов используется DSN UI.

Плагин может предоставлять:

- Компоненты настройки.
- Формы подключения.
- Виджеты.
- Дополнительные страницы.
- Элементы административной панели.
- Специализированные поля ввода.

Например, для DaData:

```text
DadataAddressInput
DadataCompanyInput
DadataBankInput
DadataNameInput
DadataEmailInput
```

Клиентские компоненты взаимодействуют с DSN API через SDK и не получают доступ к секретам интеграций.

Подключение новых клиентских компонентов может требовать пересборки приложения.

## Plugin Registry

Централизованный каталог плагинов планируется размещать в:

```text
registry/index.json
```

Пример проектируемой записи:

```json
{
  "id": "app.dsn-plugin-dadata",
  "name": "DSN DaData",
  "description": "Address and company suggestions",
  "version": "0.1.0",
  "apiVersion": 1,
  "category": "integrations",
  "official": true,
  "repository": "Dsnewline/dsn-plugins",
  "releaseTag": "dadata-v0.1.0"
}
```

Каталог предназначен для автоматического обнаружения новых плагинов и доступных обновлений подключёнными приложениями DSN.

## Plugin Marketplace

Marketplace является проектируемой частью административных шаблонов DSN CLI.

Предусмотренные возможности:

- Каталог плагинов.
- Поиск и фильтрация.
- Просмотр информации о плагине.
- Установка.
- Настройка.
- Проверка подключения.
- Активация и отключение.
- Обновление.
- Удаление.
- Просмотр журналов.
- Управление разрешениями.

### Installation Flow

```text
Discover plugin
       ↓
Download release
       ↓
Verify signature and checksum
       ↓
Check compatibility
       ↓
Approve permissions
       ↓
Register plugin
       ↓
Apply migrations
       ↓
Configure settings
       ↓
Check connection
       ↓
Activate plugin
```

Установка и обновление выполняются сервером. Динамическая активация должна учитывать жизненный цикл Core и при необходимости выполнять контролируемый перезапуск.

## Distribution

Официальные плагины планируется распространять через GitHub Releases.

Рекомендуемая структура релиза:

```text
dadata-v0.1.0.zip
dadata-v0.1.0.zip.sig
dadata-v0.1.0.manifest.json
```

Каждый релиз должен проходить:

- Проверку исходного кода.
- Автоматические тесты.
- Проверку совместимости.
- Вычисление SHA-256.
- Подписание Ed25519.
- Проверку запрашиваемых возможностей.

Доступ к приватному репозиторию осуществляется исключительно серверной инфраструктурой.

GitHub-токены не должны передаваться браузеру или клиентским SDK.

## Security

Все плагины должны соблюдать требования безопасности DSN.

- Минимально необходимые разрешения.
- Изоляция организаций и пользователей.
- Запрет выполнения непроверенных архивов.
- Проверка цифровых подписей.
- Защита секретных данных.
- Валидация входящих и исходящих данных.
- Контроль внешних сетевых запросов.
- Аудит критических операций.
- Корректное освобождение ресурсов.

Подпись релиза подтверждает его происхождение, но не гарантирует безопасность выполняемого кода. Недоверенные плагины требуют отдельной изоляции.

## Versioning

Каждый плагин использует Semantic Versioning.

```text
MAJOR.MINOR.PATCH
```

- `MAJOR` — несовместимые изменения.
- `MINOR` — новая совместимая функциональность.
- `PATCH` — исправления ошибок.

Версия плагина не зависит от версии других плагинов в репозитории.

## Available Plugins

| Plugin | Description | Status |
|---|---|---|
| DSN DaData | Адреса, организации, банки, ФИО и email | Development |
| DSN Robokassa | Платёжная интеграция | Planned |
| DSN Telegram | Интеграция с Telegram | Planned |
| DSN SMS | Отправка SMS | Planned |
| DSN Email | Почтовые интеграции | Planned |
| DSN S3 | Объектное хранилище | Planned |

## Development Status

### Implemented

- DSN CLI plugin template.
- Plugin Registry и Plugin Manager в Core.
- Plugin lifecycle.
- Проверка подписей и контрольных сумм.
- PostgreSQL Deployment Store.
- Migration Engine.
- PostgreSQL Migration Store.
- SQL Migration Loader.
- Plugin Storage.
- Plugin Secret Provider.
- AES-256-GCM encryption.
- Подключение Plugin Services к API Runtime.
- Базовые запросы DaData.

### In Development

- Автоматическая установка плагинов.
- Управление конфигурацией через API.
- Автоматические миграции при установке.
- Централизованный GitHub Registry.
- Интеграция с Protocol и SDK.
- Marketplace UI.
- Управление обновлениями.
- Активация и отключение через административную панель.
- Интеграционные тесты полного жизненного цикла.

## Contributing

При разработке нового плагина необходимо:

1. Создать проект через DSN CLI.
2. Определить уникальный идентификатор.
3. Реализовать необходимые сервисы.
4. Предусмотреть безопасную конфигурацию.
5. Добавить миграции при необходимости.
6. Реализовать тесты.
7. Подготовить документацию.
8. Проверить совместимость с DSN Core.
9. Подготовить релиз для централизованного каталога.

## License

See the LICENSE file for license information.

## DSNewLine

**Build once. Extend everywhere.**

Website: https://dsnewline.ru

GitHub: https://github.com/Dsnewline

Copyright © 2026 DSNewLine.