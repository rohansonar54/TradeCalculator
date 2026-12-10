import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { DatabaseConfigError, getVideosCollection } from "@/app/lib/mongodb";

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/videos/[id]">
) {
  try {
    const { id } = await context.params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid video ID." }, { status: 400 });
    }

    const collection = await getVideosCollection();
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Video not found." }, { status: 404 });
    }

    return NextResponse.json({ deletedId: id });
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("Delete video error:", error);
    return NextResponse.json(
      { error: "Unable to delete video from MongoDB." },
      { status: 500 }
    );
  }
}
