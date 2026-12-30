import { connection } from "next/server"

import { MAX_FILE_SIZE, formatBytes } from "@/lib/files"
import {
  S3ConfigError,
  createUpload,
  deleteErrorMessage,
  deleteFiles,
  listFiles,
} from "@/lib/s3"

function errorResponse(error: unknown, fallback: string) {
  console.error(error)
  const message = error instanceof S3ConfigError ? error.message : fallback
  return Response.json({ error: message }, { status: 500 })
}

/** Lists files, newest first: the ones given as ?id=, or all of them. */
export async function GET(request: Request) {
  // Keeps the list from being prerendered at build time.
  await connection()

  try {
    const ids = new URL(request.url).searchParams.getAll("id")
    const files = await listFiles()
    return Response.json({
      files: ids.length ? files.filter((file) => ids.includes(file.id)) : files,
    })
  } catch (error) {
    return errorResponse(error, "Could not load files from storage.")
  }
}

/** Permanently removes the files with the given ids. */
export async function DELETE(request: Request) {
  const body = await request.json().catch(() => null)
  const ids: unknown = body?.ids
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    return Response.json({ error: "Invalid file ids." }, { status: 400 })
  }

  try {
    await deleteFiles(ids)
    return new Response(null, { status: 204 })
  } catch (error) {
    console.error(error)
    return Response.json({ error: deleteErrorMessage(error) }, { status: 500 })
  }
}

/** Returns a presigned URL the browser uploads the file to directly. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const size = body?.size
  const name =
    typeof body?.name === "string"
      ? // Slashes would break the key layout; control characters break listing.
        body.name.replace(/[/\\\u0000-\u001f\u007f]/g, "_").trim()
      : ""

  if (!name || name.length > 255 || name === "." || name === "..") {
    return Response.json({ error: "Invalid file name." }, { status: 400 })
  }
  if (!Number.isSafeInteger(size) || size < 0) {
    return Response.json({ error: "Invalid file size." }, { status: 400 })
  }
  if (size > MAX_FILE_SIZE) {
    return Response.json(
      { error: `Files can be at most ${formatBytes(MAX_FILE_SIZE)}.` },
      { status: 413 }
    )
  }

  const type =
    typeof body.type === "string" && /^[\x21-\x7e][\x20-\x7e]*$/.test(body.type)
      ? body.type
      : "application/octet-stream"

  try {
    const upload = await createUpload({ name, size, type })
    return Response.json({ ...upload, contentType: type })
  } catch (error) {
    return errorResponse(error, "Could not start the upload.")
  }
}
