# Home Services Dashboard

Удобная self-hosted панель сервисов с авторизацией через LDAP/AD, загрузкой иконок, фоном и редактированием карточек прямо из UI.

## Что умеет

- 🔐 Логин через LDAP/Active Directory
- 🧩 Добавление/редактирование/удаление сервисов в интерфейсе
- 🖼 Загрузка иконок (PNG/JPG/WEBP/SVG и др.)
- 🌄 Смена фонового изображения
- 🧹 Автоочистка неиспользуемых файлов в `uploads/`
- 💾 Хранение настроек в `App_Data/*.json`
- ❄️ Зимняя тема: снег, поезд с дымом и снеговик (чисто декоративный слой, данные не затрагивает)

---

## Структура проекта

```text
app.py                  # Flask backend + API
iisstart.htm            # основная страница дашборда
login.htm               # страница логина
css.css                 # стили
assets/                 # SVG и статические ресурсы
uploads/                # загруженные иконки/фоны (создаётся/используется автоматически)
App_Data/
  ├─ services.json      # список карточек
  ├─ settings.json      # настройки UI (например фон)
  └─ ldap_config.json   # LDAP-конфиг
```

---

## Быстрый старт

### Вариант 1: Docker Compose (рекомендуется)

Конфиг и данные лежат на хосте рядом с compose, в образе только код —
пересборка их не трогает. Подробности в **[docker/README.md](docker/README.md)**.

```bash
cd docker
cp .env.example .env            # порт, ключ сессий, UID/GID
nano config/ldap_config.json    # server_uri, bind_password, search_base
docker compose up -d
```

### Вариант 2: локально

#### 1) Требования

- Python **3.10+**
- Доступ к LDAP/AD серверу

#### 2) Установка зависимостей

В проекте есть папка `_pydeps` со времён IIS, но `ldap3` в ней нет — ставьте зависимости сами:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r docker/requirements.txt
```

#### 3) Настройка LDAP

Заполните файл `App_Data/ldap_config.json` (в Docker — `docker/config/ldap_config.json`).

Минимальный рабочий пример:

```json
{
  "server_uri": "ldap://home.local",
  "use_ssl": false,
  "bind_dn": "CN=ldap-reader,DC=home,DC=local",
  "bind_password": "CHANGE_ME",
  "search_base": "DC=home,DC=local",
  "search_filter": "(sAMAccountName={username})",
  "required_group_dn": "CN=HomeServicesUsers,OU=Groups,DC=home,DC=local",
  "session_days": 30,
  "secret_key": "CHANGE_ME_TO_RANDOM_STRING"
}
```

> ⚠️ Обязательно замените `bind_password` и `secret_key`.

#### 4) Запуск

```bash
python3 app.py
```

По умолчанию приложение поднимется на:

- `http://localhost:8080`

Порт меняется переменной `SHOME_PORT`, отладка включается `SHOME_DEBUG=1`.
Полный список переменных — в [CLAUDE.md](CLAUDE.md).

---

## Что и где заполнять (ключи настроек)

Файл: `App_Data/ldap_config.json`

| Ключ | Обязательный | Пример | Описание |
|---|---|---|---|
| `server_uri` | ✅ | `ldap://home.local` | URI LDAP/AD сервера |
| `use_ssl` | ⛔ (рекоменд.) | `false` / `true` | Подключение по SSL |
| `bind_dn` | ✅* | `CN=ldap-reader,DC=home,DC=local` | Сервисная учётка для поиска пользователя |
| `bind_password` | ✅* | `secret` | Пароль сервисной учётки |
| `search_base` | ✅* | `DC=home,DC=local` | База поиска пользователей |
| `search_filter` | ⛔ | `(sAMAccountName={username})` | LDAP-фильтр поиска. `{username}` обязателен |
| `required_group_dn` | ⛔ | `CN=HomeServicesUsers,...` | Ограничение входа по группе |
| `session_days` | ⛔ | `30` | Срок жизни сессии в днях |
| `secret_key` | ✅ | `long-random-string` | Ключ подписи Flask-сессий |
| `user_dn_template` | альтернативно | `uid={username},ou=users,dc=home,dc=local` | Вариант входа БЕЗ `bind_dn`-поиска |

\* Обязательны, если **не** используется `user_dn_template`.

### Два режима LDAP-авторизации

1. **Через поиск пользователя (рекомендуется для AD)**
   - Используются: `bind_dn`, `bind_password`, `search_base`, `search_filter`

2. **Через шаблон DN**
   - Используется: `user_dn_template`
   - Тогда сервисный bind не нужен

---

## Где хранятся данные

Локальный запуск (`python3 app.py`) и Docker используют одну и ту же структуру,
просто по разным путям на хосте:

| Что | Локально | В Docker (на хосте, рядом с compose) |
|---|---|---|
| Карточки сервисов | `App_Data/services.json` | `docker/data/App_Data/services.json` |
| Фон и настройки UI | `App_Data/settings.json` | `docker/data/App_Data/settings.json` |
| Конфиг LDAP | `App_Data/ldap_config.json` | `docker/config/ldap_config.json` |
| Загруженные картинки (иконки + фон) | `uploads/` | `docker/data/uploads/` |

### Формат `services.json`

Плоский массив карточек, порядок в файле = порядок на дашборде:

```json
[
  {
    "id": "уникальная строка (генерируется фронтом, можно любую)",
    "title": "Подпись под иконкой",
    "url": "https://example.home.local",
    "icon": "/uploads/имя_файла.png",
    "isModal": false
  }
]
```

`icon` — путь вида `/uploads/<файл>` (или полный `http(s)://` для внешней картинки).
Сам файл должен реально лежать в `uploads/` — сохранение через UI удаляет из
`uploads/` всё, на что нет ссылки ни в одной карточке, ни в `backgroundUrl` (см. ниже).

### Формат `settings.json`

```json
{ "backgroundUrl": "/uploads/имя_файла_фона.jpg" }
```

Если файла нет или он пустой — фон не задан, дашборд рисует пустой чёрный/тёмный фон по умолчанию.

### Перенос со старого сервера — по шагам

1. Скопировать `services.json` → `App_Data/services.json` (или `docker/data/App_Data/`).
2. Скопировать `settings.json`, если есть фон, туда же.
3. Скопировать **все** файлы из старого `uploads/`, на которые ссылаются `icon` в
   `services.json` и `backgroundUrl` в `settings.json`, в новый `uploads/`.
4. В Docker — выставить владельца `PUID:PGID` из `.env` на `data/`:
   `chown -R <PUID>:<PGID> docker/data`.
5. Открыть дашборд и убедиться, что все карточки и фон отображаются —
   и только после этого трогать кнопки добавления/редактирования в UI.
   Любое сохранение через UI перезаписывает `services.json` целиком и подчищает
   `uploads/` — если часть файлов на шаге 3 забыли скопировать, они удалятся
   как «неиспользуемые» при первом же сохранении.

---

## Частые проблемы

### Не могу войти (401)
- Проверьте `server_uri`, `bind_dn`, `bind_password`
- Проверьте `search_filter` (должен содержать `{username}`)
- Проверьте, что пользователь входит в `required_group_dn` (если используется)

### Иконки не отображаются
- Проверьте, что файл реально лежит в `uploads/`
- Обновите страницу с hard refresh (`Ctrl/Cmd + Shift + R`)

### Сессии «слетают»
- Убедитесь, что `secret_key` задан и не меняется при каждом запуске

---

## API (кратко)

- `POST /api/auth/login` — вход
- `POST /api/auth/logout` — выход
- `GET /api/auth/status` — статус сессии
- `GET/POST /api/services` — список/сохранение сервисов
- `GET/POST /api/settings` — настройки
- `POST /api/upload` — загрузка файла

---

## Зимняя тема и безопасное обновление

Зимняя тема — это только фронтенд: стили в `css.css` и декоративный слой
`assets/winter.js` (снег на canvas, поезд с дымом, снеговик, которого поезд
сбивает на каждом проезде). Скрипт не обращается к API, не меняет
`services.json`, `settings.json`, `ldap_config.json` и `uploads/`.

При обновлении старой установки ничего из данных не перезаписывается:

- в Docker `docker/config/ldap_config.json`, `docker/.env` и `docker/data/`
  лежат на хосте и в образ не попадают — `git pull` и
  `docker compose up -d --build` их не трогают;
- при локальном запуске `App_Data/` и `uploads/` не меняются нашими
  коммитами (в репозитории лежат только шаблонные файлы).

Перед обновлением на всякий случай сделайте бэкап и после сборки проверьте вход:

```bash
tar czf shome-backup-$(date +%F).tar.gz docker/config docker/data docker/.env
git pull
cd docker && docker compose up -d --build
docker compose logs -f shome
```

Если вход через LDAP работает, а старые карточки и иконки на месте — обновление
прошло успешно. Никаких миграций и правок LDAP-конфига для зимней темы не нужно.

---

## Безопасность (важно)

- Не коммитьте реальные пароли в `ldap_config.json` — он в `.gitignore`
- Используйте длинный случайный `secret_key`: `openssl rand -hex 32`
- Для production лучше запускать за reverse proxy (Nginx/Caddy) + HTTPS.
  За прокси включайте `SHOME_TRUST_PROXY=1`, иначе защита от перебора
  посчитает всех клиентов одним IP
- Debug выключен по умолчанию, включается только через `SHOME_DEBUG=1`

### Что закрыто

- **Статика.** Раздаётся только `assets/`. Раньше `static_folder` смотрел в корень проекта,
  и `/App_Data/ldap_config.json` (с паролем bind-учётки), `/app.py` и `/.git/` отдавались
  без авторизации. Если где-то остался старый деплой — там эта дыра ещё живая.
- **Перебор паролей.** 10 попыток с одного IP, затем пауза 5 минут, затем новые 10
  (`SHOME_LOGIN_MAX_ATTEMPTS`, `SHOME_LOGIN_BLOCK_MINUTES`). Иначе перебор идёт прямо в AD
  и лочит доменные учётки.
- **Загрузки.** Принимаются только картинки по белому списку расширений; `/uploads/*` требует
  сессию и отдаётся с `nosniff` + CSP (иначе SVG со скриптом выполнялся бы на своём origin).
