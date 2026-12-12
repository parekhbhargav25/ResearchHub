import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.from("papers").select("id").limit(1);

    if (error) {
      console.error("Supabase query error:", error);

      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Supabase connection successful!",
      data,
    });
  } catch (error) {
    console.error("Supabase connection failed:", error);

    return NextResponse.json(
      { success: false, error: "Unable to connect to Supabase." },
      { status: 500 },
    );
  }
}
