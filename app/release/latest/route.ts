import { NextResponse } from "next/server";

export const revalidate = 3600; // se actualiza cada hora

export async function GET() {
  try {
    const res = await fetch(
      "https://api.github.com/repos/kraqinc/Numination/releases/latest",
      {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 3600 },
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "No se pudo obtener la release" },
        { status: res.status }
      );
    }

    const data = await res.json();
    const assets = data.assets ?? [];
    const apk =
      assets.find((a: any) => a.name.toLowerCase().endsWith(".apk")) ??
      assets[0];

    return NextResponse.json({
      tag_name: data.tag_name,
      name: data.name,
      published_at: data.published_at,
      download_url: apk?.browser_download_url ?? null,
      asset_name: apk?.name ?? null,
    });
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
