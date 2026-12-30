
import { NextResponse } from "next/server";
import { gemini } from "@/lib/gemini";

export async function GET() {
  try {
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: "Reply with exactly: Learnnenzo Gemini connection successful.",
    });

    return NextResponse.json({
      success: true,
      message: response.text,
    });
  } catch (error) {
    console.error("Gemini API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Gemini request failed",
      },
      { status: 500 }
    );
  }
}
