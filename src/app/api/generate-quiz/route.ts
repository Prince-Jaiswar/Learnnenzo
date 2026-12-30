
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PDFParse } from "pdf-parse";
import { getPath } from "pdf-parse/worker";
import { gemini } from "@/lib/gemini";

export const runtime = "nodejs";

PDFParse.setWorker(getPath());

export async function POST(request: Request) {
  let parser: PDFParse | null = null;

  try {
    // Verify the logged-in student
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    // Get selected PDF and question count
    const { materialId, questionCount } = await request.json();

    if (
      !materialId ||
      ![5, 10, 15, 20].includes(Number(questionCount))
    ) {
      return NextResponse.json(
        { error: "Invalid PDF or question count." },
        { status: 400 }
      );
    }

    // Find the PDF belonging to this student
    const { data: material, error: materialError } = await supabase
      .from("study_materials")
      .select("*")
      .eq("id", materialId)
      .eq("user_id", user.id)
      .single();

    if (materialError || !material) {
      return NextResponse.json(
        { error: "Study material not found." },
        { status: 404 }
      );
    }

    // Download the private PDF
    const { data: file, error: downloadError } = await supabase.storage
      .from("study-material")
      .download(material.file_path);

    if (downloadError || !file) {
      return NextResponse.json(
        { error: "Could not download the PDF." },
        { status: 500 }
      );
    }

    // Extract PDF text
    const buffer = Buffer.from(await file.arrayBuffer());

    parser = new PDFParse({ data: buffer });

    const result = await parser.getText();
    const extractedText = result.text.trim();

    if (!extractedText) {
      return NextResponse.json(
        { error: "No readable text found in this PDF." },
        { status: 400 }
      );
    }

    // Prepare the AI prompt
    const prompt = `
You are an expert educational quiz generator.

Create exactly ${Number(questionCount)} multiple-choice questions
using ONLY the study material below.

Rules:
- Each question must have exactly four options.
- Only one option must be correct.
- correctAnswer must be the zero-based index of the correct option (0, 1, 2, or 3).
- Provide a clear explanation for every answer.
- Cover different important concepts from the material.
- Do not invent facts that are not in the material.

Return ONLY valid JSON in this exact structure:

{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Explanation of the correct answer"
    }
  ]
}

STUDY MATERIAL:
${extractedText.slice(0, 30000)}
`;

    // Generate quiz using Gemini
    const aiResponse = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = aiResponse.text;

    if (!responseText) {
      throw new Error("Gemini returned an empty response.");
    }

    const quiz = JSON.parse(responseText);

    // Validate the generated questions
    if (
      !Array.isArray(quiz.questions) ||
      quiz.questions.length !== Number(questionCount)
    ) {
      throw new Error("AI generated an incorrect number of questions.");
    }

    for (const question of quiz.questions) {
      if (
        typeof question.question !== "string" ||
        !Array.isArray(question.options) ||
        question.options.length !== 4 ||
        !Number.isInteger(question.correctAnswer) ||
        question.correctAnswer < 0 ||
        question.correctAnswer > 3 ||
        typeof question.explanation !== "string"
      ) {
        throw new Error("AI generated an invalid question.");
      }
    }

    return NextResponse.json({
      success: true,
      title: material.title,
      questions: quiz.questions,
    });
  } catch (error) {
    console.error("Quiz generation error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Quiz generation failed. Please try again.",
      },
      { status: 500 }
    );
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
}
