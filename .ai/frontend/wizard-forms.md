# Wizard Forms — Multi-Step

Read when: building a multi-step form, onboarding wizard, or any form that spans multiple screens.
Skip when: single-step forms (use `.ai/frontend/forms.md`).

If `packages/ui/src/hooks/use-wizard-form.ts` or `<WizardSteps>` does not exist yet, scaffold them in `packages/ui` before first use using the hook contract below.

## `useWizardForm` Hook (`@repo/ui/hooks/use-wizard-form`)

```ts
useWizardForm<TSteps extends WizardStep[]>(
  steps: TSteps,
  options: {
    wizardId: string            // required — keys draft persistence
    onComplete: (allData) => void | Promise<void>
    authenticated?: boolean     // true -> DB draft; false -> localStorage
    onSaveDraft?: (payload: { wizardId: string; stepIndex: number; data: unknown }) => Promise<void>
  }
): {
  currentStep, totalSteps, stepForm,
  next(), back(), goTo(index),
  isFirstStep, isLastStep,
  isExecuting, allData,
}
```

Each `WizardStep`:

```ts
{
  id: string;
  title: string;
  schema: ZodSchema; // validates only this step's fields
  component: React.ComponentType<{ form: UseFormReturn }>;
}
```

## Flow

- `next()` validates current step's schema. If valid, advances. If invalid, shows errors.
- `back()` goes to previous step. No re-validation. Data preserved.
- Final submit runs only `onComplete` on the last step's `next()`.
- `allData` accumulates all step data.

## Draft Persistence

**Authenticated** (`authenticated: true`):

- Saved to DB table `form_drafts` in `packages/database`: columns `(wizard_id, user_id, step_index, data jsonb, updated_at)`.
- Core draft persistence logic lives in a domain/core service package (`packages/<service>/src/server/`), exposed via app Server Action `saveDraft({ wizardId, stepIndex, data })` passed into `onSaveDraft` on each `next()`.
- Loaded from DB on mount. Deleted on `onComplete` success.
- Expiry: records older than 30 days cleaned by cron (`apps/<app>/src/app/api/cron/...`).

**Unauthenticated** (`authenticated: false`):

- Saved to `localStorage` key `wizard-draft-${wizardId}`.
- Loaded on mount. Cleared on `onComplete` success.
- NEVER store sensitive data in localStorage.

## Step Indicator (`@repo/ui/components/form/wizard-steps`)

`<WizardSteps>` component:

- `variant: "dots" | "numbered" | "progress-bar"` — domain/app feature picks per wizard.
- Shows current position, completed steps, remaining steps.

## Rules

- MUST validate each step before `next()`. NEVER skip validation.
- MUST show step progress UI. Users must always know where they are.
- NEVER make API calls on `next()` — only on `onComplete` (final step) (aside from `onSaveDraft` when `authenticated: true`).
- Exception: if a step generates a resource needed later (upload returns URL), handle it in step's `onComplete`.
- MUST handle mid-wizard refresh — resume from saved draft.

## Best Practices

- Keep steps focused: one concern per step (personal info, address, preferences, review).
- Review step (last): shows summary of all prior data, non-editable. User confirms before final submit.
- Allow going back to any prior step (not just the previous one) via `goTo(index)`.
- On `onComplete` error: don't clear draft. User can retry without re-entering data.

## Pitfalls

- Missing `wizardId` -> draft not keyed, lost on refresh.
- Running final action on every `next()` -> only on `onComplete`.
- Skipping step validation -> invalid data at final submit.
- Not cleaning draft on success -> stale draft reloads on next wizard open.
- Two wizards with same `wizardId` -> draft collision; IDs must be unique.
