"use client"

import { useCallback, useEffect, useState } from "react"

import type { StoredFile } from "@/lib/files"
import { removeMyFileIds } from "@/lib/my-files"

// Keeps the request address short enough for proxies.
const IDS_PER_REQUEST = 200

async function requestFiles(query = ""): Promise<StoredFile[]> {
  const response = await fetch(`/api/files${query}`)
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error ?? "Could not load files.")
  }
  return data.files
}

export function fetchAllFiles() {
  return requestFiles()
}

export async function fetchFilesById(ids: string[]) {
  const requests = []
  for (let start = 0; start < ids.length; start += IDS_PER_REQUEST) {
    const part = ids.slice(start, start + IDS_PER_REQUEST)
    requests.push(requestFiles(`?${part.map((id) => `id=${id}`).join("&")}`))
  }
  const files = (await Promise.all(requests)).flat()
  return files.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
}

/** Loads a file list and keeps it up to date. `load` must be a stable function. */
export function useFiles(load: () => Promise<StoredFile[]>) {
  const [files, setFiles] = useState<StoredFile[]>()
  const [error, setError] = useState<string>()

  const refresh = useCallback(
    () =>
      load().then(
        (loaded) => {
          setFiles(loaded)
          setError(undefined)
        },
        (reason: Error) => setError(reason.message)
      ),
    [load]
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  const onRemoved = useCallback((ids: string[]) => {
    removeMyFileIds(ids)
    setFiles((all) => all?.filter((file) => !ids.includes(file.id)))
  }, [])

  return { files, error, refresh, onRemoved }
}
