import { Trash2Icon } from "lucide-react"

import { ConfirmRemove } from "@/components/confirm-remove"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import type { StoredFile } from "@/lib/files"

/** Removes several files at once: the selected ones, or the whole list. */
export function RemoveFilesButton({
  files,
  all,
  onRemoved,
}: {
  files: StoredFile[]
  all: boolean
  onRemoved: (ids: string[]) => void
}) {
  const count = files.length === 1 ? "1 file" : `${files.length} files`
  const label = all ? "Delete all" : "Delete"

  async function remove() {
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
    toast.add({ type: "success", title: `${count} removed` })
    onRemoved(ids)
  }

  return (
    <ConfirmRemove
      trigger={
        <Button
          variant="destructive"
          size="sm"
          aria-label={all ? "Delete all files" : "Delete selected files"}
        />
      }
      title={all ? `Delete all ${count}?` : `Delete ${count}?`}
      description={`${
        all ? "Every file in the list" : "The selected files"
      } will be deleted for everyone and all their links will stop working. This can't be undone.`}
      confirmLabel={label}
      onConfirm={remove}
    >
      <Trash2Icon data-icon="inline-start" />
      <span className="hidden sm:inline">{label}</span>
    </ConfirmRemove>
  )
}
