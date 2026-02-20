# Kemet Shared

This repository contains the centralized Prisma schema and database migrations for the Kemet CRM ecosystem.

## Usage
Add this as a dependency to other Kemet services:
```bash
npm install git+ssh://git@github.com:your-org/kemet-shared.git
```

## Maintenance
Always run migrations from this repository to ensure consistency across all services.
```bash
npx prisma migrate dev
```
