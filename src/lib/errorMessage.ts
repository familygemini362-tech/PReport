// Supabase's PostgrestError (and StorageError) carry a `.message` string but
// don't extend the native Error class, so `instanceof Error` alone misses them.
export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error) return err.message
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message
  }
  return fallback
}
