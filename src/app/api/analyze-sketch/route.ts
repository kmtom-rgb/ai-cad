
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Initialize Gemini
// In a real app, use process.env.GEMINI_API_KEY
// For this demo, we might need to handle the case where the key is missing gracefully.
const apiKey = process.env.GEMINI_API_KEY;

export async function POST(req: Request) {
    try {
        const { image } = await req.json();

        if (!image) {
            return NextResponse.json({ error: "No image provided" }, { status: 400 });
        }

        if (!apiKey) {
            console.warn("GEMINI_API_KEY is not set. Returning mock data.");
            // MOCK RESPONSE for testing without API Key
            return NextResponse.json({
                shape: "box",
                dimensions: { width: 50, height: 50, depth: 50 },
                material: "SUS304",
                explanation: "Mock analysis: Detected a 50mm cube with SUS304 tag."
            });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

        // Prepare image part
        // image is expected to be "data:image/png;base64,..."
        const base64Data = image.split(",")[1];

        const prompt = `
      Analyze this technical sketch for a CAD application. 
      
      1. **Geometry**: Identify the 3D shape represented (Box, Cylinder, Sphere, etc.).
      2. **Dimensions**: Look for handwritten dimensions (e.g., "50mm", "100", lines with arrows). 
         - If found, extract the values (width, height, depth/length).
         - Default to 1.0 (relative unit) if not specified, but try to infer relative proportions.
      3. **Material**: Look for text tags indicating material (e.g., "SUS304", "Alumina", "Aluminum", "Steel").
         - Map to one of these IDs: 'SUS304', 'Alumina', 'Aluminum', 'Steel'.
         - Default to 'SUS304' if not found.

      Return ONLY a valid JSON object with this structure:
      {
        "shape": "box" | "cylinder" | "sphere",
        "dimensions": {
           "width": number,
           "height": number,
           "depth": number
        },
        "material": string,
        "explanation": "Short description of what was detected"
      }
    `;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: base64Data,
                    mimeType: "image/png",
                },
            },
        ]);

        const response = await result.response;
        const text = response.text();

        // Cleanup code blocks if Gemini wraps in \`\`\`json ... \`\`\`
        const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const data = JSON.parse(jsonStr);

        return NextResponse.json(data);

    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        return NextResponse.json({ error: "Failed to analyze sketch" }, { status: 500 });
    }
}
