# Application Audit and Fix Report

## 1. Outcome

The application now has one common login screen for real users and the development-only admin preview. The old visible admin preview landing page and its separate entry button were removed. The admin workspace remains prototype-inspired, uses isolated synthetic data, and does not alter the real user session, token storage, or GPS tracking flow.

## 2. Issues discovered and root causes

- `src/app/login.tsx` always routed to `/tracking` and displayed a misleading post-login alert, even after the real API login completed.
- The standalone `src/app/admin-preview.tsx` exposed a second visible entry flow and bypassed the requested unified login.
- Admin logout and the admin route guard still referenced `/admin-preview`.
- Live Tracking’s Refresh action only changed a timestamp; it did not reload its mock service data.
- History date validation compared against UTC date text rather than the provisional Asia/Kolkata date.
- History requests had no request ordering guard, allowing a slower earlier response to overwrite newer filters.
- Profile edits had no name/email validation before local save.
- The web color-scheme hook triggered a React Compiler lint error through synchronous effect state.
- Full lint still reports two existing React Compiler errors in the protected normal-user `src/app/tracking.tsx` file. The GPS implementation was intentionally not changed.

## 3. Fixes implemented

### Unified login and authorization

`src/app/login.tsx` now:

- validates email and password before submission;
- prevents repeat submissions while loading;
- checks the isolated demo credentials before calling the real API;
- routes the demo session to `/admin/dashboard`;
- routes all other credentials through the existing `useAuthStore.login()` and then `/tracking`;
- keeps the real token/session untouched for demo login;
- removes the incorrect “connect your backend” alert;
- keeps the password visibility toggle and existing visual layout.

The temporary development credentials are:

```text
Email: admin@trackingapp.test
Password: TrackAdmin@2026
```

They work only when `__DEV__` is true and `EXPO_PUBLIC_ADMIN_PREVIEW=true`. They never call `POST /users/login`, never create a fake token, and never persist a demo session.

`src/app/admin/_layout.tsx`, `src/components/admin/AdminHeader.tsx`, and `src/components/admin/AdminSidebar.tsx` now redirect unauthorized users and logged-out preview users to `/login`. The removed `src/app/admin-preview.tsx` route is no longer part of the visible navigation.

### Admin module fixes

- Live Tracking now reloads users and locations from the isolated mock services when Refresh is pressed, while retaining timer cleanup on unmount.
- History filter validation uses the shared Asia/Kolkata date helper.
- `src/features/admin/hooks/useTracking.ts` now ignores stale asynchronous responses after a newer request or reset.
- Profile editing now validates required name and email fields and displays a local validation message.
- History and Sessions now use the shared Asia/Kolkata date key for filtering instead of raw UTC string slices.
- Native date fields are non-editable touch targets so the platform date picker opens reliably.
- Sessions now refresh loading/page state safely when filters change, and History session links use timezone-consistent ranges.
- Closing History clears the previous applied result so reopening starts cleanly.
- The shared admin shell retains responsive desktop/tablet sidebar behavior and a mobile drawer, with aligned header/sidebar/card styles based on `map/`.
- Web Leaflet and native `react-native-maps` implementations remain isolated behind `src/components/admin/map/`.

## 4. Files created, modified, and removed

### Created or retained as integrated admin implementation

- `src/app/admin/_layout.tsx`
- `src/app/admin/index.tsx`
- `src/app/admin/dashboard.tsx`
- `src/app/admin/users.tsx`
- `src/app/admin/live-tracking.tsx`
- `src/app/admin/history.tsx`
- `src/app/admin/sessions.tsx`
- `src/app/admin/profile.tsx`
- `src/components/admin/**`
- `src/features/admin/**`

### Modified

- `src/app/_layout.tsx` — mounts the isolated in-memory admin preview provider alongside the existing router.
- `src/app/login.tsx` — unified login decision point and development demo entry.
- `src/features/admin/config/admin-preview.ts` — centralized demo credential gate.
- `src/app/admin/_layout.tsx` — protected redirect target.
- `src/components/admin/AdminHeader.tsx` — logout target.
- `src/components/admin/AdminSidebar.tsx` — logout target.
- `src/app/admin/live-tracking.tsx` — working refresh action and load lifecycle.
- `src/features/admin/hooks/useTracking.ts` — stale-request protection.
- `src/components/admin/tracking/AdminTrackingFilters.tsx` — timezone-consistent future-date validation.
- `src/app/admin/profile.tsx` — local form validation.
- `src/hooks/use-color-scheme.web.ts` — hydration implementation compatible with the React Compiler lint rules.
- `ADMIN_INTEGRATION_REPORT.md` — marked as superseded by this audit report.
- `app.json`, `package.json`, `package-lock.json`, `eslint.config.js` — existing admin/map dependencies and lint configuration from the prior integration pass.

### Removed

- `src/app/admin-preview.tsx` — obsolete separate preview landing page.

Protected normal-user business files were not modified: `src/core/api/axios.ts`, `src/core/config/env.ts`, `src/core/storage/secure-storage.ts`, `src/features/auth/api/auth.api.ts`, `src/features/auth/store/auth.store.ts`, `src/features/tracking/api/tracking.api.ts`, `src/app/tracking.tsx`.

## 5. Module-wise verification

| Area | Result |
|---|---|
| Common login routing | Static-verified: demo credentials use memory-only admin context; other credentials use the existing auth store. |
| Admin route protection | Static-verified: admin routes redirect to `/login` unless the dev flag and in-memory preview session are both active. |
| Dashboard | Shared mock dataset drives users, active/tracking counts, sessions, activity, and quick links. |
| Users | Search, status filter, pagination, details modal, and user-to-history navigation are wired. |
| Live Tracking | Search, selection, simulated updates, refresh reload, map controls, OSM attribution, and timer cleanup are wired. |
| History | Collapsed entry, multi-select, chips, quick ranges, date validation, apply/reset/close, route segmentation, markers, summary, and session deep link are wired. |
| Sessions | Search, user/status/date filters, pagination, details modal, and session-to-history navigation are wired. |
| Profile | Local preview editing, validation, cancel, save feedback, and disabled password action are wired. |
| Normal user GPS | Preserved; no device location API is imported by the admin feature. |

## 6. Commands and results

Executed from `D:\tracking`:

```text
npm ci --ignore-scripts                         passed previously
cmd /c npx tsc --noEmit                        passed
cmd /c npx eslint src/app/admin src/components/admin src/features/admin  passed
cmd /c npx eslint src/app/login.tsx src/app/admin src/components/admin src/features/admin  passed
cmd /c npx expo lint                           remaining errors only in protected src/app/tracking.tsx
cmd /c npx expo export --platform web          passed
curl.exe -I http://127.0.0.1:8081/login        HTTP 200 while dev server running
```

The web export completed and generated bundles for login, dashboard, users, live tracking, history, sessions, and profile. Expo reported non-fatal Leaflet CSS warnings about unused local image URLs. `npx expo-doctor` did not complete within the verification window and is not claimed as passed.

The development Expo web server is currently started at `http://localhost:8081` with the preview flag enabled. Use `/login`; there is no separate preview entry page.

## 7. Browser, native, and platform limits

Interactive Chrome QA was attempted but the local computer-use session was stopped before the page could be verified. No interactive browser pass is claimed. Real backend login was not tested because no authorized backend test account was provided. Android and iOS device/development-build testing was not performed.

The native map uses `react-native-maps` with configurable OpenStreetMap tiles and may require an Expo development build because it contains native code. The web map dynamically loads Leaflet only in the web implementation. OSM tile usage must follow the provider’s policy before production use.

## 8. Remaining backend requirements

Production admin activation still requires the backend administrator role/permission contract and confirmed endpoint schemas for dashboard statistics, users, live locations, history, sessions, profile data, pagination, errors, and date/time semantics. The existing admin service functions are the replacement boundary; real adapters should use the shared Axios instance in `src/core/api/axios.ts` and must not silently fall back to mocks in production.

The current normal-user app exposes foreground location watching and upload logic only. Background GPS remains outside this task and was not added.
