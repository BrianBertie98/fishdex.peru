import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { fishDatabase } from "@/data/fishdex-db";

const client = new Anthropic();

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: NextRequest) {
  try {
    const { imageData, mediaType } = await request.json() as { imageData: string; mediaType: string };

    if (!imageData || !mediaType) {
      return NextResponse.json({ error: "Faltan datos de imagen." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(mediaType)) {
      return NextResponse.json({ error: "Tipo de imagen no soportado. Usa JPG, PNG o WebP." }, { status: 400 });
    }

    const fishList = fishDatabase
      .map((f) => `- ${f.name} | ${f.sci} | hábitat: ${f.habitat} | tamaño: ${f.size} | peso: ${f.weight} | descripción: ${f.desc}`)
      .join("\n");

    const response = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 4096,
      thinking: { type: "adaptive" },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
                data: imageData,
              },
            },
            {
              type: "text",
              text: `Eres un ictiólogo experto en peces del Perú. Tu tarea es identificar el pez en esta imagen con máxima precisión.

PASO 1 — ANALIZA VISUALMENTE:
Observa y anota: forma del cuerpo, coloración, patrones de escamas, forma de la boca, aletas (número, forma, posición), tamaño relativo, rasgos distintivos. Sé muy específico.

PASO 2 — COMPARA CON LA BASE DE DATOS:
Base de datos de especies peruanas (nombre | científico | hábitat | tamaño | peso | descripción):
${fishList}

REGLAS DE IDENTIFICACIÓN ESTRICTAS:
- Solo asigna "matchedName" si los rasgos visuales coinciden CLARAMENTE con esa especie. Peces similares (ej. Lorna vs Corvina, diferentes bagres, diferentes carachi) NO deben confundirse.
- La Lorna (Sciaena deliciosa) es pequeña (15-30cm), cuerpo alargado, línea lateral visible, boca inferior. La Corvina (Cilus gilberti) es más grande (40-100cm), cuerpo más robusto, boca terminal grande.
- Si no puedes distinguir con certeza entre especies similares, usa confidence "low" o "medium" y explícalo en notes.
- Si la imagen es borrosa, de mala calidad, o no muestra el pez completo, refleja eso en confidence.

Responde ÚNICAMENTE con un objeto JSON válido (sin texto adicional):
{
  "name": "nombre común en español del pez identificado (o null si no es un pez)",
  "sci": "nombre científico (o null)",
  "matchedName": "nombre EXACTO de la base de datos si coincide con certeza (o null si no hay match seguro)",
  "confidence": "high|medium|low",
  "habitat": "coast|amazon|andes (o null)",
  "desc": "descripción breve en español mencionando los rasgos visuales que usaste para identificarlo",
  "notes": "qué rasgos visuales clave observaste, y si hay especies similares con las que podría confundirse"
}`,
            },
          ],
        },
      ],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json({ error: "Sin respuesta de la IA." }, { status: 500 });
    }

    // Extract the outermost JSON object (ignore any thinking prose)
    const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Respuesta inválida de la IA." }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]) as {
      name: string | null;
      sci: string | null;
      matchedName: string | null;
      confidence: "high" | "medium" | "low";
      habitat: string | null;
      desc: string | null;
      notes: string | null;
      matchedId?: string | number;
    };

    if (result.matchedName) {
      const matched = fishDatabase.find(
        (f) => f.name.toLowerCase() === result.matchedName!.toLowerCase()
      );
      if (matched) {
        result.matchedId = matched.id;
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Fish identification error:", error);
    return NextResponse.json({ error: "Error al identificar el pez." }, { status: 500 });
  }
}
