export type AppError = Error & {
  status?: number
}

export function errorMessage(error: unknown, fallback = 'Unexpected error') {
  if (!(error instanceof Error)) return fallback

  const cause = error.cause
  if (cause instanceof Error && cause.message) {
    return `${error.message}: ${cause.message}`
  }

  return error.message
}

export function errorStatus(error: unknown, fallback = 500) {
  return typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number'
    ? error.status
    : fallback
}
