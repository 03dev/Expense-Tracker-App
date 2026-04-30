# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # Start Expo dev server
npm run android    # Run on Android emulator/device
npm run ios        # Run on iOS simulator
npm run web        # Run in browser
npm run lint       # Run ESLint (expo lint)
```

No test suite is configured yet.

## Architecture

This is a cross-platform React Native/Expo app for tracking personal income and expenses.

### Auth & Session (`hooks/AuthContext.tsx`)
JWT-based auth with tokens stored in `expo-secure-store`. `AuthContext` exposes `isAuthenticated`, `user`, `login`, `logout`, `updateUser`. The root layout (`app/_layout.tsx`) reads this context to route users to `(auth)` or `(tabs)`.

### API Layer (`services/api.ts`)
Axios instance with two interceptors:
- **Request**: attaches `Authorization: Bearer <token>` from SecureStore
- **Response**: handles 401s by attempting a token refresh, then retries the original request

Base URL is hardcoded to `http://192.168.29.139:3000` (local network). Refresh tokens travel via cookies (`withCredentials: true`).

### State Management (`store/`)
Zustand stores for auth (`useAuthStore`) and transactions (`useTransactionStore`). The transaction store caches dashboard summaries and paginated transaction lists to prevent redundant API calls — check the store before fetching.

### Services (`services/`)
One file per domain: `TransactionService`, `BudgetService`, `CategoryService`, `DashboardService`. Each wraps API calls, normalizes response data (amounts to `number`), and handles pagination.

### Hooks (`hooks/`)
Custom hooks (`useTransactions`, `useDashboard`, `useBudget`, `useCategories`) compose the services and Zustand stores. UI components should call these hooks rather than services directly.

### Routing (`app/`)
File-based routing via Expo Router:
- `(auth)/` — login and register
- `(tabs)/` — bottom tab bar: Dashboard, Budget, Stats, Transactions, Settings
- `settings/` — profile, password, category management
- `transaction/[id].tsx` — transaction detail

### Types (`types/index.ts`)
Central TypeScript interfaces: `Transaction`, `Budget`, `Category`, `DashboardData`, `User`, `AnalyticsSummary`, pagination wrappers. Always import from here rather than re-declaring inline.

### Path Alias
`@/*` maps to the project root — use it for all internal imports.
