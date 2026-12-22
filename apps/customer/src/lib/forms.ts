import { ApiError } from '@aaml/shared';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

/**
 * Shows API validation errors on the matching form fields. Returns a message for anything
 * that isn't tied to a field (or null if every error found a field).
 */
export function applyApiErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, fields: readonly string[]): string | null {
  if (!(error instanceof ApiError)) return 'Something went wrong. Check your connection and try again.';
  if (error.status !== 422) return error.message;

  const leftovers: string[] = [];
  for (const [key, messages] of Object.entries(error.fieldErrors)) {
    const field = fields.find((name) => key === name || key.startsWith(`${name}.`));
    if (field) setError(field as Path<T>, { message: messages[0] });
    else leftovers.push(messages[0] ?? '');
  }
  return leftovers.length ? leftovers.join('\n') : null;
}
