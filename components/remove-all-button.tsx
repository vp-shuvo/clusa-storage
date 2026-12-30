import { Trash2Icon } from "lucide-react"

import { ConfirmRemove } from "@/components/confirm-remove"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import type { StoredFile } from "@/lib/files"

export function RemoveAllButton({
  files,
  onRemoved,
}: {
  files: StoredFile[]
  onRemoved: (ids: string[]) => void
}) {
  const label = files.length === 1 ? "1 file" : `${files.length} files`

  async function removeAll() {
    // Only the listed files: one uploaded by someone else meanwhile is kept.
    const ids = files.map((file) => file.id)
    const response = await fetch("/api/files", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    })
    if (!response.ok) {
      const data = await response.json().catch(() => null)
      throw new Error(data?.error ?? "Could not remove the files.")
    }
    toast.add({ type: "success", title: `${label} removed` })
    onRemoved(ids)
  }

  return (
    <ConfirmRemove
      trigger={
        <Button variant="destructive" size="sm" aria-label="Delete all files" />
      }
      title={`Delete all ${label}?`}
      description="Every file in the list will be deleted for everyone and all their links will stop working. This can't be undone."
      confirmLabel="Delete all"
      onConfirm={removeAll}
    >
      <Trash2Icon data-icon="inline-start" />
      <span className="hidden sm:inline">Delete all</span>
    </ConfirmRemove>
  )
}
