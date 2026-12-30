import { RotateCwIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"
import { Progress } from "@/components/ui/progress"
import type { Upload } from "@/hooks/use-uploads"
import { formatBytes } from "@/lib/files"

function describe({ status, file, loaded, error }: Upload, percent: number) {
  if (status === "error") return error
  if (status === "queued") return `Waiting · ${formatBytes(file.size)}`
  if (percent === 100) return "Finishing…"
  return `${formatBytes(Math.min(loaded, file.size))} of ${formatBytes(file.size)}`
}

export function UploadList({
  uploads,
  onRemove,
  onRetry,
}: {
  uploads: Upload[]
  onRemove: (key: string) => void
  onRetry: (upload: Upload) => void
}) {
  if (!uploads.length) return null

  return (
    <ItemGroup className="gap-2" aria-label="Uploads in progress">
      {uploads.map((upload) => {
        const { key, file, loaded, status } = upload
        const percent = file.size
          ? Math.min(100, Math.floor((loaded / file.size) * 100))
          : 0
        return (
          <Item key={key} variant="outline" role="listitem">
            <ItemContent className="min-w-0">
              <ItemTitle className="max-w-full">
                <span className="truncate">{file.name}</span>
              </ItemTitle>
              <ItemDescription>{describe(upload, percent)}</ItemDescription>
            </ItemContent>
            <ItemActions>
              {status === "error" ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRetry(upload)}
                >
                  <RotateCwIcon data-icon="inline-start" />
                  Retry
                </Button>
              ) : (
                <span className="tabular-nums">{percent}%</span>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={
                  status === "error"
                    ? `Dismiss ${file.name}`
                    : `Cancel ${file.name}`
                }
                onClick={() => onRemove(key)}
              >
                <XIcon />
              </Button>
            </ItemActions>
            {status !== "error" && (
              <ItemFooter>
                <Progress
                  value={percent}
                  className="w-full"
                  aria-label={`Uploading ${file.name}`}
                />
              </ItemFooter>
            )}
          </Item>
        )
      })}
    </ItemGroup>
  )
}
