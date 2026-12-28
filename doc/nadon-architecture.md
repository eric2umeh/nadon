# Nadon Importation — System Architecture

| Item | Detail |
| --- | --- |
| Project | nadon-importation |
| Brand | Nadon |
| Document version | 1.0 |
| Date | 28 December 2026 |
| Code baseline | `develop` branch, commit `49357bf` |
| Repository | https://github.com/eric2umeh/nadon |
| Status | Working application, currently run locally. Production hosting is planned on Vercel. |

## Contents

1. Overview
2. Business context and rules
3. Users and roles
4. Technology stack
5. High-level architecture
6. Project structure
7. Public website
8. Admin back office
9. API and server actions
10. Data model
11. Key workflows
12. Authentication and access control
13. Internationalization
14. Integrations
15. Media and assets
16. User interface and design system
17. Configuration and local development
18. Deployment
19. Known limitations and recommended next steps

## 1. Overview

Nadon Importation is a bilingual B2B wholesale web application for Nadon, a business that imports used goods from Japan and sells them from Alaba International Market in Lagos, Nigeria.

Buyers browse the catalog, see which containers are on the way, send a request for the lots they want, and then call the office. The website does not take payments. Office staff use a private back office to manage goods, containers, stock, buyer requests, chats, and website media.

The system is a single Next.js application. The public website, the admin back office, and the API all run in one codebase and share one relational database.

## 2. Business context and rules

Nadon brings roughly 10 to 20 containers of used goods from Japan every 3 to 4 months. The main buyers are traders at Alaba International Market. Buyers also come from Cotonou and other countries.

The application is built around these rules:

- **Wholesale lots only.** Goods are sold by the lot. A displayed price covers the whole lot.
- **Call the office first.** Buyers must speak with the office before sending any money.
- **No online payment.** There is no payment gateway or checkout. Staff record the agreed deposit, total, and amount paid by hand.
- **Deposit per request.** The deposit is agreed for the items in that buyer's request.
- **Request instead of cart.** Buyers send a goods request and receive a tracking code.
- **English and French.** The public website is available in both languages, and chat messages can be translated.
- **Price on request.** When a lot price is 0, the website shows "Call for price". All seeded products currently use this.

## 3. Users and roles

| User | Access | What they do |
| --- | --- | --- |
| Buyer (visitor) | Public website, no account | Browse goods and containers, send requests, track an order, ask for unlisted products, chat with the office |
| Staff (`STAFF`) | Admin back office | Manage goods, containers, stock, requests, chats, and add media |
| Admin (`ADMIN`) | Full admin back office | Everything staff can do, plus delete goods and media, edit office details, and add staff accounts |

## 4. Technology stack

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Application framework | Next.js (App Router) | 16.5.1 | Routing, server rendering, API routes, server actions |
| Build tooling | Turbopack | Bundled with Next.js | Development server and builds |
| UI library | React | 19.3.1 | Components and client interactivity |
| Language | TypeScript | 5.9.3 | Typed application code in strict mode |
| Runtime | Node.js | 22.17.0 (local) | Runs the application |
| Package manager | npm | 11.21.0 (local) | Dependencies, locked in `package-lock.json` |
| Styling | Tailwind CSS | 4.3.3 | Utility styling through `@tailwindcss/turbopack` |
| Icons | lucide-react | 1.91.0 | Interface icons |
| Typeface | DM Sans | Google Fonts via `next/font` | Site typography |
| Database | SQLite | Local file `prisma/dev.db` | Stores all application data |
| ORM | Prisma | 6.19.3 | Schema, queries, and client generation |
| Sessions | jose | 6.3.1 | Signs and verifies JWT session tokens |
| Password hashing | bcryptjs | 3.0.3 | Hashes and checks staff passwords |
| Validation | Zod | 4.6.7 | Validates goods requests |
| Email | Nodemailer | 10.6.6 | Sends office alerts over SMTP |
| Translation service | MyMemory API | External | On-demand chat translation |
| Linting | ESLint with eslint-config-next | 10.17.0 | Code quality checks |
| Script runner | tsx | 4.23.16 | Runs the database seed script |
| Source control | Git and GitHub | — | Versioning, with `main` and `develop` branches |

## 5. High-level architecture

The application is a modular monolith. One Next.js server handles pages, form submissions, and JSON endpoints. Pages are mostly React Server Components that read the database directly through Prisma. Interactive parts, such as the request form and the chat widget, are client components that call API routes.

```mermaid
flowchart TB
    Buyer[Buyer browser] --> MW[Middleware: locale routing]
    Staff[Staff or admin browser] --> MW
    MW --> Public[Public website /en and /fr]
    MW --> Admin[Admin back office /admin]
    MW --> API[API routes /api]
    Buyer --> API
    Staff --> API
    Admin --> Actions[Server actions]
    Public --> Lib[Shared libraries]
    Admin --> Lib
    API --> Lib
    Actions --> Lib
    Lib --> Prisma[Prisma ORM]
    Prisma --> DB[(SQLite database)]
    Lib --> SMTP[SMTP email]
    API --> MM[MyMemory translation]
    Buyer --> Media[Static media in /public]
```

### 5.1 Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Routing | `src/middleware.ts` | Sends visitors to an English or French URL |
| Presentation | `src/app/[locale]`, `src/app/admin`, `src/components` | Public pages, admin pages, and shared UI |
| Application | `src/app/api`, `src/app/admin/actions.ts` | Handles submissions and admin changes |
| Services | `src/lib` | Authentication, email, translations, formatting, settings |
| Data access | `src/lib/prisma.ts`, `prisma/schema.prisma` | Database access and schema |
| Static assets | `public/` | Logos, product photos, and videos |

### 5.2 Rendering model

- Public and admin pages that read the database are rendered on each request (`force-dynamic`), so changes made in admin appear on the next page load.
- The root layout loads the DM Sans font and sets the page language.
- The locale layout adds the header, footer, and floating chat to every public page.
- The admin layout adds the navigation sidebar for signed-in users.
- Client components are used only where interaction is needed: header menu, chat widget, request form, wish form, admin login, and staff chat reply.

## 6. Project structure

```text
nadon-importation/
├── doc/                      Architecture documentation
├── messages/
│   ├── en.json               English interface text
│   └── fr.json               French interface text
├── prisma/
│   ├── schema.prisma         Database schema
│   ├── catalog.ts            Initial categories and 53 products
│   └── seed.ts               Initial users, settings, catalog, container, media
├── public/
│   ├── logo*.svg             Brand logos
│   ├── media/products/       Product photos
│   ├── media/videos/         Loading and offloading videos and posters
│   ├── media/approval/       Photo-approval review images
│   └── uploads/              Reserved upload folder (unused)
├── src/
│   ├── middleware.ts         Locale routing
│   ├── app/
│   │   ├── [locale]/         Public website
│   │   ├── admin/            Back office
│   │   ├── api/              JSON endpoints
│   │   ├── preview/          Internal photo-approval board
│   │   ├── layout.tsx        Root layout
│   │   ├── globals.css       Theme and global styles
│   │   ├── robots.ts         Search engine rules
│   │   └── sitemap.ts        Generated sitemap
│   ├── components/           Shared UI components
│   └── lib/                  Shared services and helpers
├── tools/cutout_products.py  Offline photo background-removal script
├── next.config.ts            Next.js configuration
├── package.json              Dependencies and scripts
└── .env.example              Environment variable template
```

### 6.1 Shared libraries

| File | Responsibility |
| --- | --- |
| `src/lib/prisma.ts` | Shared Prisma client |
| `src/lib/auth.ts` | Login, session creation, session lookup, logout, admin check |
| `src/lib/email.ts` | SMTP alerts to the office |
| `src/lib/i18n.ts` | Language dictionaries and translation helpers |
| `src/lib/format.ts` | Prices, dates, tracking codes, phone and WhatsApp links, YouTube IDs, status lists |
| `src/lib/settings.ts` | Loads office settings and creates a default record if none exists |

### 6.2 Shared components

| Component | Responsibility |
| --- | --- |
| `SiteHeader` and `SiteFooter` | Navigation, search, language switch, mobile menu, footer |
| `ProductCard` | Product tile used on the home and goods pages |
| `CallOffice` | Call and WhatsApp actions, in full or compact form |
| `ChatWidget` | Floating buyer chat |
| `MediaEmbed` | YouTube embeds and HTML video playback |
| `Logo` | Nadon logo mark and wordmark |

## 7. Public website

Every public route starts with `/en` or `/fr`. A request to `/` is redirected to `/en`.

| Route | Page | Description |
| --- | --- | --- |
| `/{locale}` | Home | Hero with featured goods, categories, product grids, upcoming containers, how to buy, loading and offloading media, call-to-action |
| `/{locale}/goods` | All goods | Catalog with category filter (`?cat=`) and search (`?q=`) across English and French names and summaries |
| `/{locale}/goods/{slug}` | Product | Main photo, gallery, optional video, lot price, usual quantity, request and call actions, containers carrying the product |
| `/{locale}/containers` | Containers | Published containers with status and expected arrival |
| `/{locale}/containers/{code}` | Container | Route, arrival date, progress timeline, and the goods inside |
| `/{locale}/request` | Request goods | Multi-item request form. `?product={slug}` preselects a product |
| `/{locale}/track` | Track order | Lookup by tracking code (`?code=`) |
| `/{locale}/wish` | Ask for a product | Request a product that is not listed |
| `/{locale}/contact` | Contact | Phone, WhatsApp, email, address, and opening hours |
| `/{locale}/about` | About | Business description from office settings |

### 7.1 Home page sections

1. Hero with business figures and two featured products
2. Category shortcuts
3. "Best lots for you" grid of the first 10 products
4. "Regular buyers take these" grid
5. Upcoming containers
6. Four-step "How to buy" guide
7. "Loading and offloading" videos and photos
8. Buyer-list call-to-action that links to the request form
9. Call-the-office panel

### 7.2 Catalog

The initial catalog contains 53 products in 8 categories.

| Category | Products | Examples |
| --- | --- | --- |
| Bicycles | 4 | Bicycle, Folding bicycle, Mamacharlie, Electric bicycles |
| Vehicles | 5 | Hiace bus, Suzuki Every, Motorcycle, Scooter, Hoverboard |
| Games | 14 | PlayStation consoles and pads, Xbox, DS |
| Music and audio | 8 | Micro compo, Keyboard piano, Guitar, Trombone |
| Computers | 3 | Laptop, DVD laptop, Printer |
| Machines and tools | 8 | Knitting machine, Sewing machine, Welding machine, Water pump |
| Power and solar | 5 | Generator, Solar, Adapter, Wire |
| Home goods | 6 | Cooker, Gas, Folding chair, Luggage |

### 7.3 Search engines

- Each language has its own page title and description.
- `/sitemap.xml` lists the main pages, active products, and published containers in both languages.
- `/robots.txt` asks search engines to skip `/admin`, `/api`, and `/preview`.

## 8. Admin back office

The back office is at `/admin` and is in English.

| Route | Section | Capabilities | Who |
| --- | --- | --- | --- |
| `/admin/login` | Sign in | Email and password login | Everyone |
| `/admin` | Home board | Counts for goods, containers, open requests, open chats, and warehouse stock, plus recent requests | Staff, Admin |
| `/admin/products` | Goods | List, add, and edit products; delete is Admin only | Staff, Admin |
| `/admin/containers` | Containers | Add and edit containers, and add or remove their goods | Staff, Admin |
| `/admin/stock` | Stock | Set warehouse quantity, location, and notes per product | Staff, Admin |
| `/admin/enquiries` | Requests | Review requests, call or WhatsApp the buyer, update status and payment amounts | Staff, Admin |
| `/admin/chat` | Chat | Read, translate, reply to, and close conversations | Staff, Admin |
| `/admin/media` | Photos & videos | Add home-page media by URL; delete is Admin only | Staff, Admin |
| `/admin/wishes` | Asked products | Read-only list of unlisted products buyers asked for | Staff, Admin |
| `/admin/settings` | Office details | Company name, phone, WhatsApp, emails, address, hours, about text | Admin |
| `/admin/staff` | Staff | List accounts and add new staff or admin accounts | Admin |

## 9. API and server actions

### 9.1 API routes

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Public | Checks credentials and sets the session cookie |
| POST | `/api/auth/logout` | Public | Clears the session cookie. The admin screen uses the `logoutAction` server action instead |
| POST | `/api/enquiries` | Public | Validates and saves a goods request, returns a tracking code |
| POST | `/api/wishes` | Public | Saves a request for an unlisted product |
| POST | `/api/chat/start` | Public | Starts a chat and returns its ID |
| GET | `/api/chat/{id}` | Anyone with the chat ID | Returns the conversation and messages |
| POST | `/api/chat/{id}` | Visitor with the chat ID; staff replies need a session | Adds a message |
| POST | `/api/translate` | Public | Translates a chat message |

### 9.2 Admin server actions

Admin forms submit to server actions in `src/app/admin/actions.ts`. Each action checks the user's session before changing data.

| Action | Who | Effect |
| --- | --- | --- |
| `saveProduct` | Staff, Admin | Creates or updates a product. New products get an empty stock record |
| `deleteProduct` | Admin | Deletes a product |
| `saveContainer` | Staff, Admin | Creates or updates a container |
| `saveContainerItem` | Staff, Admin | Adds or updates a product inside a container |
| `deleteContainerItem` | Staff, Admin | Removes a product from a container |
| `updateStock` | Staff, Admin | Updates warehouse stock |
| `updateEnquiry` | Staff, Admin | Updates request status, amounts, office note, and last call time |
| `saveMedia` | Staff, Admin | Adds a photo or video entry |
| `deleteMedia` | Admin | Deletes a media entry |
| `closeChat` | Staff, Admin | Marks a conversation closed |
| `saveSettings` | Admin | Updates office details |
| `saveStaff` | Admin | Creates or updates a staff account |
| `logoutAction` | Signed-in user | Ends the session |

## 10. Data model

The schema is defined in `prisma/schema.prisma` and has 13 tables. Most records use CUID identifiers. Status and role values are stored as strings and controlled by the application.

```mermaid
erDiagram
    Category ||--o{ Product : contains
    Product ||--o| StockItem : has
    Container ||--o{ ContainerItem : carries
    Product ||--o{ ContainerItem : "appears in"
    Enquiry ||--o{ EnquiryItem : includes
    Product ||--o{ EnquiryItem : "requested in"
    ChatConversation ||--o{ ChatMessage : has
    User ||--o{ ChatMessage : replies
    Setting
    Media
    ProductWish
```

| Table | Purpose | Main fields |
| --- | --- | --- |
| `User` | Staff and admin accounts | name, email, passwordHash, role, active |
| `Setting` | Single office-details record (`id = main`) | companyName, officePhone, officeWhatsapp, officeEmail, alertEmail, officeAddress, hours, aboutEn, aboutFr |
| `Category` | Product groups | slug, nameEn, nameFr, sortOrder |
| `Product` | Wholesale goods | slug, bilingual name, summary and description, imageUrl, gallery, videoUrl, lotPrice, currency, typicalQty, featured, regularBuyers, active |
| `StockItem` | Warehouse stock, one per product | quantity, location, notes |
| `Container` | Shipments | code, bilingual title and notes, status, origin, destination, load, ship and arrival dates, coverImage, published |
| `ContainerItem` | Goods inside a container | quantity, lotPrice, reservedQty |
| `Enquiry` | Buyer requests | trackingCode, buyer contact, country, city, pickup, language, status, depositAmount, totalAmount, paidAmount, staffNote, lastCallAt |
| `EnquiryItem` | Products in a request | productId, quantity |
| `Media` | Home-page photos and videos | kind, url, captionEn, captionFr, page, sortOrder |
| `ChatConversation` | Chat threads | visitorName, phone, email, locale, status, lastAt |
| `ChatMessage` | Chat messages | sender, staffId, body, language |
| `ProductWish` | Requests for unlisted products | name, phone, country, product, notes |

### 10.1 Data conventions

- Bilingual content is stored in paired `En` and `Fr` columns.
- Money is stored as whole numbers. The default currency is NGN.
- A product's extra photos are stored as a JSON array in the `gallery` text column.
- Deleting a container, request, or chat also deletes its child records. Deleting a product deletes its stock record.
- A product can appear only once in each container.
- Schema changes are applied with `prisma db push`. There are no migration files.

### 10.2 Container lifecycle

| Status | Meaning |
| --- | --- |
| `PLANNING` | Getting ready in Japan |
| `LOADING_JAPAN` | Loading the container |
| `AT_SEA` | On the ship |
| `ARRIVED` | Arrived in Nigeria |
| `UNLOADING` | Offloading |
| `IN_WAREHOUSE` | In the warehouse |
| `CLOSED` | Finished |

### 10.3 Request lifecycle

| Status | Meaning |
| --- | --- |
| `NEW` | Request received, buyer should call the office |
| `CALLED` | Office has spoken with the buyer |
| `DEPOSIT_SET` | Deposit agreed for the requested items |
| `DEPOSIT_PAID` | Deposit received |
| `BALANCE_PAID` | Fully paid |
| `READY` | Goods are ready |
| `COLLECTED` | Collected |
| `CANCELLED` | Cancelled |

## 11. Key workflows

### 11.1 Requesting goods

```mermaid
sequenceDiagram
    participant B as Buyer
    participant W as Website
    participant D as Database
    participant O as Office
    B->>W: Choose goods and quantities
    W->>D: Save request with tracking code
    W->>O: Email alert
    W-->>B: Show tracking code
    B->>O: Call or WhatsApp the office
    O->>D: Record deposit, total, paid amount, status
    B->>W: Track with code
    W-->>B: Show progress and balance
```

1. The buyer opens the request form and selects one or more products. Each quantity starts at the product's usual quantity.
2. The buyer enters name, phone, country, optional email and city, a pickup option (Alaba, Cotonou or the border, or other), and a message.
3. `/api/enquiries` validates the data with Zod and creates a unique code such as `ND-8F3K2A`.
4. The request is saved and an email alert is sent to the office.
5. The buyer sees the tracking code and is asked to call the office.
6. Staff open the request in admin, contact the buyer, and record the deposit, agreed total, amount paid, status, and an internal note.
7. The buyer checks progress on the tracking page. The balance is the agreed total minus the amount paid.

### 11.2 Chat

1. The visitor opens the floating chat and enters a name, an optional phone number, and a first message.
2. A conversation is created and the office receives an email alert.
3. The browser keeps the conversation ID in local storage under `nadon_chat_id`, so the chat continues on later visits.
4. While the chat is open, the visitor's browser checks for new messages every 4 seconds. The staff reply screen checks every 3 seconds.
5. Each visitor message sends another email alert to the office.
6. Either side can translate a message between English and French.
7. Staff can close a conversation. A new message reopens it.

### 11.3 Managing a container

1. Staff create a container with its code, titles, route, dates, and cover image.
2. Staff add products with quantities and lot prices.
3. Staff move the container through its lifecycle as it travels.
4. Published containers appear on the public website.
5. After offloading, staff update warehouse stock manually.

### 11.4 Asking for an unlisted product

A buyer submits a product they would like Nadon to bring. The entry is saved, the office is emailed, and staff can read it under Asked products when planning the next containers.

## 12. Authentication and access control

- Only staff and admins have accounts. Buyers do not sign in.
- Passwords are hashed with bcrypt at a cost factor of 10.
- A successful login creates an HS256 JWT signed with `AUTH_SECRET`.
- The token is stored in the `nadon_session` cookie, which is HTTP-only, `SameSite=Lax`, secure in production, and valid for 7 days.
- Each admin page checks for a valid session and redirects to `/admin/login` when there is none.
- Admin-only pages and actions also check for the `ADMIN` role.
- Inactive accounts cannot log in.

## 13. Internationalization

Internationalization is a small custom implementation.

- Supported locales are `en` (default) and `fr`.
- `src/middleware.ts` adds a locale prefix to public URLs that do not have one. It reads a `locale` cookie if present, otherwise it uses English.
- `/api`, `/admin`, `/preview`, and static files are excluded from locale routing.
- Interface text lives in `messages/en.json` and `messages/fr.json` and is read with `t(messages, "section.key")`.
- Database content is chosen with `localize(locale, english, french)`.
- The header language switch keeps the visitor on the same page in the other language.
- Dates use British English or French formatting. Prices use Nigerian number formatting.

## 14. Integrations

| Integration | How it works | Notes |
| --- | --- | --- |
| Email (SMTP) | Nodemailer sends alerts to `alertEmail`, or `officeEmail` if that is empty | Triggered by new requests, wishes, new chats, and visitor chat messages. If `SMTP_HOST` is empty, alerts are only written to the server log |
| MyMemory | `/api/translate` forwards text to the MyMemory translation API | No API key is configured. On failure the original text is returned |
| WhatsApp | `wa.me` links with an optional prefilled message | Opens WhatsApp. No WhatsApp API is used |
| Phone | `tel:` links | Opens the device dialer |
| YouTube | Embedded through `youtube-nocookie.com` | Used when a media URL is a YouTube link |
| Unsplash | Remote image URLs | Placeholder photos for products without a real photo |

## 15. Media and assets

| Location | Contents | Size |
| --- | --- | --- |
| `public/media/products/` | 28 product photos | About 5 MB |
| `public/media/videos/` | 2 loading and offloading videos with poster images | About 31 MB |
| `public/media/approval/` | 24 review images for the photo-approval board | About 6 MB |
| `public/logo*.svg`, `src/app/icon.svg` | Brand logo and favicon | Small |

- 24 of the 53 products use Nadon's own photos. The other 29 use Unsplash placeholder images.
- Images are rendered with standard `<img>` tags.
- `MediaEmbed` plays YouTube links in an iframe and other links in an HTML video player. Videos stored in `/media/videos/` use a portrait 9:16 frame and a matching `.jpg` poster.
- Admin media entries are added as URLs. There is no file upload feature.
- `/preview` is an internal board for reviewing candidate photos.
- `tools/cutout_products.py` is an offline Python script that removes photo backgrounds with an ONNX model. It is not part of the running application.

## 16. User interface and design system

The interface follows a B2B marketplace style: a blue top bar, a prominent search box, category shortcuts, and dense product grids. Layouts are responsive for mobile and desktop.

| Token | Value | Use |
| --- | --- | --- |
| `--navy` | `#2b6cff` | Primary brand blue |
| `--gold` | `#ffc43d` | Calls to action and highlights |
| `--gold-2` | `#ffe08a` | Soft highlight |
| `--accent` | `#6d5ef6` | Accent |
| `--paper` | `#f4f6fb` | Page background |
| `--cream`, `--navy-2` | `#ffffff` | Cards and surfaces |
| `--ink` | `#111827` | Main text |
| `--muted` | `#6b7280` | Secondary text |
| `--line` | `#e6eaf2` | Borders |
| `--ok` | `#16a34a` | Success |

## 17. Configuration and local development

### 17.1 Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Database connection. Locally `file:./dev.db` |
| `AUTH_SECRET` | Secret used to sign session tokens |
| `SMTP_HOST` | Mail server host |
| `SMTP_PORT` | Mail server port, default 587 |
| `SMTP_USER` | Mail server username |
| `SMTP_PASS` | Mail server password |
| `SMTP_FROM` | Sender address for alerts |
| `NEXT_PUBLIC_APP_URL` | Public site address used by the sitemap, robots file, and logout endpoint |

### 17.2 Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Generate the Prisma client and build the application |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Apply the Prisma schema to the database |
| `npm run db:seed` | Load the initial data |
| `npm run db:setup` | Generate the client, apply the schema, and seed |

### 17.3 Local setup

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

The seed script creates one admin and one staff account, office details, the catalog and stock, one sample container with 11 products, and the home-page media. Running it again resets catalog details and that container's contents, so it should only be used for initial setup.

## 18. Deployment

### 18.1 Current state

The application currently runs on a local development machine with a local SQLite database. The source code is hosted on GitHub. The repository has no CI pipeline and no automated tests.

### 18.2 Planned production setup

The planned hosting is Vercel with a managed PostgreSQL database, preferably Neon.

```mermaid
flowchart LR
    GH[GitHub repository] --> V[Vercel: Next.js app]
    U[Visitors and staff] --> V
    V --> PG[(Managed PostgreSQL)]
    V --> S[SMTP provider]
    V --> T[MyMemory]
```

Before production:

1. Change the Prisma provider from SQLite to PostgreSQL and connect a managed database.
2. Make product search case-insensitive, because PostgreSQL `contains` queries are case-sensitive by default.
3. Replace the fixed seed passwords with strong passwords supplied through environment variables.
4. Set a strong `AUTH_SECRET` and remove the built-in fallback.
5. Configure SMTP and set the office alert email to a monitored inbox.
6. Set `NEXT_PUBLIC_APP_URL` to the live domain.
7. Restrict or remove `/preview`.

## 19. Known limitations and recommended next steps

### 19.1 Security and reliability

- The seed script contains fixed default passwords for the initial accounts.
- The staff screen can add accounts but has no controls to edit, deactivate, or reset an existing account.
- Sessions are not rechecked against the database, so a deactivated user keeps access until the token expires.
- Anyone who knows a chat ID can read and post in that conversation.
- Public endpoints have no rate limiting or spam protection.
- An SMTP failure can make a submission fail after it has already been saved.
- The wish form shows success even if saving fails.
- `/preview` is publicly reachable.

### 19.2 Functionality

- `reservedQty` is displayed but never updated, so container booking percentages stay at 0%.
- Stock, containers, and requests are updated independently.
- Media can only be added by URL, and product galleries cannot be edited in admin.
- Categories cannot be managed in admin.
- Deleting a product that is used in a container or request fails because of database relations.
- The "Join our buyer list" panel links to the request form. There is no subscription feature.
- Tracking codes are generated with `Math.random`.

### 19.3 Content and localization

- The call-the-office panel and a few other labels remain in English on French pages.
- The visitor chat translation button always translates into the opposite of the page language, even when the message is already in the other language.
- Zero amounts on the tracking page display as "Call for price".
- A cancelled request shows every progress step as completed.
- Many products still use placeholder photos, and some products share the same photo.

### 19.4 Engineering

- No automated tests or CI checks.
- No versioned database migrations.
- `src/middleware.ts` uses a convention that Next.js 16 has renamed to `proxy`.
- The README is still the default Next.js template.
