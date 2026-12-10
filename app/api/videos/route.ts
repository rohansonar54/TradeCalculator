import { connection, NextResponse } from "next/server";
import { DatabaseConfigError, getVideosCollection } from "@/app/lib/mongodb";
import { deriveVideoTitle, normalizeVideoUrl } from "@/app/lib/video";

const MAX_TITLE_LENGTH = 120;
const MAX_URL_LENGTH = 1000;

function handleApiError(error: unknown) {
  if (error instanceof DatabaseConfigError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
  console.error("Videos API error:", error);
  return NextResponse.json(
    { error: "Unable to reach MongoDB. Check your connection and Atlas network access." },
    { status: 500 }
  );
}

export async function GET() {
  await connection();

  try {
    const collection = await getVideosCollection();
    const docs = await collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    const videos = docs.map((doc) => ({
      id: doc._id.toString(),
      title: doc.title,
      url: doc.url,
      createdAt:
        doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : new Date(doc.createdAt).toISOString(),
    }));

    return NextResponse.json({ videos });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json().catch(() => null);
    const rawUrl =
      typeof body === "object" &&
      body !== null &&
      "url" in body &&
      typeof (body as { url: unknown }).url === "string"
        ? (body as { url: string }).url
        : "";

    const rawTitle =
      typeof body === "object" &&
      body !== null &&
      "title" in body &&
      typeof (body as { title: unknown }).title === "string"
        ? (body as { title: string }).title
        : "";

    if (rawUrl.trim().length > MAX_URL_LENGTH) {
      return NextResponse.json(
        { error: `Video URL must be ${MAX_URL_LENGTH} characters or less.` },
        { status: 400 }
      );
    }

    const normalizedUrl = normalizeVideoUrl(rawUrl);
    if (!normalizedUrl) {
      return NextResponse.json(
        { error: "Please enter a valid http:// or https:// video link." },
        { status: 400 }
      );
    }

    const trimmedTitle = rawTitle.trim();
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      return NextResponse.json(
        { error: `Title must be ${MAX_TITLE_LENGTH} characters or less.` },
        { status: 400 }
      );
    }

    const title = trimmedTitle || deriveVideoTitle(normalizedUrl);
    const createdAt = new Date();
    const collection = await getVideosCollection();
    const result = await collection.insertOne({
      title,
      url: normalizedUrl,
      createdAt,
    });

    return NextResponse.json(
      {
        video: {
          id: result.insertedId.toString(),
          title,
          url: normalizedUrl,
          createdAt: createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
