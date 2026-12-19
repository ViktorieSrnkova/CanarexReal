# CanarexReal v1.0.0

První stabilní produkční verze webové aplikace CanarexReal,
která nahrazuje původní řešení postavené na platformě Wix.

Aplikace byla vytvořena pro potřeby realitní kanceláře
specializující se na zprostředkování prodeje nemovitostí
ve Španělsku.

Systém se skládá z veřejné webové aplikace, administrační
aplikace a společné serverové části.

**Produkční aplikace:** [https://canarexreal.com](https://canarexreal.com)

## Hlavní funkcionality

### Veřejná aplikace

- Podpora české, slovenské a anglické jazykové verze
- Vyhledávání, filtrování a řazení nemovitostí
- Interaktivní mapa nemovitostí
- Detail inzerátu včetně fotogalerie
- Registrace a přihlášení uživatelů
- Správa oblíbených inzerátů
- Kontaktní formuláře s validací na straně klienta i serveru
- Zobrazení článků a dalšího informačního obsahu
- Responzivní uživatelské rozhraní

### Administrační aplikace

- Vytváření, úprava a odstraňování inzerátů
- Správa viditelnosti inzerátů ve veřejné aplikaci
- Vyhledávání, filtrování a řazení inzerátů
- Správa jazykových verzí inzerátů
- Správa fotografií a jejich alternativních textů
- Vytváření tiskových verzí inzerátů
- Správa zpráv přijatých prostřednictvím webových formulářů
- Správa a publikace článků
- Editace formátovaného obsahu prostřednictvím editoru Tiptap

### Další vlastnosti systému

- Společné REST API pro obě klientské aplikace
- Autentizace uživatelů prostřednictvím JWT
- Správa mediálních souborů s využitím Cloudflare R2
- Automatické odesílání e-mailových zpráv
- Optimalizace výkonu a rychlosti načítání
- Podpora SEO včetně serverově generovaných metadat,
  strukturovaných dat a dynamicky generované sitemapy
- Automatizované zálohování databáze

## Struktura projektu

Projekt je rozdělen do tří samostatných částí, z nichž každá
obsahuje vlastní zdrojové kódy, konfiguraci a seznam závislostí.

```text
CanarexReal/
├── backend/
├── frontend-admin/
└── frontend-public/
```

| Adresář | Popis |
| --- | --- |
| `backend` | Serverová část aplikace, REST API, přístup k databázi, autentizace, správa mediálních souborů a komunikace s externími službami |
| `frontend‑admin` | Administrační aplikace určená pracovníkům realitní kanceláře pro správu obsahu webu |
| `frontend‑public` | Veřejná webová aplikace určená návštěvníkům a potenciálním klientům realitní kanceláře |

## Technické požadavky

### Produkční prostředí

Referenční verze aplikace je provozována na virtuálním
privátním serveru společnosti Hetzner.

| Technologie | Použitá verze |
| --- | --- |
| Operační systém | Ubuntu 26.04.1 LTS |
| Node.js | 24.22.1 |
| npm | 11.19.1 |
| PostgreSQL | 18.7 (Docker) |

Uvedené verze odpovídají konfiguraci produkčního prostředí
v době zpracování diplomové práce. Minimální podporované
verze jednotlivých technologií nebyly samostatně ověřovány.

### Hlavní použité technologie

| Technologie | Verze | Využití |
| --- | --- | --- |
| React | 19 | Uživatelské rozhraní |
| TypeScript | 5.9 / 6.0 | Implementace klientské a serverové části |
| Vite | 8 | Vývoj a sestavení klientských aplikací |
| Express | 5 | Serverové API |
| Prisma ORM | 7 | Přístup k databázi |
| PostgreSQL | 18 | Relační databáze |
| Ant Design | 6 | Komponenty administračního rozhraní |
| Leaflet | 1.9 | Interaktivní mapy |
| Tiptap | 3 | Editace formátovaného obsahu |
| Zod | 4 | Validace vstupních údajů |
| Nodemailer | 10 | Odesílání e-mailových zpráv |
| React Router | 7 | Směrování klientských aplikací |

Úplný seznam závislostí jednotlivých částí systému je uveden
v příslušných souborech `package.json`. Konkrétní verze
závislostí jsou zaznamenány v souborech `package-lock.json`.

### Externí služby

Pro zajištění plné funkčnosti systému jsou využívány
následující externí služby:

- Cloudflare R2 pro ukládání a zpřístupnění mediálních souborů,
- Cloudflare R2 pro ukládání databázových záloh
  v samostatném bucketu,
- e-mailová služba pro odesílání automatických zpráv,
- mapové služby využívající data OpenStreetMap,
- služba Nominatim pro geokódování adres.

## Konfigurace prostředí

Jednotlivé části aplikace využívají vlastní proměnné prostředí.
Jejich hodnoty závisejí na konkrétním prostředí, ve kterém
je aplikace sestavována a provozována.

Konfiguraci lze zajistit prostřednictvím souborů `.env`
v kořenových adresářích jednotlivých částí projektu.

```text
CanarexReal/
├── backend/
│   └── .env
├── frontend-admin/
│   └── .env
└── frontend-public/
    └── .env
```

Z bezpečnostních důvodů nejsou součástí distribuovaných
zdrojových kódů skutečné přístupové údaje, autentizační
klíče ani další citlivé konfigurační hodnoty.

### Serverová část

Soubor `backend/.env` obsahuje konfiguraci serverové části.

| Proměnná | Význam |
| --- | --- |
| `NODE_ENV` | Provozní režim aplikace |
| `PORT` | Port serverové aplikace |
| `ALLOWED_ORIGINS` | Seznam povolených zdrojů pro požadavky CORS |
| `PUBLIC_API_URL` | Veřejná URL adresa API využívaná při generování odkazů na mediální soubory bez klíče objektového úložiště |
| `FRONTEND_INDEX_PATH` | Cesta k souboru `index.html` sestavené veřejné aplikace |
| `DATABASE_URL` | Připojovací řetězec databáze PostgreSQL |
| `JWT_SECRET` | Tajný klíč pro podepisování přístupových tokenů |
| `JWT_REFRESH_SECRET` | Tajný klíč pro podepisování obnovovacích tokenů |
| `EMAIL_USER` | Uživatelské jméno e-mailového účtu |
| `EMAIL_PASS` | Přístupové heslo e-mailového účtu |
| `R2_ACCOUNT_ID` | Identifikátor účtu Cloudflare |
| `R2_ACCESS_KEY_ID` | Identifikátor přístupového klíče Cloudflare R2 |
| `R2_SECRET_ACCESS_KEY` | Tajný přístupový klíč Cloudflare R2 |
| `R2_BUCKET_NAME` | Název úložiště mediálních souborů |
| `R2_PUBLIC_URL` | Veřejná URL adresa mediálních souborů |
| `S3_API_ENDPOINT` | Adresa rozhraní objektového úložiště kompatibilního s Amazon S3 |

Proměnná `PUBLIC_API_URL` má pro generování odkazů na mediální
soubory výchozí hodnotu `https://api.canarexreal.com`.
Při provozu vlastní instance je vhodné tuto hodnotu
explicitně nastavit.

#### Vzor konfigurace

```dotenv
NODE_ENV=production
PORT=
ALLOWED_ORIGINS=
PUBLIC_API_URL=
FRONTEND_INDEX_PATH=

DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE

JWT_SECRET=
JWT_REFRESH_SECRET=

EMAIL_USER=
EMAIL_PASS=

R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=
S3_API_ENDPOINT=
```

### Administrační aplikace

Soubor `frontend-admin/.env` obsahuje konfiguraci
administrační aplikace.

| Proměnná | Význam |
| --- | --- |
| `VITE_API_URL` | URL adresa serverového API |

#### Vzor konfigurace

```dotenv
VITE_API_URL=
```

### Veřejná aplikace

Soubor `frontend-public/.env` obsahuje konfiguraci
veřejné aplikace.

| Proměnná | Význam |
| --- | --- |
| `VITE_API_URL` | URL adresa serverového API |
| `VITE_FRONTEND_URL` | URL adresa veřejné aplikace |

#### Vzor konfigurace

```dotenv
VITE_API_URL=
VITE_FRONTEND_URL=
```

Proměnné prostředí klientských aplikací s předponou `VITE_`
jsou zpracovány při sestavení aplikace a jejich hodnoty
jsou dostupné v klientském kódu. Z tohoto důvodu nesmějí
obsahovat citlivé informace.

## Instalace závislostí a sestavení systému

Každá část systému obsahuje vlastní konfiguraci projektu
a seznam závislostí. Instalace závislostí a sestavení
proto probíhají samostatně v příslušných adresářích.

Pro instalaci závislostí je využíván příkaz `npm ci`,
který vychází z verzí zaznamenaných v souboru
`package-lock.json`.

Před spuštěním je nutné zajistit konfiguraci proměnných
prostředí a dostupnost požadovaných externích služeb.

### Serverová část

Před prvním spuštěním je nutné připravit prázdnou databázi
PostgreSQL a nastavit odpovídající připojovací řetězec
v proměnné prostředí `DATABASE_URL`.

Z kořenového adresáře projektu:

```bash
cd backend
npm ci
npx prisma db push
npx prisma generate
npm run build
```

Příkaz `npx prisma db push` vytvoří v připravené databázi
databázové schéma podle definice v souboru `schema.prisma`
bez použití migračních souborů.

Příkaz `npx prisma generate` vygeneruje databázového klienta
Prisma ORM.

Příkaz `npm run build` provede překlad zdrojových souborů
TypeScriptu do JavaScriptu.

Inicializace databázového schématu nezahrnuje naplnění
databáze produkčními daty ani vytvoření administrátorských
účtů.

#### Spuštění sestavené aplikace

```bash
npm start
```

Spouštěcím souborem sestavené serverové aplikace je
`dist/src/server.js`.

#### Spuštění ve vývojovém režimu

```bash
npm run dev
```

### Administrační aplikace

Z kořenového adresáře projektu:

```bash
cd frontend-admin
npm ci
npm run build
```

Příkaz `npm run build` provede kontrolu a sestavení
projektu v TypeScriptu a následně vytvoří produkční
verzi aplikace prostřednictvím nástroje Vite.

#### Spuštění vývojového serveru

```bash
npm run dev
```

#### Lokální náhled sestavené aplikace

```bash
npm run preview
```

### Veřejná aplikace

Z kořenového adresáře projektu:

```bash
cd frontend-public
npm ci
npm run build
```

Příkaz `npm run build` provede kontrolu a sestavení
projektu v TypeScriptu a následně vytvoří produkční
verzi aplikace prostřednictvím nástroje Vite.

#### Spuštění vývojového serveru

```bash
npm run dev
```

#### Lokální náhled sestavené aplikace

```bash
npm run preview
```

## Produkční nasazení

Produkční instance systému je provozována na virtuálním
privátním serveru společnosti Hetzner.

Databáze PostgreSQL je provozována v samostatném Docker
kontejneru. Serverová aplikace využívá běhové prostředí
Node.js.

Mediální soubory jsou ukládány do objektového úložiště
Cloudflare R2. Pro databázové zálohy je využíván
samostatný bucket stejné služby.

Pro nasazení vlastní instance systému je nutné zajistit:

1. Instalaci požadovaných technologií.
2. Vytvoření databáze PostgreSQL s odpovídajícím schématem.
3. Konfiguraci objektového úložiště mediálních souborů.
4. Konfiguraci služby pro odesílání e-mailových zpráv.
5. Nastavení proměnných prostředí jednotlivých částí systému.
6. Instalaci závislostí a sestavení všech tří částí aplikace.
7. Spuštění serverové aplikace.
8. Zpřístupnění klientských aplikací a serverového API
   prostřednictvím webového serveru.
9. Konfiguraci domén, HTTPS a odpovídajících síťových
   přístupových pravidel.

Konkrétní konfigurace infrastruktury závisí na zvoleném
způsobu nasazení.

## Bezpečnost a produkční data

Součástí distribuovaných zdrojových kódů nejsou:

- produkční databáze ani její zálohy,
- osobní údaje uživatelů,
- přístupové údaje administrátorů,
- autentizační a kryptografické klíče,
- přístupové údaje k externím službám,
- soubory obsahující citlivou konfiguraci produkčního prostředí.

Pro provoz vlastní instance aplikace je nutné vytvořit
vlastní databázi, autentizační klíče a přístupové údaje
k požadovaným službám.

## Dostupnost aplikace

Veřejná aplikace je dostupná na adrese
[https://canarexreal.com](https://canarexreal.com).

Přístup do administrační aplikace je omezen na oprávněné
uživatele realitní kanceláře.

## Souvislost s diplomovou prací

Projekt byl vytvořen v rámci diplomové práce
**Vícejazyčný realitní web: návrh, implementace a optimalizace**
na Fakultě informačních technologií Českého vysokého
učení technického v Praze.

| Údaj | Hodnota |
| --- | --- |
| Autorka | Bc. Viktorie Srnková |
| Fakulta | Fakulta informačních technologií ČVUT v Praze |
| Studijní program | Informatika |
| Specializace | Webové inženýrství |
| Referenční verze | `v1.0.0` |
| Commit | `cc65c24c70de6279150313982700714cc3cbe23e` |

Verze `v1.0.0` představuje referenční verzi systému využitou
pro testování a vyhodnocení implementovaného řešení
v rámci diplomové práce.

Vzhledem k pokračujícímu vývoji systému se aktuální
produkční verze může od odevzdané verze lišit.
