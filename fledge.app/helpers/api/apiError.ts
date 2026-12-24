import { AxiosResponse, isAxiosError } from 'axios'

/** A failed API call, carrying ProblemDetails.detail (always safe to show, see ResultExtensions) */
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** Throws an ApiError for a 4xx response; the clients resolve those rather than rejecting */
export const throwIfFailed = (response: AxiosResponse, fallbackMessage = 'Something went wrong'): void => {
  if (response.status >= 400) {
    const detail = (response.data as { detail?: string } | undefined)?.detail
    throw new ApiError(response.status, detail ?? fallbackMessage)
  }
}

/** The status the server answered with, or null when it didn't answer */
export const statusOf = (error: unknown): number | null => {
  if (error instanceof ApiError) {
    return error.status
  }

  return isAxiosError(error) ? error.response?.status ?? null : null
}

/** What to tell someone about a failed query */
export const queryErrorMessage = (error: Error): string => error instanceof ApiError
  ? error.message
  : "Can't reach Fledge. Check your connection and try again"
