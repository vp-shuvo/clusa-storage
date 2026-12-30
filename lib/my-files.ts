// Ids of the files uploaded from this browser. There are no accounts, so this
// is what decides which files the home page lists.
const STORAGE_KEY = "my-file-ids"

export function getMyFileIds(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : []
  } catch {
    // Storage is blocked or its content is damaged.
    return []
  }
}

function save(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Storage is blocked or full: the file is still listed on /all-files.
  }
}

export function addMyFileId(id: string) {
  save([...getMyFileIds(), id])
}

export function removeMyFileIds(ids: string[]) {
  save(getMyFileIds().filter((id) => !ids.includes(id)))
}
