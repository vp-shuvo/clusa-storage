export type StoredFile = {
  id: string
  name: string
  size: number
  uploadedAt: string
}

/** S3 rejects single PUT uploads above 5 GB. */
export const MAX_FILE_SIZE = 5 * 1024 ** 3

/** Keeps a link to several files short enough for browsers and proxies. */
export const MAX_SHARED_FILES = 200

export function formatBytes(bytes: number) {
  const units = ["B", "KB", "MB", "GB", "TB"]
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${unit === 0 ? value : value.toFixed(1)} ${units[unit]}`
}
