import { getBlog } from "../../../../../lib/blog";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getBlog().assets;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; file: string }> },
) {
  const { slug, file } = await params;
  const asset = getBlog().loadAsset(slug, file);
  if (!asset) return new Response(null, { status: 404 });
  return new Response(asset.data, {
    headers: { "Content-Type": asset.contentType },
  });
}
