"use client"

import { useCallback, useEffect, useRef, useState } from "react"

const MAX_PARALLEL = 3

export type Upload = {
  key: string
  file: File
  status: "queued" | "uploading" | "error"
  loaded: number
  error?: string
}

type Job = { key: string; file: File; controller: AbortController }

async function uploadFile(
  file: File,
  signal: AbortSignal,
  onProgress: (loaded: number) => void
): Promise<string> {
  const response = await fetch("/api/files", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, size: file.size, type: file.type }),
    signal,
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error ?? "Could not start the upload.")
  }

  // fetch() cannot report upload progress, XMLHttpRequest can.
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", data.uploadUrl)
    xhr.setRequestHeader("Content-Type", data.contentType)
    xhr.upload.onprogress = (event) => onProgress(event.loaded)
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Storage rejected the upload (${xhr.status}).`))
    xhr.onerror = () =>
      reject(new Error("Upload failed. Check your connection or bucket CORS."))
    xhr.onabort = () => reject(new Error("Upload cancelled."))
    signal.addEventListener("abort", () => xhr.abort())
    if (signal.aborted) reject(new Error("Upload cancelled."))
    else xhr.send(file)
  })

  return data.id
}

export function useUploads(onUploaded: (id: string, file: File) => void) {
  const [uploads, setUploads] = useState<Upload[]>([])
  const queue = useRef<Job[]>([])
  const running = useRef(new Map<string, Job>())
  const onUploadedRef = useRef(onUploaded)

  useEffect(() => {
    onUploadedRef.current = onUploaded
  }, [onUploaded])

  const drain = useCallback(() => {
    const patch = (key: string, changes: Partial<Upload>) =>
      setUploads((all) =>
        all.map((item) => (item.key === key ? { ...item, ...changes } : item))
      )

    const run = async (job: Job) => {
      const { key, file, controller } = job
      patch(key, { status: "uploading" })
      try {
        const id = await uploadFile(file, controller.signal, (loaded) =>
          patch(key, { loaded })
        )
        setUploads((all) => all.filter((item) => item.key !== key))
        onUploadedRef.current(id, file)
      } catch (error) {
        // A cancelled upload has already been removed from the list.
        if (!controller.signal.aborted) {
          patch(key, {
            status: "error",
            error: error instanceof Error ? error.message : "Upload failed.",
          })
        }
      } finally {
        running.current.delete(key)
        next()
      }
    }

    const next = () => {
      while (running.current.size < MAX_PARALLEL) {
        const job = queue.current.shift()
        if (!job) return
        running.current.set(job.key, job)
        void run(job)
      }
    }

    next()
  }, [])

  const add = useCallback(
    (files: File[]) => {
      const jobs = files.map((file) => ({
        // Not crypto.randomUUID(), which is missing on plain-HTTP origins.
        key: `${Date.now()}-${Math.random()}`,
        file,
        controller: new AbortController(),
      }))
      queue.current.push(...jobs)
      setUploads((all) => [
        ...all,
        ...jobs.map(({ key, file }) => ({
          key,
          file,
          status: "queued" as const,
          loaded: 0,
        })),
      ])
      drain()
    },
    [drain]
  )

  const remove = useCallback((key: string) => {
    queue.current = queue.current.filter((job) => job.key !== key)
    running.current.get(key)?.controller.abort()
    setUploads((all) => all.filter((item) => item.key !== key))
  }, [])

  const retry = useCallback(
    (upload: Upload) => {
      remove(upload.key)
      add([upload.file])
    },
    [add, remove]
  )

  // Warn before closing the tab while something is still uploading.
  const active = uploads.some((item) => item.status !== "error")
  useEffect(() => {
    if (!active) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [active])

  return { uploads, add, remove, retry }
}
