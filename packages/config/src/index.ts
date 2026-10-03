// Shared configuration constants

export const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:3000'

export const PAGINATION_DEFAULTS = {
  pageSize: 10,
  maxPages: 5,
} as const
