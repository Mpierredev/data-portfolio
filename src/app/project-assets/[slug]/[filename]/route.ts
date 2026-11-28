import { NextResponse } from "next/server";
import { loadAllProjects, readProjectCoverAsset } from "@/content-loader";

export const dynamic = "force-static";

export function generateStaticParams() {
  return loadAllProjects().map((project) => ({
    slug: project.meta.slug,
    filename: project.meta.cover,
  }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; filename: string }> },
) {
  const { slug, filename } = await params;
  const asset = readProjectCoverAsset(slug, filename);

  if (!asset) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(asset.data), {
    headers: {
      "Content-Type": asset.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
