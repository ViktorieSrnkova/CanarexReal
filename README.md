# CanarexReal v1.0.3

CanarexReal je vícejazyčný web pro realitní kancelář, která zprostředkovává
prodej nemovitostí ve Španělsku. Nahrazuje původní web na platformě Wix.
Veřejná aplikace a administrace využívají společné REST API.

[Veřejný web](https://canarexreal.com) · [Referenční verze pro funkční testování](https://github.com/ViktorieSrnkova/CanarexReal/tree/v1.0.0)

## Změny ve verzi v1.0.3 oproti verzi v1.0.2

### Veřejná aplikace

- Nová cookie lišta umožňuje v češtině, slovenštině a angličtině samostatně povolit analytické a marketingové cookies. Nastavení lze kdykoli změnit v zápatí. Volby se předávají do Google Consent Mode v2.
- U autentizační cookie veřejné aplikace se změnil atribut `SameSite` z `None` na `Strict`.
- Pokud se upravené filtry liší od použitých, nad tlačítky se zobrazí výzva k potvrzení změn. Kliknutím na tlačítko Filtry se stránka posune nahoru.
- Detail inzerátu lze otevřít kliknutím na celou kartu. Odkaz na lokalitu a tlačítko pro správu oblíbených inzerátů si zachovaly vlastní funkce.
- Textová část karet má větší minimální výšku, aby karty s krátkými nadpisy nebyly nižší než ostatní.
- Pozadí ikony srdce je méně průhledné, aby byla ikona lépe viditelná na fotografiích.
- Ohraničení interaktivní mapy ji vizuálně odděluje od okolního obsahu.
- Tlačítko pro doplnění údajů z účtu se přesunulo nad pole Jméno. Zůstává dostupné i po vyplnění jména, příjmení nebo e-mailové adresy.

### Administrační aplikace

- Po odmítnutí nepodporovaného typu souboru nebo překročení limitu 50 souborů lze v galerii zopakovat výběr bez ztráty rozpracovaného inzerátu.
- Při chybě ve vyplnění překladu inzerátu se automaticky otevře příslušná jazyková záložka. Chybová hlášení nyní rozlišují vytvoření a úpravu inzerátu.
- Indikátory jazykových verzí článků nyní správně zobrazují dostupnost překladů.
- Jazykové záložky článku už nejsou označeny jako povinné. Při vytváření článku se zobrazí upozornění, pokud není titulek vyplněn ani v jednom jazyce.
- Potvrzovací okno při mazání inzerátu správně označuje odstraňovanou položku jako inzerát.
- Tlačítka v okně pro úpravu galerie mají české popisky „Zrušit“ a „Uložit“.

### Konfigurace a závislosti

- Příjemce upozornění na nové dotazy lze nastavit v proměnné prostředí `ADMIN_EMAILS`.
- Kontaktní adresu pro požadavky na službu Nominatim lze nastavit v proměnné `NOMINATIM_EMAIL`.
- V obou klientských aplikacích byly aktualizovány závislosti na základě výsledků kontroly `npm audit`.

## Změny ve verzi v1.0.2 oproti verzi v1.0.1

- Při řazení od nejnovějších inzerátů používá veřejná aplikace datum vytvoření (`datum_vytvoreni`) místo pořadí v nabídce (`poradi`).

## Změny ve verzi v1.0.1 oproti verzi v1.0.0

- Po rozbalení popisu nemovitosti se zobrazí celý text i u mimořádně dlouhých inzerátů.
- Potvrzení pro odesílatele i upozornění pro administrátory obsahují odkazy na e-mailovou adresu (`mailto:`) a telefonní číslo (`tel:`).
- Na veřejném webu přibyla jedna zákaznická recenze.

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
- Recenze v jazyce webu s možností zobrazit původní znění
- Správa souhlasu s analytickými a marketingovými cookies
- Responzivní uživatelské rozhraní

### Administrační aplikace

- Vytváření, úprava a odstraňování inzerátů
- Správa viditelnosti inzerátů ve veřejné aplikaci
- Vyhledávání, filtrování a řazení inzerátů
- Správa jazykových verzí inzerátů
- Správa fotografií a jejich alternativních textů
- Vytváření tiskových verzí inzerátů
- Prohlížení přijatých dotazů a jejich označování jako revidovaných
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

Každá část má vlastní soubory `package.json` a `package-lock.json`.

```text
CanarexReal/
├── backend/          # REST API, databáze, autentizace a externí služby
├── frontend-admin/   # Administrace pro pracovníky realitní kanceláře
└── frontend-public/  # Veřejný web pro návštěvníky
```

## Technické požadavky

### Produkční prostředí

Backend, obě klientské aplikace a databáze jsou provozovány na jednom
virtuálním privátním serveru společnosti Hetzner.

| Technologie     | Použitá verze      |
| --------------- | ------------------ |
| Operační systém | Ubuntu 26.04.1 LTS |
| Node.js         | 24.22.1            |
| npm             | 11.19.1            |
| PostgreSQL      | 18.7 (Docker)      |

Uvedené verze odpovídají konfiguraci produkčního prostředí
v době zpracování diplomové práce. Minimální podporované
verze jednotlivých technologií nebyly samostatně ověřovány.

### Hlavní použité technologie

| Technologie                             | Verze     | Využití                                  |
| --------------------------------------- | --------- | ---------------------------------------- |
| React                                   | 19        | Uživatelské rozhraní                     |
| TypeScript                              | 5.9 / 6.0 | Implementace klientské a serverové části |
| Vite                                    | 8         | Vývoj a sestavení klientských aplikací   |
| Express                                 | 5         | Serverové API                            |
| Prisma ORM                              | 7         | Přístup k databázi                       |
| PostgreSQL                              | 18        | Relační databáze                         |
| Ant Design                              | 6         | Komponenty administračního rozhraní      |
| CookieConsent (`vanilla-cookieconsent`) | 3         | Správa souhlasů ve veřejné aplikaci      |
| Leaflet                                 | 1.9       | Interaktivní mapy                        |
| Tiptap                                  | 3         | Editace formátovaného obsahu             |
| Zod                                     | 4         | Validace vstupních údajů                 |
| Nodemailer                              | 10        | Odesílání e-mailových zpráv              |
| React Router                            | 7         | Směrování klientských aplikací           |

Úplný seznam závislostí jednotlivých částí systému je uveden
v příslušných souborech `package.json`. Konkrétní verze
závislostí jsou zaznamenány v souborech `package-lock.json`.

### Externí služby

- Cloudflare R2 pro média a samostatný bucket pro zálohy databáze
- SMTP server pro odesílání e-mailů
- Mapové služby využívající data OpenStreetMap a služba Nominatim pro práci s adresami
- Google Tag Manager pro správu měřicích značek veřejného webu

## Konfigurace prostředí

Jednotlivé části aplikace využívají vlastní proměnné prostředí.
Jejich hodnoty závisejí na konkrétním prostředí, ve kterém
je aplikace sestavována a provozována.

Konfiguraci lze zajistit prostřednictvím souborů `.env`
v kořenových adresářích jednotlivých částí projektu.

Při produkčním nasazení lze konfiguraci klientských aplikací
uložit do souborů `.env.production` v jejich kořenových
adresářích. Proměnné prostředí musí být dostupné již před
spuštěním příkazu `npm run build`, protože jejich hodnoty
jsou součástí výsledného sestavení aplikace. Po změně hodnot je nutné
příslušnou aplikaci znovu sestavit a nasadit.

Pro obě klientské aplikace nastavte `VITE_API_URL` na základní adresu API
bez koncového lomítka a bez cesty `/api`, například `https://api.example.com`.
Cestu `/api` nebo `/api/admin` doplní klientská aplikace. Pokud proměnná
chybí, mohou požadavky směřovat na chybnou cestu obsahující `undefined/api`.

```text
CanarexReal/
├── backend/
│   └── .env
├── frontend-admin/
│   ├── .env
│   └── .env.production
└── frontend-public/
    ├── .env
    └── .env.production
```

Z bezpečnostních důvodů nejsou součástí distribuovaných
zdrojových kódů skutečné přístupové údaje, autentizační
klíče ani další citlivé konfigurační hodnoty.

### Serverová část

Soubor `backend/.env` obsahuje konfiguraci serverové části.

| Proměnná               | Význam                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`             | Provozní režim aplikace                                                                                   |
| `PORT`                 | Port serverové aplikace                                                                                   |
| `ALLOWED_ORIGINS`      | Seznam povolených zdrojů pro požadavky CORS                                                               |
| `PUBLIC_API_URL`       | Veřejná URL adresa API využívaná při generování odkazů na mediální soubory bez klíče objektového úložiště |
| `FRONTEND_URL`         | Základní adresa veřejné aplikace pro odkazy v registračním e-mailu a při obnově hesla                     |
| `VITE_ADMIN_URL`       | Základní adresa administrace pro odkaz na přijaté formuláře v e-mailu                                     |
| `FRONTEND_INDEX_PATH`  | Cesta k souboru `index.html` sestavené veřejné aplikace                                                   |
| `DATABASE_URL`         | Připojovací řetězec databáze PostgreSQL                                                                   |
| `JWT_SECRET`           | Tajný klíč pro podepisování přístupových tokenů                                                           |
| `JWT_REFRESH_SECRET`   | Tajný klíč pro podepisování obnovovacích tokenů                                                           |
| `EMAIL_USER`           | Uživatelské jméno e-mailového účtu                                                                        |
| `EMAIL_PASS`           | Přístupové heslo e-mailového účtu                                                                         |
| `R2_ACCOUNT_ID`        | Identifikátor účtu Cloudflare                                                                             |
| `R2_ACCESS_KEY_ID`     | Identifikátor přístupového klíče Cloudflare R2                                                            |
| `R2_SECRET_ACCESS_KEY` | Tajný přístupový klíč Cloudflare R2                                                                       |
| `R2_BUCKET_NAME`       | Název úložiště mediálních souborů                                                                         |
| `R2_PUBLIC_URL`        | Veřejná URL adresa mediálních souborů                                                                     |
| `S3_API_ENDPOINT`      | Adresa rozhraní objektového úložiště kompatibilního s Amazon S3                                           |
| `ADMIN_EMAILS`         | E-mailové adresy příjemců upozornění na nové dotazy oddělené čárkami                                      |
| `NOMINATIM_EMAIL`      | Kontaktní e-mailová adresa používaná při identifikaci aplikace vůči službě Nominatim                      |

Pro vlastní instanci nastavte `PUBLIC_API_URL` na adresu vlastního API.
Pokud hodnota chybí nebo je prázdná, používá se pro média bez klíče
v R2 výchozí adresa `https://api.canarexreal.com`.

Adresy `FRONTEND_URL` a `VITE_ADMIN_URL` zadejte bez koncového lomítka.
Proměnnou `VITE_ADMIN_URL` používá backend při sestavování e-mailových zpráv.

> **Před prvním odesláním e-mailu z vlastní instance** nastavte
> v souboru `backend/.env` proměnnou `ADMIN_EMAILS` a zkontrolujte
> adresu odesílatele a nastavení SMTP serveru v souboru
> `backend/src/services/email.ts`. Pro vývoj použijte vlastní
> testovací schránky.

#### Vzor konfigurace

```dotenv
NODE_ENV=production
PORT=
ALLOWED_ORIGINS=
PUBLIC_API_URL=
FRONTEND_URL=
VITE_ADMIN_URL=
FRONTEND_INDEX_PATH=

DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE

JWT_SECRET=
JWT_REFRESH_SECRET=

EMAIL_USER=
EMAIL_PASS=
ADMIN_EMAILS=
NOMINATIM_EMAIL=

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

| Proměnná       | Význam                     |
| -------------- | -------------------------- |
| `VITE_API_URL` | URL adresa serverového API |

#### Vzor konfigurace

```dotenv
VITE_API_URL=https://api.example.com
```

### Veřejná aplikace

Soubor `frontend-public/.env` obsahuje konfiguraci
veřejné aplikace.

| Proměnná            | Význam                      |
| ------------------- | --------------------------- |
| `VITE_API_URL`      | URL adresa serverového API  |
| `VITE_FRONTEND_URL` | URL adresa veřejné aplikace |

#### Vzor konfigurace

```dotenv
VITE_API_URL=https://api.example.com
VITE_FRONTEND_URL=https://www.example.com
```

Proměnné prostředí klientských aplikací s předponou `VITE_`
jsou zpracovány při sestavení aplikace a jejich hodnoty
jsou dostupné v klientském kódu. Z tohoto důvodu nesmějí
obsahovat citlivé informace.

#### Nastavení cookies a měření návštěvnosti

Výchozí stav souhlasů se nastavuje v souboru `frontend-public/index.html`
před načtením Google Tag Manageru. Před spuštěním vlastní instance
nahraďte identifikátor kontejneru GTM vlastním nebo načítání kontejneru
vypněte, aby se testovací návštěvy nezapočítávaly do měření kanceláře.
Při změně používaných služeb zkontrolujte také kategorie, překlady
a pravidla pro odstranění cookies v konfiguraci CookieConsent.

## Instalace a sestavení

Každý z následujících bloků příkazů začíná v kořenovém adresáři
projektu. Před sestavením připravte soubory `.env` podle předchozí
sekce. Příkaz `npm ci` nainstaluje závislosti podle příslušného
souboru `package-lock.json`.

### Backend a databáze

Pro první instalaci vytvořte prázdnou databázi PostgreSQL a ověřte,
že `DATABASE_URL` odkazuje na tuto databázi. Příkaz `prisma db push`
mění schéma cílové databáze. Pro místní vývoj použijte samostatnou
vývojovou databázi.

```bash
cd backend
npm ci
npx prisma db push
npx prisma generate
npm run build
```

Projekt nepoužívá migrační soubory. Příkaz `npx prisma db push`
vytvoří schéma podle souboru `schema.prisma`. Příkaz `npx prisma generate`
vygeneruje klienta Prisma ORM. Samotné vytvoření schématu nenaplní
databázi obsahem ani nevytvoří účet administrátora. Pro plnou funkčnost
je třeba doplnit také výchozí záznamy, například uživatelské role.

### Veřejná aplikace

```bash
cd frontend-public
npm ci
npm run build
```

Ověřte, že `FRONTEND_INDEX_PATH` v konfiguraci backendu ukazuje na soubor
`index.html` nasazené veřejné aplikace. Pokud obsah adresáře `dist/` kopírujete
do samostatného adresáře webového serveru, použijte cestu k nasazené kopii.

### Administrační aplikace

```bash
cd frontend-admin
npm ci
npm run build
```

### Spuštění

Příkazy spouštějte z adresářů uvedených v tabulce. Pro souběžné
spuštění všech tří částí ve vývojovém režimu použijte samostatné terminály.

| Část projektu     | Vývojový režim | Po sestavení      |
| ----------------- | -------------- | ----------------- |
| `backend`         | `npm run dev`  | `npm start`       |
| `frontend-public` | `npm run dev`  | `npm run preview` |
| `frontend-admin`  | `npm run dev`  | `npm run preview` |

Příkaz `npm start` spouští soubor `backend/dist/src/server.js`.
Příkaz `npm run preview` slouží k místnímu náhledu sestavených
klientských aplikací. Při souběžném spuštění zkontrolujte adresy
a porty obou aplikací vypsané v terminálech a zahrňte je do
`ALLOWED_ORIGINS` na backendu.

Uvedené příkazy vycházejí ze skriptů projektu. Úplné spuštění
v čistém lokálním prostředí s novou databází nebylo pro verzi
`v1.0.3` ověřeno.

## Produkční nasazení

V produkci běží backend v prostředí Node.js a PostgreSQL v samostatném
kontejneru Docker. Databázový port je na serveru dostupný na adrese
`127.0.0.1:5432`. Ke vzdálené správě databáze se používá SSH tunel.

Při nasazení vlastní instance po sestavení všech tří částí zajistěte
provoz backendu, zpřístupnění obou klientských aplikací a API přes HTTPS,
nastavení domén a pravidel CORS a pravidelné zálohování databáze.
Konfigurace webového serveru a zálohování závisí na použité infrastruktuře.

V produkčním prostředí CanarexReal se obsah adresářů `dist/` po sestavení
kopíruje do samostatných adresářů obsluhovaných serverem Nginx. Při nasazení
ověřte v síťovém panelu prohlížeče, že se nabídka nemovitostí i přehled
v administraci načítají ze správné adresy API.

## Přístup a data

Přístup do administrace mají pouze oprávnění pracovníci realitní
kanceláře. Účty administrátorů vytváří správce systému. Registrace
na veřejném webu vytváří běžný uživatelský účet.

Zdrojové kódy neobsahují produkční databázi, její zálohy ani přístupové
údaje k produkčním službám. Pro vlastní instanci použijte vlastní databázi,
podpisové klíče JWT, e-mailový účet a přístupové údaje k úložišti R2.
Soubory `.env` s citlivými údaji neukládejte do repozitáře.

## Souvislost s diplomovou prací

Projekt byl vytvořen v rámci diplomové práce
**Vícejazyčný realitní web: návrh, implementace a optimalizace**
na Fakultě informačních technologií Českého vysokého
učení technického v Praze.

| Údaj                                   | Hodnota                                                                                                     |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Autorka                                | Bc. Viktorie Srnková                                                                                        |
| Fakulta                                | Fakulta informačních technologií ČVUT v Praze                                                               |
| Studijní program                       | Informatika                                                                                                 |
| Specializace                           | Webové inženýrství                                                                                          |
| Verze popsaná v tomto README           | `v1.0.3`                                                                                                    |
| Referenční verze pro funkční testování | [`v1.0.0`](https://github.com/ViktorieSrnkova/CanarexReal/tree/v1.0.0)                                      |
| Poslední commit referenční verze       | [`22c685f`](https://github.com/ViktorieSrnkova/CanarexReal/commit/22c685f48dab3f50a59f5d1193d186be20701e23) |

Uvedený hash odpovídá referenční verzi po odstranění citlivých údajů
z historie repozitáře.

Výsledky funkčního testování uvedené v diplomové práci se vztahují
k verzi `v1.0.0`. Změny uvedené v úvodu tohoto souboru vznikly až po
dokončení těchto testů. Veřejný web se průběžně aktualizuje a může
se od obou verzí lišit.
