import { Suspense } from "react"
import type { Metadata } from "next"
import { connection } from "next/server"
import { FileIcon } from "lucide-react"

import { DownloadFilesButton } from "@/components/download-files-button"
import { FileRow } from "@/components/file-row"
import { FileUnavailable } from "@/components/file-unavailable"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ItemGroup } from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"
import { MAX_SHARED_FILES } from "@/lib/files"
import { getFile } from "@/lib/s3"

export const metadata: Metadata = {
  title: "Shared files | Commercial Lending USA Storage",
}

/** Public share page for several files: /share?id=<id>&id=<id> */
export default function SharedListPage({ searchParams }: PageProps<"/share">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">
        Commercial Lending USA Storage
      </h1>
      <Suspense fallback={<Skeleton className="h-56" />}>
        <SharedFiles searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function SharedFiles({
  searchParams,
}: Pick<PageProps<"/share">, "searchParams">) {
  // Storage is read per visit, never while prerendering.
  await connection()
  const { id = [] } = await searchParams
  const ids = [...new Set([id].flat())].slice(0, MAX_SHARED_FILES)

  const results = await Promise.all(ids.map(getFile)).catch(
    (error: unknown) => {
      console.error(error)
      return null
    }
  )
  const files = results?.filter((file) => file !== null) ?? []
  if (!files.length) return <FileUnavailable failed={!results} />

  const missing = ids.length - files.length
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {files.length === 1 ? "1 shared file" : `${files.length} shared files`}
        </CardTitle>
        {missing > 0 && (
          <CardDescription>
            {missing === 1
              ? "1 file is no longer available."
              : `${missing} files are no longer available.`}
          </CardDescription>
        )}
        {files.length > 1 && (
          <CardAction>
            <DownloadFilesButton ids={files.map((file) => file.id)}>
              Download all
            </DownloadFilesButton>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-2">
          {files.map((file) => (
            <FileRow key={file.id} file={file} media={<FileIcon />} />
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}
