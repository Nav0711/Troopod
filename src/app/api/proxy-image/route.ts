import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get('url');

  if (!imageUrl) {
    return NextResponse.json({ success: false, error: 'URL parameter is required' }, { status: 400 });
  }

  try {
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    
    // We only accept image types to prevent abuse
    if (!contentType.startsWith('image/')) {
      throw new Error(`Invalid content type: HTTP response returned ${contentType}, expected an image`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString('base64');

    return NextResponse.json({
      success: true,
      mimeType: contentType,
      base64Data: base64Data
    });
  } catch (error: any) {
    console.error('Image proxy error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Server error while fetching proxy image' }, { status: 500 });
  }
}
