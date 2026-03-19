# Workspace

## Overview

E-Products digital store with license key generator. Customers can browse and purchase digital products, receive a unique license key per purchase, and activate that key on exactly one mobile device.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + framer-motion

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── web/                # React + Vite frontend (E-Products Store)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
│   └── src/seed.ts         # Product seeder
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Features

- **Store**: Browse digital products (games, software, apps)
- **Purchase**: Submit name + email to buy → get a license key instantly
- **Key Activation**: Enter a license key + device ID to bind to a mobile device (one key = one device)
- **Key Verification**: Check if a key is valid for a given device
- **Admin Panel**: Manage products, view orders, view all license keys with activation status

## Database Schema

- `products` — digital product catalog
- `orders` — purchase records with customer info
- `license_keys` — generated keys with device binding (one key per device)

## Key License Logic

- Each purchase generates a unique key: `XXXXX-XXXXX-XXXXX-XXXXX`
- On activation, the key is bound to a `deviceId` (mobile device identifier)
- If the key is already activated on a different device, activation is rejected
- Verification checks key + deviceId match

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/scripts run seed` — seed sample products
