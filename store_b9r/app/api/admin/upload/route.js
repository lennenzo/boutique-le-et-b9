import { NextResponse } from 'next/server';
import { handleUpload } from '@vercel/blob/client';
import { getAdmin } from '@/lib/auth';

// Envoi direct navigateur -> Vercel Blob (pas de limite de 4,5 Mo des fonctions Vercel).
export async function POST(request) {
  const body = await request.json();
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await getAdmin())) throw new Error('Non connecté');
        const isZip = /\.zip$/i.test(pathname);
        return {
          allowedContentTypes: isZip
            ? ['application/zip', 'application/x-zip-compressed', 'application/octet-stream']
            : ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'],
          maximumSizeInBytes: isZip ? 200 * 1024 * 1024 : 50 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(json);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
