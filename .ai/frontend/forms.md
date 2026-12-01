# Forms — Single-Step

Read when: building a single-step form in `packages/<service>/src/components/` or `apps/<app>/` wired to a server action.
Skip when: multi-step wizard forms (use `.ai/frontend/wizard-forms.md`).

## Stack

`react-hook-form` + `zodResolver` + `next-safe-action` adapter via `useActionForm`.
Same Zod schema shared between DB zod file (`packages/database`), domain schema (`packages/<service>/src/schemas/`), and form.
If `packages/ui/src/hooks/use-action-form.ts` or `packages/ui/src/components/form/` does not exist yet, scaffold them in `packages/ui` before first use.

## `useActionForm` Hook (`@repo/ui/hooks/use-action-form`)

```ts
useActionForm<TSchema, TAction>(
  action: TAction,
  schema: TSchema,
  options?: {
    formId?: string              // required for localStorage draft persistence
    defaultValues?: z.infer<TSchema>
    onSuccess?: (data) => void
    onError?: (error) => void
  }
): { form, onSubmit, isExecuting, serverError }
```

- Wraps `useAction` (next-safe-action) + `useForm` (RHF) — or accepts an app-supplied action / submit handler.
- Syncs `serverError.validationErrors` -> `form.setError` automatically.
- Returns `onSubmit` handler for `<form onSubmit={onSubmit}>`.

### Package vs App Boundary for Forms

- **Reusable domain form in `packages/<service>/src/components/`**: accepts `onSubmit` (or `action` prop) and `isExecuting` / `serverError` from the consuming app. NEVER imports an app's `"use server"` file directly.
- **App form wiring in `apps/<app>/src/features/<name>/components/`**: imports the app's Server Action and passes it to `useActionForm` (or passes callbacks into `@repo/<service>/components/*`).

## Draft Persistence (localStorage)

Enabled when `formId` is passed:

- Key: `form-draft-${formId}`.
- Auto-saves on every field change (debounced 500ms).
- Loads draft into `defaultValues` on mount.
- Cleared on `onSuccess`.
- NEVER store sensitive data (passwords, OTPs, payment details) in drafts.
- File inputs excluded from draft (not serializable).

## Validation

- MUST use `zodResolver(schema)` from `@hookform/resolvers/zod`.
- `.strict()` on schemas that parse external input.
- Schema defined in `packages/<service>/src/schemas/<noun>.schema.ts` (or app feature `schemas/` for app-only forms). NEVER inside a component.

## Form Components (`@repo/ui/components/form/*`)

```
packages/ui/src/components/form/
  form-field.tsx      — wraps FormItem, FormLabel, FormControl, FormMessage
  form-submit.tsx     — submit button, auto-reads isExecuting, auto-disables
  form-error.tsx      — displays non-field serverError
```

## Rules

- MUST disable submit while `isExecuting`. Use `<FormSubmit>` to enforce.
- MUST show field-level validation errors from both Zod (client) and server action (server).
- Follow minimalist form UI rules in `.ai/general.md` (no placeholders, no helper paragraphs below inputs, 1–2 word field labels, verb-only submit labels).
- NEVER use raw native HTML controls (`<input>`, `<select>`, `<textarea>`, `<button>`); ALWAYS use `@repo/ui/components/ui/*` components wrapped with `@repo/ui/components/form/*`.
- Form fields are either left blank or populated with sensible default values.
- NEVER put submit logic in a component — all in `useActionForm`.
- NEVER use `<form action={serverAction}>` for complex forms — use `useActionForm`.
- Shared form primitives: `packages/ui/src/components/form/`. Domain forms: `packages/<service>/src/components/`. App-only forms/wrappers: `apps/<app>/src/features/<name>/components/`.

## Best Practices

- Consistent error display: Zod errors inline below fields, server errors in `<FormError>` at top.
- Toast on success from `onSuccess` callback. NEVER inside the server action.
- Pre-fill from server data via `defaultValues`. Merge with draft if both exist (draft wins for fields user edited).

## Pitfalls

- Missing `formId` -> no draft persistence.
- Zod schema in component file -> move to `packages/<service>/src/schemas/` (or feature `schemas/`).
- Importing an app Server Action inside `packages/<service>/src/components/` -> pass action/callback as props from `apps/<app>/`.
- `<button type="submit">` without `disabled={isExecuting}` -> double-submit; use `<FormSubmit>`.
- Server returns non-field error but not displayed -> add `<FormError>` to form.
- `form.reset()` without clearing localStorage draft -> stale draft on next visit.
