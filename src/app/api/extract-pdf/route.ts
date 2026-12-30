
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPath } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

PDFParse.setWorker(getPath());

export const runtime = "nodejs";

export async function POST(request: Request) {
    try {
        const supabase = await createClient();

        // Verify the logged-in student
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

        // Get the selected material ID
        const { materialId } = await request.json();

        if (!materialId || typeof materialId !== "string") {
            return NextResponse.json(
                { error: "A valid study material ID is required." },
                { status: 400 }
            );
        }

        // Retrieve only the student's own material
        const { data: material, error: materialError } = await supabase
            .from("study_materials")
            .select("id, title, file_path")
            .eq("id", materialId)
            .eq("user_id", user.id)
            .single();

        if (materialError || !material) {
            return NextResponse.json(
                { error: "Study material not found." },
                { status: 404 }
            );
        }

        // Download the private PDF from Supabase Storage
        const { data: file, error: downloadError } = await supabase.storage
            .from("study-material")
            .download(material.file_path);

        if (downloadError || !file) {
            return NextResponse.json(
                { error: "Could not download the PDF." },
                { status: 500 }
            );
        }

        // Extract text from the PDF
        const buffer = Buffer.from(await file.arrayBuffer());
        const parser = new PDFParse({
            data: buffer,
        });

        try {
            const result = await parser.getText();

            const extractedText = result.text.trim();

            if (!extractedText) {
                return NextResponse.json(
                    { error: "No readable text found in this PDF." },
                    { status: 422 }
                );
            }

            return NextResponse.json({
                success: true,
                title: material.title,
                text: extractedText,
            });
        } finally {
            await parser.destroy();
        }
    } catch (error) {
        console.error("PDF extraction error:", error);

        return NextResponse.json(
            { error: "Something went wrong while extracting the PDF." },
            { status: 500 }
        );
    }
}
