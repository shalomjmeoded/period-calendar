# QA Report — Period Calendar

**Date:** 2026-06-02  
**Scope:** Full E2E QA pass (code review, static analysis, logic audit, bug fixes). No new features or redesign.  
**Stack:** Expo ~54, Expo Router, SQLite (local), Zustand, date-fns.

---

## Commands run

| Command | Result |
|---------|--------|
| `npm install` | Pass |
| `npm run typecheck` (`tsc --noEmit`) | Pass |
| `npm run lint` (`expo lint`) | Pass (0 errors, 6 warnings — see below) |
| `npx expo start` | Not left running in CI; start manually for interactive device QA |

---

## Tests performed (by area)

### 1. App launch
- [x] Bootstrap flow: migrations → onboarded check → settings/prediction refresh when returning user
- [x] `Platform.OS === "web"` SSR guard (does not skip native migrations when `window` is undefined)
- [x] Bootstrap failure shows error + **Try again** (retry clears promise and re-runs)
- [x] Index routes to `/(tabs)/today` or `/(onboarding)/welcome`
- [ ] **Real device:** fresh install, white flash, splash timing
- [ ] **Real device:** cold start after force-quit

### 2. Navigation
- [x] Tab bar: Today, Calendar, Insights, Journal
- [x] Hidden tabs `history` / `settings` redirect to Journal and `/settings`
- [x] Settings gear → `/settings` stack
- [x] Log stack: day editor, period editor
- [x] Onboarding stack (5 steps + done without progress bar)
- [x] Reminders, Privacy, Help, Pro screens registered in root stack
- [ ] **Real device:** deep links / invalid routes (e.g. `/log/day/not-a-date` — now shows invalid UI + back)

### 3. Onboarding
- [x] Steps 1–5: welcome → privacy → life stage → cycle setup → reminders → done
- [x] Legacy routes redirect (symptoms-setup, cycle-length, etc.)
- [x] Validation on done via `validateOnboardingPayload`
- [x] Privacy copy on privacy-promise and done (disclaimer)
- [ ] **Real device:** back/next through full flow, skip last period, restart mid-flow

### 4. Database / local storage
- [x] Migrations 001–005, `schema_migrations` single-apply
- [x] Seed in 002 (idempotent inserts assumed in SQL)
- [x] Settings/life stage/color theme persist paths reviewed
- [x] Soft-delete periods (`deleted_at`)
- [x] Web: in-memory SQLite (`client.web.ts`) — data not persistent across refresh
- [ ] **Real device:** migration upgrade from older builds

### 5. Cycle logic
- [x] Period CRUD with `PeriodOverlapError` + DB trigger fallback
- [x] Single-day periods (start === end) allowed by date math
- [x] Prediction recalc on period save/delete and onboarding complete
- [x] Irregularity → range predictions (`detectIrregularity`)
- [x] Life stage policy: fertility markers teen/perimenopause gated
- [ ] **Real device:** irregular cycle dataset, cross-field validation on very long period span

### 6. Calendar
- [x] Month prev/next, legend toggle
- [x] `DayActionSheet` only when `sheetDate` set; invalid ISO guarded (`isValid`)
- [x] Fertility/ovulation markers when life stage allows
- [x] Mini week preview respects `firstDayOfWeek` (Mon vs Sun labels)
- [ ] **Real device:** timezone boundary (log at 11pm, travel TZ)

### 7. Logging
- [x] Flow, mood, symptoms (toggle chips), notes in “More”
- [x] Empty log removes row (`isLogEmpty` + delete)
- [x] `refresh()` updates current-month log dots on Today (fix: was stale until refocus)
- [x] Invalid day route handling
- [ ] **Real device:** keyboard overlap on small screens with sticky footer

### 8. Insights / history
- [x] Empty / &lt;3 cycles empty state
- [x] Stat cards + bar chart after 3+ cycles; chart filters non-finite values
- [x] Loading gate prevents flash of “0” / “—” before data loads
- [x] Journal timeline + patterns; invalid dates skipped in grouping

### 9. Settings
- [x] Grouped settings at `/settings` (appearance, life stage, notifications, reminders link, privacy, help, pro)
- [x] Silent refresh on focus (no loading flicker on life stage)
- [ ] **Real device:** every toggle persists after kill app

### 10. Reminders / permissions
- [x] Web: notification APIs no-op safely
- [x] Native module lazy-loaded
- [ ] **Real device:** grant/deny permission, reschedule on toggle

### 11. Pro gates
- [x] Pro screen: no “remove ads”; states free app has no ads
- [x] Pro preview toggle in settings + Pro screen
- [x] Premium themes gated in appearance (code path reviewed)
- [ ] **Real device:** no paywall loop

### 12. Privacy constraints
- [x] No auth/login screens
- [x] No ad/analytics SDKs in `package.json` dependencies
- [x] `fetch` in app code only for loading bundled SQL assets (`migrate.ts`), not remote health APIs
- [x] Privacy screen documents local-only, no ad/analytics upload
- [x] Health data in SQLite on device (native); web in-memory only

### 13. UI/UX polish (code review)
- [x] Premium design system components used on main tabs
- [x] Duplicate legacy settings tab → redirect
- [x] Duplicate history tab → journal redirect
- [ ] **Real device:** SE / Pro Max / large text / dark mode pass on all screens

### 14. Accessibility
- [x] Buttons/chips use `accessibilityRole` in shared components
- [x] Tab icons named (`TabBarIcon`)
- [x] Inline errors use alert role where implemented
- [ ] **Real device:** VoiceOver pass, 44pt targets on all custom rows

### 15. Device testing
- [ ] iPhone SE, Pro Max, small Android — **requires real devices/simulators**
- [ ] Offline mode on device
- [ ] Large dynamic type

### 16. Code quality
- [x] TypeScript clean
- [x] ESLint 0 errors
- [x] Unused imports cleaned in touched files
- [ ] Remaining lint warnings: `migrate.ts` require() for SQL assets; `MiniCalendarPreview` exhaustive-deps (benign)

---

## Bugs found

| ID | Severity | Area | Description |
|----|----------|------|-------------|
| B1 | **Critical** | Bootstrap | `typeof window === "undefined"` skipped SQLite migrations on **native** (no `window`), breaking returning users |
| B2 | High | Today | Log dots on mini week calendar stale after save until screen refocus |
| B3 | High | Launch | DB bootstrap failure left user stuck with no recovery |
| B4 | Medium | Calendar | `DayActionSheet` could throw on empty/invalid `dateIso` (fixed earlier in session) |
| B5 | Medium | Insights | Stat grid flashed placeholder values before async load |
| B6 | Medium | Journal | `parseISO` on bad `item.date` could throw or show Invalid Date |
| B7 | Medium | Log day | Invalid `[date]` param caused infinite “Loading…” |
| B8 | Low | Mini calendar | Weekday headers always Sun-start regardless of `firstDayOfWeek` |
| B9 | Low | Charts | Non-finite cycle lengths could produce NaN bar heights |
| B10 | Low | Navigation | Hidden `settings` / `history` tabs still mounted duplicate UIs |
| B11 | Low | Lint | Tab icon anonymous component missing `displayName` (lint error) |

---

## Bugs fixed

| ID | Fix |
|----|-----|
| B1 | Bootstrap runs on native; web SSR-only skip via `Platform.OS === "web"` |
| B2 | `logging-store.refresh()` reloads current-month `monthLogDates` |
| B3 | `retryBootstrap()` + **Try again** on index screen |
| B4 | `DayActionSheet` guards `isValid(date)`; sheet only when `sheetDate` set |
| B5 | Insights `loaded` flag gates grid/chart/empty state |
| B6 | Journal skips invalid dates in `groupByMonth` |
| B7 | Log day shows invalid message + back button |
| B8 | `MiniCalendarPreview` uses Mon/Sun label arrays |
| B9 | `CycleBarChart` filters finite positive values |
| B10 | Tab `settings` → `/settings`, `history` → journal redirects |
| B11 | Named `TabBarIcon` with `displayName` |

---

## Files changed (this QA pass)

- `src/stores/app-store.ts`
- `app/index.tsx`
- `src/stores/logging-store.ts`
- `app/(tabs)/_layout.tsx`
- `app/(tabs)/settings.tsx`
- `app/(tabs)/history.tsx`
- `app/(tabs)/insights.tsx`
- `app/(tabs)/journal.tsx`
- `app/(tabs)/today.tsx`
- `app/log/day/[date].tsx`
- `app/pro/index.tsx`
- `src/components/CycleBarChart.tsx`
- `src/components/MiniCalendarPreview.tsx`
- `src/components/JournalPatterns.tsx`
- `src/db/repositories/cycle-repository.ts`
- `package.json` (added `typecheck` script)
- `QA.md` (this file)

---

## Screens / routes reviewed

| Route | Screen |
|-------|--------|
| `/` | Launch / bootstrap |
| `/(tabs)/today` | Today |
| `/(tabs)/calendar` | Calendar |
| `/(tabs)/insights` | Insights |
| `/(tabs)/journal` | Journal |
| `/settings` | Settings hub |
| `/settings/appearance` | Themes |
| `/settings/life-stage` | Life stage |
| `/log/day/[date]` | Daily log |
| `/log/period-editor` | Period editor |
| `/reminders` | Reminders |
| `/privacy` | Privacy |
| `/help` | Help |
| `/pro` | Pro preview |
| `/(onboarding)/*` | Full onboarding chain |

---

## Remaining known issues

1. **Web SQLite** — in-memory only; refresh loses data. Document for testers; not a production target without persistent web DB.
2. **Real-device QA** — notifications, safe areas, keyboard, Dynamic Type, and timezone edges not fully verified in automation.
3. **Lint warnings** — SQL migrations use `require()` (required by Metro asset bundling).
4. **Onboarding done** — no step indicator (intentional final screen); reminders is step 5/5.
5. **Legacy components** — `TodayHero`, `QuickLogBar`, `ThemeSelector` may still exist but are unused; safe to remove in a cleanup PR.
6. **Pain/energy scales** — removed from daily log UI; DB columns may still exist from earlier schema.

---

## Real-device testing needed

- [ ] Fresh install + complete onboarding + kill + relaunch
- [ ] Deny notification permission → no crash; copy in reminders
- [ ] Period overlap attempt → inline error
- [ ] Calendar day sheet all actions
- [ ] iPhone SE layout (tab bar, sticky footers)
- [ ] Dark mode + largest accessibility text size
- [ ] Airplane mode throughout session

---

## Phase 2 risks

- **Encrypted backup / cloud sync** — must remain opt-in; avoid accidental network exposure.
- **Payment SDK** — Pro preview today is mock; real IAP needs restore flows and no double-gating.
- **Widgets / PDF export** — listed as coming soon; half-built UI would hurt trust.
- **HealthKit** — optional integration must not replace local-first default.
- **Migration 006+** — test upgrades from App Store builds with real user DBs.

---

## QA verdict

| Criterion | Status |
|-----------|--------|
| TypeScript | **Pass** |
| ESLint (errors) | **Pass** |
| Privacy guardrails (code) | **Pass** |
| Critical logic bugs (code-fixed) | **Pass** |
| Full interactive E2E on devices | **Pending** (manual) |

**Overall:** Pass for **code-complete QA** with **manual device sign-off required** before release. Do not treat as ship-ready until real-device checklist above is executed.
