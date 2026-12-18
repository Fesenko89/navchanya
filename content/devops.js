LP.module({
  id: 'infra', name: 'Мережі, тунелі, контейнери', icon: '🐳', color: '#0891b2', group: 'Інфраструктура',
  about: 'Мережа знизу догори, SSH-тунелі й VPN, Docker і Compose, Linux-сервер, Git.',
  topics: [
{ id: 'net', name: 'Мережа: IP, порти, DNS, NAT',
  cheatsheet: `- **IP** — адреса хоста; приватні діапазони: \`10.0.0.0/8\`, \`172.16.0.0/12\`, \`192.168.0.0/16\`; \`127.0.0.1\` — сам хост
- **/24** — маска \`255.255.255.0\`, 256 адрес (254 для хостів)
- **Порт** — номер процесу на хості; TCP (з’єднання, гарантована доставка) vs UDP (без з’єднання, швидко: DNS, відео, WireGuard)
- Відомі порти: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 5432 PostgreSQL, 6379 Redis
- **DNS**: ім’я → IP. Записи: A (IPv4), AAAA (IPv6), CNAME (псевдонім), MX (пошта), TXT
- **NAT**: багато приватних адрес за однією публічною; зовні до тебе не підключитись без проброса порту
- \`0.0.0.0\` у налаштуваннях сервера — слухати на всіх інтерфейсах, \`127.0.0.1\` — лише локально

\`\`\`bash
ss -tlnp              # хто слухає які TCP-порти
curl -v https://site  # подивитись запит і TLS
dig +short example.com
\`\`\``,
  items: [
    { kind: 'quiz', q: 'Сервер у контейнері слухає `127.0.0.1:8000`, порт проброшено, але ззовні не відкривається. Чому?', options: ['127.0.0.1 усередині контейнера — це сам контейнер; треба слухати 0.0.0.0', 'Порт 8000 заборонений', 'Потрібен HTTPS', 'Через DNS'], answer: 0 },
    { kind: 'quiz', q: 'Який порт за замовчуванням у PostgreSQL?', options: ['3306', '5432', '6379', '27017'], answer: 1 },
    { kind: 'match', title: 'Зістав DNS-запис з призначенням', pairs: [['A', 'ім’я → IPv4'], ['CNAME', 'ім’я → інше ім’я'], ['MX', 'поштовий сервер'], ['TXT', 'довільний текст (SPF, перевірка домену)']] },
    { kind: 'truefalse', s: 'WireGuard і DNS зазвичай працюють поверх UDP.', answer: true },
    { kind: 'cloze', text: 'Мережа `/24` містить ___ адрес.', answer: '256' },
    { kind: 'quiz', q: 'Яка адреса НЕ приватна?', options: ['10.1.2.3', '172.20.0.5', '192.168.1.10', '8.8.8.8'], answer: 3 },
    { kind: 'cards', front: 'Як подивитись, які процеси слухають TCP-порти в Linux?', back: '`ss -tlnp` (t — TCP, l — listening, n — без імен, p — процес). Старий варіант: `netstat -tlnp`.' }
  ] },
{ id: 'ssh', name: 'SSH і тунелі (-L, -R, -D)',
  cheatsheet: `**Локальний тунель \`-L\`** — віддалений сервіс з’являється в тебе на порту:
\`\`\`bash
ssh -L 5433:localhost:5432 user@server   # localhost:5433 у тебе → 5432 на сервері
ssh -L 8080:db.internal:80 user@bastion  # через бастіон до внутрішнього хоста
\`\`\`
**Віддалений тунель \`-R\`** — твій локальний сервіс з’являється на сервері:
\`\`\`bash
ssh -R 9000:localhost:3000 user@server   # server:9000 → твій :3000
\`\`\`
**Динамічний \`-D\`** — SOCKS-проксі: \`ssh -D 1080 user@server\`, у браузері SOCKS5 127.0.0.1:1080.

- \`-N\` — без команди (лише тунель), \`-f\` — у фон, \`-J bastion\` — стрибок через проміжний хост
- Ключі: \`ssh-keygen -t ed25519\`, \`ssh-copy-id user@host\`; на сервері вимкнути вхід паролем
- \`~/.ssh/config\`: \`Host\`, \`HostName\`, \`User\`, \`IdentityFile\`, \`LocalForward\`, \`ProxyJump\`
- \`autossh\` перепідключає тунель, \`ServerAliveInterval 30\` тримає з’єднання`,
  items: [
    { kind: 'quiz', q: 'Треба з ноутбука підключитись DBeaver-ом до PostgreSQL, що слухає лише localhost на сервері. Що робиш?', options: ['ssh -L 5433:localhost:5432 user@server, далі підключення до localhost:5433', 'ssh -R 5432:localhost:5433 user@server', 'Відкрити 5432 у фаєрволі для всіх', 'ssh -D 5432 user@server'], answer: 0 },
    { kind: 'quiz', q: 'Що робить `ssh -R 9000:localhost:3000 user@server`?', options: ['Порт 9000 на сервері веде на твій локальний 3000', 'Твій 9000 веде на 3000 сервера', 'SOCKS-проксі на 9000', 'Копіює файли'], answer: 0 },
    { kind: 'cloze', text: 'Прапорець ssh для SOCKS-проксі: `-___`.', answer: 'D' },
    { kind: 'cloze', text: 'Стрибнути через бастіон: `ssh -___ bastion user@internal`.', answer: 'J' },
    { kind: 'truefalse', s: 'Прапорець `-N` означає «не виконувати віддалену команду, лише тримати тунель».', answer: true },
    { kind: 'cards', front: 'Як записати тунель у ~/.ssh/config, щоб піднімати його командою `ssh dbtun`?', back: '```\nHost dbtun\n  HostName server.example.com\n  User me\n  IdentityFile ~/.ssh/id_ed25519\n  LocalForward 5433 localhost:5432\n  ServerAliveInterval 30\n```\nЗапуск: `ssh -N dbtun`.' },
    { kind: 'open', q: 'Чим `-L` відрізняється від `-R` одним реченням кожен?', answer: '`-L`: порт відкривається **у тебе**, трафік іде на сервер і далі до цілі. `-R`: порт відкривається **на сервері**, трафік іде до тебе. Тобто `-L` тягне віддалене до себе, `-R` виставляє своє назовні.' }
  ] },
{ id: 'vpn', name: 'VPN і WireGuard',
  cheatsheet: `**VPN** — зашифрований тунель рівня мережі: усі (або частина) пакетів ідуть через віддалену точку.

**WireGuard**: UDP (типово 51820), ключі Curve25519, конфіг на кілька рядків.
\`\`\`ini
[Interface]
PrivateKey = <приватний клієнта>
Address = 10.8.0.2/32
DNS = 1.1.1.1

[Peer]
PublicKey = <публічний сервера>
Endpoint = vpn.example.com:51820
AllowedIPs = 10.8.0.0/24        # split tunnel; 0.0.0.0/0 — весь трафік
PersistentKeepalive = 25        # тримати NAT відкритим
\`\`\`
- \`wg genkey | tee priv | wg pubkey > pub\`; підняти: \`wg-quick up wg0\`
- **AllowedIPs** одночасно маршрутизація (що слати в тунель) і фільтр (від кого приймати)
- SSH-тунель — один порт/сервіс; VPN — уся мережа. Для доступу до однієї БД вистачить \`ssh -L\`
- Tailscale / Headscale — WireGuard з автоматичною роздачею ключів і NAT-обходом`,
  items: [
    { kind: 'quiz', q: 'Що означає `AllowedIPs = 0.0.0.0/0` у клієнта?', options: ['Весь IPv4-трафік іде через VPN', 'Дозволено будь-яким клієнтам підключатись', 'Тунель вимкнено', 'Лише локальна мережа'], answer: 0 },
    { kind: 'quiz', q: 'Навіщо `PersistentKeepalive = 25`?', options: ['Підтримувати NAT-запис відкритим, щоб сервер міг достукатись до клієнта', 'Перепідключатись кожні 25 хв', 'Шифрувати сильніше', 'Обмежити швидкість'], answer: 0 },
    { kind: 'truefalse', s: 'WireGuard працює поверх TCP.', answer: false, explain: 'Лише UDP.' },
    { kind: 'cloze', text: 'Порт WireGuard за замовчуванням — ___.', answer: '51820' },
    { kind: 'quiz', q: 'Тобі треба лише зайти в адмінку на внутрішньому порту одного сервера. Що простіше?', options: ['ssh -L', 'Повний VPN', 'Відкрити порт у інтернет', 'Змінити DNS'], answer: 0 },
    { kind: 'cards', front: 'Що таке split tunnel?', back: 'Через VPN іде лише трафік до певних мереж (наприклад, 10.8.0.0/24), решта — напряму. Протилежне — full tunnel (0.0.0.0/0).' }
  ] },
{ id: 'docker', name: 'Docker: образи, шари, контейнери',
  cheatsheet: `**Образ** — незмінний набір шарів файлової системи + метадані. **Контейнер** — запущений процес з образу + власний записуваний шар. Це ізольований процес, а не віртуальна машина (спільне ядро; namespaces + cgroups).

\`\`\`dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt   # шар кешується, поки requirements не змінився
COPY . .
USER 1000
EXPOSE 8000
CMD ["gunicorn", "-b", "0.0.0.0:8000", "app:app"]
\`\`\`
- Кожна інструкція RUN/COPY — шар. Рідко змінне — вище, код — нижче, щоб працював кеш
- \`.dockerignore\` — щоб не тягнути \`.git\`, \`node_modules\`, \`.env\` у контекст
- **Multi-stage**: збираєш у важкому образі, копіюєш результат у легкий (\`COPY --from=build\`)
- \`CMD\` — команда за замовчуванням (перезаписується), \`ENTRYPOINT\` — фіксована програма
- Exec-форма \`["cmd","arg"]\` — процес отримує SIGTERM; shell-форма — ні (PID 1 буде sh)

\`\`\`bash
docker build -t app:1 .     docker run -d -p 8080:8000 --name app app:1
docker ps -a                docker logs -f app      docker exec -it app sh
docker image prune          docker system df
\`\`\``,
  items: [
    { kind: 'quiz', q: 'Чому `COPY requirements.txt` і `pip install` ставлять ДО `COPY . .`?', options: ['Щоб шар з залежностями брався з кешу, коли змінюється лише код', 'Так вимагає Docker', 'Щоб образ був меншим', 'Щоб уникнути конфліктів'], answer: 0 },
    { kind: 'quiz', q: 'Що означає `-p 8080:8000`?', options: ['Порт 8080 хоста → 8000 контейнера', 'Порт 8000 хоста → 8080 контейнера', 'Обидва порти в контейнері', 'Діапазон 8000–8080'], answer: 0 },
    { kind: 'truefalse', s: 'Контейнер має власне ядро ОС, як віртуальна машина.', answer: false, explain: 'Контейнери ділять ядро хоста; ізоляція через namespaces і cgroups.' },
    { kind: 'quiz', q: 'Чим CMD відрізняється від ENTRYPOINT?', options: ['CMD легко перезаписати аргументами docker run, ENTRYPOINT — фіксована програма, CMD стає її аргументами', 'Нічим', 'ENTRYPOINT виконується при збірці', 'CMD виконується при збірці'], answer: 0 },
    { kind: 'cloze', text: 'Збирати у важкому образі, а копіювати в легкий — це ___ build.', answer: 'multi-stage', alt: ['multistage', 'багатоетапний'] },
    { kind: 'cards', front: 'Чому `docker stop` чекає 10 секунд і вбиває контейнер?', back: 'Процес не обробив SIGTERM. Часто через shell-форму CMD (PID 1 — sh, який не передає сигнал) або застосунок без обробника. Рішення: exec-форма `["…"]`, `--init` або tini.' },
    { kind: 'quiz', q: 'Як зайти в оболонку запущеного контейнера `app`?', options: ['docker exec -it app sh', 'docker run -it app sh', 'docker attach app sh', 'docker ssh app'], answer: 0, explain: '`docker run` створив би новий контейнер.' },
    { kind: 'truefalse', s: 'Секрети з `.env` безпечно копіювати в образ, якщо потім видалити їх наступною інструкцією RUN.', answer: false, explain: 'Файл лишається в попередньому шарі образу. Секрети передають при запуску (env, secrets), а `.env` — у `.dockerignore`.' }
  ] },
{ id: 'compose', name: 'Docker Compose, томи, мережі',
  cheatsheet: `\`\`\`yaml
services:
  app:
    build: .
    ports: ["8080:8000"]
    env_file: .env
    depends_on:
      db: { condition: service_healthy }
    restart: unless-stopped
  db:
    image: postgres:16
    environment: { POSTGRES_PASSWORD: secret }
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck: { test: ["CMD", "pg_isready"], interval: 5s }
volumes:
  pgdata:
\`\`\`
- Сервіси в одному compose-проєкті бачать один одного **за іменем сервісу**: \`db:5432\`, не \`localhost\`
- **Named volume** (\`pgdata:\`) керує Docker, переживає \`down\`; **bind mount** (\`./src:/app\`) — папка хоста, для розробки
- \`docker compose up -d\`, \`logs -f app\`, \`exec app sh\`, \`down\` (томи живі), \`down -v\` (стерти томи!)
- \`depends_on\` без healthcheck чекає лише старту контейнера, а не готовності БД
- \`host.docker.internal\` — хост із контейнера (Docker Desktop; у Linux — \`extra_hosts: host-gateway\`)`,
  items: [
    { kind: 'quiz', q: 'Як застосунок у compose звертається до сервісу `db`?', options: ['db:5432', 'localhost:5432', '127.0.0.1:5432', 'host.docker.internal:5432'], answer: 0 },
    { kind: 'quiz', q: 'Що робить `docker compose down -v`?', options: ['Зупиняє й видаляє контейнери та названі томи — дані БД зникнуть', 'Лише зупиняє', 'Показує версію', 'Оновлює образи'], answer: 0 },
    { kind: 'truefalse', s: '`depends_on: [db]` без умов гарантує, що БД уже приймає з’єднання.', answer: false },
    { kind: 'match', title: 'Зістав тип монтування', pairs: [['pgdata:/var/lib/postgresql/data', 'named volume'], ['./src:/app', 'bind mount'], ['tmpfs: /tmp', 'у пам’яті']] },
    { kind: 'cloze', text: 'Звернутись до хоста з контейнера в Docker Desktop: `host.docker.___`.', answer: 'internal' },
    { kind: 'open', q: 'Контейнер з PHP не бачить MySQL, що стоїть на самому хості (не в Docker). Як підключитись у Linux?', answer: 'Додати в compose `extra_hosts: ["host.docker.internal:host-gateway"]` і підключатись до `host.docker.internal`. MySQL на хості має слухати не лише 127.0.0.1 (або інтерфейс docker0), і фаєрвол має пускати з мережі Docker. Альтернатива — `network_mode: host`.' }
  ] },
{ id: 'linux', name: 'Linux-сервер: systemd, cron, логи, права',
  cheatsheet: `\`\`\`bash
systemctl status nginx      systemctl restart app      systemctl enable --now app
journalctl -u app -f        journalctl -u app --since "1 hour ago"
crontab -e                  # хв год день міс день_тижня  команда
* * * * * cd /var/www/app && php artisan schedule:run >> /dev/null 2>&1
\`\`\`
- Cron: \`*/5 * * * *\` — кожні 5 хв, \`0 3 * * 1\` — пн о 03:00; оточення мінімальне, шляхи пиши повні
- Права \`rwx\`: \`chmod 640 file\` (власник rw, група r, решта нічого), \`chown www-data:www-data\`
- \`df -h\` (диск), \`du -sh *\` (що займає), \`free -h\`, \`htop\`, \`lsof -i :8000\`
- \`tail -f\`, \`grep -R "текст" .\`, \`less +F\`
- Процеси у фоні на сервері — через systemd або supervisor, а не \`nohup\``,
  items: [
    { kind: 'quiz', q: 'Що означає cron-рядок `*/5 * * * *`?', options: ['Кожні 5 хвилин', 'О 5-й годині', 'П’ятого числа', 'Кожні 5 годин'], answer: 0 },
    { kind: 'quiz', q: 'Як подивитись логи сервісу `app` у реальному часі?', options: ['journalctl -u app -f', 'systemctl logs app', 'cat /var/log/app', 'cron -l app'], answer: 0 },
    { kind: 'cloze', text: 'Увімкнути автозапуск і одразу запустити сервіс: `systemctl enable ___ app`.', answer: '--now' },
    { kind: 'quiz', q: 'Які права дає `chmod 640`?', options: ['власник rw, група r, інші —', 'усі rw', 'власник rwx, група rx', 'власник r, група rw'], answer: 0 },
    { kind: 'truefalse', s: 'Скрипт у cron отримує те саме оточення (PATH, змінні), що й твоя інтерактивна оболонка.', answer: false, explain: 'Оточення мінімальне. Пиши повні шляхи або задавай PATH у crontab.' },
    { kind: 'cards', front: 'Диск сервера заповнений. З чого почати?', back: '`df -h` — який розділ; `du -sh /* | sort -h` і вглиб — що займає. Типові винуватці: логи, Docker (`docker system df`, `prune`), старі бекапи, `/tmp`.' }
  ] },
{ id: 'git', name: 'Git щодня',
  cheatsheet: `\`\`\`bash
git switch -c feature/x        git add -p          git commit -m "…"
git fetch && git rebase origin/main               git push -u origin feature/x
git stash / git stash pop      git log --oneline --graph
git restore file               git restore --staged file
git commit --amend             git reset --soft HEAD~1   # скасувати коміт, лишити зміни
git revert <sha>               # безпечне скасування вже запушеного
git reflog                     # врятувати «втрачене»
\`\`\`
- **merge** зберігає історію гілок; **rebase** переписує коміти поверх нової бази — лише на своїх гілках
- Запушене в спільну гілку не переписуй; якщо треба — \`push --force-with-lease\`
- \`.gitignore\` не прибирає вже відстежений файл: \`git rm --cached file\`
- Секрет потрапив у коміт — **заміни секрет**, переписування історії не допоможе, якщо вже запушено`,
  items: [
    { kind: 'quiz', q: 'Як скасувати вже запушений коміт у спільній гілці?', options: ['git revert <sha>', 'git reset --hard HEAD~1 && git push -f', 'git commit --amend', 'git rm'], answer: 0 },
    { kind: 'quiz', q: 'Що робить `git reset --soft HEAD~1`?', options: ['Прибирає останній коміт, зміни лишаються в індексі', 'Видаляє зміни назавжди', 'Створює новий коміт', 'Перемикає гілку'], answer: 0 },
    { kind: 'cloze', text: 'Безпечніший примусовий push: `git push --force-with-___`.', answer: 'lease' },
    { kind: 'truefalse', s: 'Додавання файлу в .gitignore прибирає його з репозиторію.', answer: false, explain: 'Відстежуваний файл треба прибрати `git rm --cached`.' },
    { kind: 'cards', front: 'Що робити, якщо випадково закомітив і запушив API-ключ?', back: 'Негайно відкликати/замінити ключ. Потім можна вичистити історію (git filter-repo), але вважати ключ скомпрометованим у будь-якому разі.' },
    { kind: 'quiz', q: 'Яка команда покаже, куди вказував HEAD раніше (врятувати після невдалого reset)?', options: ['git reflog', 'git log', 'git status', 'git show'], answer: 0 }
  ] }
  ]
});
