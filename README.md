# Theta Tau SJSU Website

This repository contains the source for Theta Tau's San José State University chapter website. The app is built with **Next.js**, **TypeScript**, and **Tailwind CSS**, providing a modern and responsive experience.

## Features

* Tailwind CSS v4 for utility-first styling
* Modular React components for navigation, carousels, and content sections
* Static JSON data for active members and career resources
* Optimized assets served from the `public/` directory

## Getting Started

### Prerequisites

* Node.js 18.17 or newer
* npm 10 or newer (or an alternative package manager)

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-org/sjsu-seo-tt-website.git
cd sjsu-seo-tt-website
npm install
```

### Development

Run the development server:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the site.

### Deployment (Vercel)

This project is deployed using [Vercel](https://vercel.com). The project is already setup on Vercel, the only active changes needed for deployment are going to be adding secrets/API keys, otherwise you don't need to worry.

* All commits pushed to `main` are automatically deployed to **Production**.
* Pull requests (PRs) create **Preview Deployments**, which let you test changes before merging.
* Environment variables (API keys, secrets, etc.) are managed directly in the Vercel project settings.

> [!CAUTION]
> If you need to update deployment settings (e.g., environment variables, build configuration, domain setup), please contact the **website maintainers/webmaster**. Do not commit secrets into the repository.

## Authentication (Supabase)

The site includes an auth foundation built on [Supabase](https://supabase.com)
(Supabase Auth + Postgres), laying the groundwork for the member
dashboard/command center. It provides email/password signup ("Apply"), login,
logout, a role hierarchy, and a protected `/applications` placeholder page.

### Roles

Roles progress `applicant → pnm → active → officer` and live in a `profiles`
table (default `applicant`). Actives/officers can self-register by entering a
valid **invite code** at signup, which elevates their role automatically.
Officers can also promote users manually from the Supabase dashboard.

### Environment variables

Copy `.env.example` to `.env.local` and fill in the values from your Supabase
project (Supabase dashboard → Project Settings → API):

```bash
cp .env.example .env.local
```

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

> [!IMPORTANT]
> For deployment, these two variables must be added to the **Vercel** project
> settings by the webmaster. `.env.local` is gitignored — never commit secrets.

### Database setup

Run the SQL migration once against your Supabase project:

1. Open the Supabase dashboard → **SQL Editor**.
2. Paste the contents of [`supabase/migrations/0001_auth_profiles.sql`](supabase/migrations/0001_auth_profiles.sql) and run it.

This creates the `profiles` and `invite_codes` tables, a signup trigger that
auto-creates a profile (and applies invite codes), and Row Level Security
policies.

### Creating invite codes

In the Supabase dashboard, add rows to the `invite_codes` table (or use the
commented example at the bottom of the migration). Each code has a
`role_granted` (e.g. `active` or `officer`), an `active` flag, and an optional
`max_uses` limit. Share codes with brothers so they can self-register at
elevated roles.

### Configuring email confirmation

By default Supabase may require email confirmation before login. Configure this
under Supabase dashboard → **Authentication → Email** to match your chapter's
preference.

### Linting

Check the codebase with ESLint:

```bash
npm run lint
```

or just use prettier, which comes with standard syntax guidelines for typescript within your IDE.

## Folder Structure

```txt
sjsuttwebsite/
├── public/              # Static assets
│   ├── companies/       # Company logos
│   ├── headshots/       # Member photos
│   ├── images/          # Event/gallery images
│   └── *.svg/png        # Icons and misc assets
├── src/
│   ├── app/             # Next.js App Router pages
│   │   ├── FAQ/
│   │   ├── brothers/
│   │   ├── careers/
│   │   ├── rush/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── components/      # Reusable UI
│       ├── BrotherCard.tsx
│       ├── Carousel.tsx
│       ├── CompanyLogoDisplay.tsx
│       ├── Footer.tsx
│       ├── Navbar.tsx
│       ├── OfficerCard.tsx
│       ├── ValueCard.tsx
│       └── activeInfo/  # Static JSON data
├── CHANGELOG.md
├── README.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── (lock/config files)
```

## Contributing

1. Create a feature branch:

    ```bash
    git checkout -b name/your-feature
    ```

2. Install dependencies and make your changes.
3. Run `npm run lint` and ensure the project builds.
4. Commit with clear messages and open a pull request describing your changes.

> [!NOTE]
> Main branch is locked from direct contributions. Use branches.

## License

This project does not currently specify a license. If you plan to use this code, please contact website maintainers.

## Future Work

* Application form + submission storage for applicants
* Voting / review tools for actives and officers on the `/applications` dashboard
* Admin UI for managing roles and invite codes (currently done via the Supabase dashboard)
* Expanded content management tools
