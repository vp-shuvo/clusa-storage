import { getDownloadUrl } from "@/lib/s3"

/** Starts the download: redirects to a short-lived S3 download URL. */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/f/[id]/download">
) {
  const { id } = await ctx.params

  let url: string | null
  try {
    url = await getDownloadUrl(id)
  } catch (error) {
    console.error(error)
    return new Response("Could not load this file.", { status: 500 })
  }

  if (!url) return new Response("File not found.", { status: 404 })

  return new Response(null, {
    status: 302,
    headers: { Location: url, "Cache-Control": "no-store" },
  })
}
