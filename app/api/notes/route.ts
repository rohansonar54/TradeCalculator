import { connection, NextResponse } from "next/server";
import { DatabaseConfigError, getNotesCollection } from "@/app/lib/mongodb";

const MAX_NOTE_LENGTH = 2000;

function handleApiError(error: unknown) {
  if (error instanceof DatabaseConfigError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
  console.error("Notes API error:", error);
  return NextResponse.json(
    { error: "Unable to reach MongoDB. Check your connection and Atlas network access." },
    { status: 500 }
  );
}

export async function GET() {
  await connection();

  try {
    const collection = await getNotesCollection();
    const docs = await collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    const notes = docs.map((doc) => ({
      id: doc._id.toString(),
      text: doc.text,
      createdAt:
        doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : new Date(doc.createdAt).toISOString(),
    }));

    return NextResponse.json({ notes });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json().catch(() => null);
    const rawText =
      typeof body === "object" &&
      body !== null &&
      "text" in body &&
      typeof (body as { text: unknown }).text === "string"
        ? (body as { text: string }).text
        : "";

    const text = rawText.trim();
    if (!text) {
      return NextResponse.json(
        { error: "Note text cannot be empty." },
        { status: 400 }
      );
    }

    if (text.length > MAX_NOTE_LENGTH) {
      return NextResponse.json(
        { error: `Note must be ${MAX_NOTE_LENGTH} characters or less.` },
        { status: 400 }
      );
    }

    const createdAt = new Date();
    const collection = await getNotesCollection();
    const result = await collection.insertOne({ text, createdAt });

    return NextResponse.json(
      {
        note: {
          id: result.insertedId.toString(),
          text,
          createdAt: createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
