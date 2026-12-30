import "server-only"

import { randomBytes } from "node:crypto"
import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
  paginateListObjectsV2,
  type _Object,
} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

import type { StoredFile } from "@/lib/files"

// Objects are stored as uploads/<id>/<original file name>, so S3 itself is
// the only source of truth and no database is needed.
const PREFIX = "uploads/"
const UPLOAD_URL_TTL = 60 * 60
const DOWNLOAD_URL_TTL = 5 * 60

export class S3ConfigError extends Error {}

let client: S3Client | undefined

function getS3() {
  const bucket = process.env.S3_BUCKET
  const region = process.env.AWS_REGION
  if (!bucket || !region) {
    throw new S3ConfigError(
      "Storage is not configured. Set S3_BUCKET and AWS_REGION in .env.local."
    )
  }

  const endpoint = process.env.S3_ENDPOINT || undefined
  client ??= new S3Client({
    region,
    endpoint,
    forcePathStyle: Boolean(endpoint),
    // The default would sign a checksum of an empty body into upload URLs.
    requestChecksumCalculation: "WHEN_REQUIRED",
  })
  return { client, bucket }
}

function parseKey(key: string) {
  const [, id, name] = key.match(/^uploads\/([^/]+)\/([^/]+)$/) ?? []
  return id && name ? { id, name } : null
}

function toStoredFile(object: _Object): StoredFile | null {
  const parsed = parseKey(object.Key ?? "")
  return (
    parsed && {
      ...parsed,
      size: object.Size ?? 0,
      uploadedAt: (object.LastModified ?? new Date(0)).toISOString(),
    }
  )
}

const keyOf = (file: StoredFile) => `${PREFIX}${file.id}/${file.name}`

export async function listFiles(): Promise<StoredFile[]> {
  const { client, bucket } = getS3()
  const files: StoredFile[] = []

  for await (const page of paginateListObjectsV2(
    { client },
    { Bucket: bucket, Prefix: PREFIX }
  )) {
    for (const object of page.Contents ?? []) {
      const file = toStoredFile(object)
      if (file) files.push(file)
    }
  }

  return files.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
}

export async function createUpload(file: {
  name: string
  size: number
  type: string
}) {
  const { client, bucket } = getS3()
  const id = randomBytes(9).toString("base64url")
  const uploadUrl = await getSignedUrl(
    client,
    new PutObjectCommand({
      Bucket: bucket,
      Key: `${PREFIX}${id}/${file.name}`,
      ContentType: file.type,
      ContentLength: file.size,
    }),
    { expiresIn: UPLOAD_URL_TTL }
  )
  return { id, uploadUrl }
}

export async function getFile(id: string) {
  if (!/^[\w-]+$/.test(id)) return null

  const { client, bucket } = getS3()
  const { Contents } = await client.send(
    new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: `${PREFIX}${id}/`,
      MaxKeys: 1,
    })
  )
  return Contents?.[0] ? toStoredFile(Contents[0]) : null
}

export async function deleteFile(id: string) {
  const file = await getFile(id)
  if (!file) return

  const { client, bucket } = getS3()
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: keyOf(file) }))
}

export async function deleteFiles(ids: string[]) {
  const { client, bucket } = getS3()
  const wanted = new Set(ids)
  const keys = (await listFiles())
    .filter((file) => wanted.has(file.id))
    .map((file) => ({ Key: keyOf(file) }))

  // S3 deletes at most 1000 objects per request.
  for (let start = 0; start < keys.length; start += 1000) {
    const { Errors } = await client.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: keys.slice(start, start + 1000), Quiet: true },
      })
    )
    // Failures of single objects come back inside a successful response.
    if (Errors?.length) {
      const error = new Error(Errors[0].Message)
      error.name = Errors[0].Code ?? "DeleteError"
      throw error
    }
  }
}

/** Explains a failed delete without exposing AWS details. */
export function deleteErrorMessage(error: unknown) {
  if (error instanceof S3ConfigError) return error.message
  if (error instanceof Error && error.name === "AccessDenied") {
    return "The AWS key is not allowed to delete files (s3:DeleteObject)."
  }
  return "Could not delete from storage."
}

export async function getDownloadUrl(id: string) {
  const file = await getFile(id)
  if (!file) return null

  const { client, bucket } = getS3()
  const asciiName = file.name.replace(/[^\x20-\x7e]|["\\]/g, "_")
  const encodedName = encodeURIComponent(file.name).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  )
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: keyOf(file),
      // Always download, so an uploaded HTML file is never rendered.
      ResponseContentDisposition: `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`,
    }),
    { expiresIn: DOWNLOAD_URL_TTL }
  )
}
