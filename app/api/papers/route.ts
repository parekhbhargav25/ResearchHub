import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { id, title, fileName, uploadedAt } = body;

    if (
      typeof id !== "string" ||
      typeof title !== "string" ||
      typeof fileName !== "string" ||
      typeof uploadedAt !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid paper metadata." },
        { status: 400 },
      );
    }

    const supabase = createAdminClient();

    const { error } = await supabase.from("papers").upsert(
      {
        id,
        title,
        file_name: fileName,
        created_at: uploadedAt,
      },
      {
        onConflict: "id",
      },
    );

    if (error) {
      console.error("Failed to save paper:", error);

      return NextResponse.json(
        { error: "Unable to save paper metadata." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Paper metadata saved successfully.",
    });
  } catch (error) {
    console.error("Paper API error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const { id } = body;

    if (typeof id !== "string") {
      return NextResponse.json({ error: "Invalid paper ID." }, { status: 400 });
    }

    const supabase = createAdminClient();

    const { error } = await supabase.from("papers").delete().eq("id", id);

    if (error) {
      console.error("Failed to delete paper:", error);

      return NextResponse.json(
        { error: "Unable to delete paper metadata." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Paper deleted successfully.",
    });
  } catch (error) {
    console.error("Paper deletion error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}
