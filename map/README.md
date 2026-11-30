# Tracking App — Admin Panel Prototype

Standalone React + Vite + TypeScript frontend prototype for an admin tracking panel using Leaflet and OpenStreetMap.

## Run locally

```bash
npm install
npm run dev
```

Production verification:

```bash
npm run build
npm run preview
```

## Demo flow

1. Open `/login` (protected pages redirect here when signed out).
2. Sign in with:
   - Email: `admin@example.com`
   - Password: `Admin@123`
3. The protected dashboard opens with summary cards, recent activity, and quick navigation.
4. Use the persistent sidebar to open Dashboard, Users, Live Tracking, History, Sessions, or Profile.
5. Open **History**, click **View Tracking History**, choose users/date range, and click **Apply filters** to load synthetic Goa, India routes.
6. From Sessions, **View on map** deep-links into History and automatically opens that session's route.

Mock authentication is development-only and is not production security. Logout clears the local demo session and returns to the login page. Dashboard and tracking routes are protected by `ProtectedRoute`.

## Modules

- **Dashboard**: compact statistics, recent tracking activity, recent sessions, and quick links.
- **Users**: searchable and status-filtered mock user table with pagination, details drawer, and history navigation.
- **Live Tracking**: simulated current locations with searchable roster, online/offline states, refresh, fit, and marker popups.
- **History**: primary route-history module, initially collapsed until requested, with multi-user/date filters and OSM route visualization.
- **Sessions**: searchable, user/status/date-filtered session table with pagination, detail drawer, and session-to-map navigation.
- **Profile**: local mock profile editing and clearly disabled backend-dependent password action.

## Architecture

- `src/services/authService.ts` contains `login`, `logout`, session lookup, and demo credentials.
- `src/services/authService.ts` contains login, logout, and session persistence.
- `src/services/userService.ts` contains `getUsers` and `getUserById`.
- `src/services/trackingService.ts` contains historical and simulated-live location reads.
- `src/services/sessionService.ts` contains session filtering and lookup.
- `src/services/dashboardService.ts` and `src/services/profileService.ts` contain dashboard/profile data access.
- `src/mocks` contains synthetic admin, user, live location, historical GPS, and session data.
- `src/pages` contains login, dashboard, users, live tracking, history, sessions, and profile screens.
- `src/components/auth` and `src/components/layout` contain route protection, persistent sidebar, and header navigation.
- `src/components/tracking` contains the map, filters, routes, legend, markers, controls, and summary.

The tracking UI only updates results after **Apply filters**. It supports multi-user selection, date validation, quick date ranges, empty/loading/error states, invalid GPS coordinates, route visibility toggles, continuous-session segmentation, marker popups with session IDs, fit/reset/fullscreen controls, and Haversine-based estimated distance.

## Future API integration

The prototype defaults to mock mode. Set:

```bash
VITE_APP_MODE=api
VITE_API_BASE_URL=https://your-api.example.com
```

When the backend is ready, replace the implementations in `src/services/authService.ts`, `src/services/userService.ts`, `src/services/trackingService.ts`, `src/services/sessionService.ts`, `src/services/dashboardService.ts`, and `src/services/profileService.ts`. Keep response mapping inside those services so pages and map components continue using the existing TypeScript interfaces.

The API mode currently fails clearly with a configuration message rather than inventing endpoints. Real integration must enforce authenticated admin access and authorization on the backend before returning user location history.

`VITE_OSM_TILE_URL` can override the default OpenStreetMap tile URL. Review the OpenStreetMap tile usage policy before production deployment and use an approved provider or self-hosted tiles if needed.
