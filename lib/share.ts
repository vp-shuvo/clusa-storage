import { toast } from "@/components/ui/toast"
import { copyText } from "@/lib/clipboard"
import { MAX_SHARED_FILES } from "@/lib/files"

/** One file gets its own page, several share one page that lists them. */
function shareUrl(ids: string[]) {
  const path =
    ids.length === 1
      ? `/f/${ids[0]}`
      : `/share?${ids.map((id) => `id=${id}`).join("&")}`
  return window.location.origin + path
}

export async function copyShareLink(ids: string[]) {
  if (ids.length > MAX_SHARED_FILES) {
    toast.add({
      type: "error",
      title: "Too many files for one link",
      description: `Select up to ${MAX_SHARED_FILES} files.`,
    })
    return
  }

  const url = shareUrl(ids)
  try {
    await copyText(url)
    toast.add({
      type: "success",
      title:
        ids.length === 1 ? "Link copied" : `Link to ${ids.length} files copied`,
      description: ids.length === 1 ? url : undefined,
    })
  } catch {
    // Show the link so it can be copied by hand.
    toast.add({ type: "info", title: "Copy this link", description: url })
  }
}
