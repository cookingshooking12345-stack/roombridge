# Testing

## What is automated

```bash
npx vitest run
npx tsc --noEmit
npx eslint .
npm run build
```

Last local run on 2026-11-28:

| Command | Result |
|---|---|
| `npx vitest run` | 17 passed, 3 files |
| `npx tsc --noEmit` | Passed. `supabase/functions` is excluded because it is Deno. |
| `npx eslint .` | 0 errors, 0 warnings |
| `npm run build` | Passed. Static `/`, dynamic `/api/rooms/create` and `/api/rooms/join`. |

Tests cover:

- Ad URL allow/deny, dismiss, close button outside the link, short viewport hides the banner.
- Create rejects a short password and a bad room name before insert. Duplicate name maps to the join hint.
- Join rejects a missing token, a bad username, and a wrong password. Success does not return the hash.
- The page, with Supabase and `fetch` mocked, shows a joined room, keeps the draft after dismiss, and stays on the join screen after a 401.

## What these tests do not prove

- A real Supabase project, RLS, Realtime, or Storage.
- Real bcrypt against a database hash. The route tests use a stand-in hash.
- Two browsers in one room.
- A phone keyboard, 320px layout, or a screen reader.
- The cleanup Edge Function. It is Deno and is not in the Vitest run.

Do not treat a green unit run as a working chat room.
