
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GeneratedContent, Language } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please select a valid API Key.");
  }
  return new GoogleGenAI({ apiKey });
};

const cleanJsonString = (str: string) => {
  return str.replace(/```json\n?|\n?```/g, '').trim();
};

export const analyzeDocument = async (
  base64Data: string,
  mimeType: string,
  language: Language,
  onProgress: (stage: string) => void
): Promise<GeneratedContent> => {
  
  const ai = getAiClient();
  const modelId = 'gemini-2.5-flash';

  // Helper to create the file part for the API
  const filePart = { inlineData: { mimeType, data: base64Data } };

  try {
    // --- Step 1: Structured Data (JSON) ---
    onProgress(`Phase 1/3: Generating Map, Quiz & Plan in ${language}...`);
    
    const toolsPrompt = `
      Analyze the provided content and act as an expert educational AI.
      Extract key information and generate the following study tools in **${language}**.

      STRICT FORMATTING RULES for JSON:
      1. **Math/Equations**: Use standard LaTeX syntax with double backslashes for JSON compatibility (e.g., "\\\\( E = mc^2 \\\\)").
      2. **Avoid Math Conflicts**: Do not use non-standard LaTeX environments. Use \\\\( ... \\\\) for inline and \\\\[ ... \\\\] for display.
      3. **Bold Text**: Use standard markdown double asterisks: **bold text**.
      4. **Quiz**: Ensure the 'correctAnswer' index matches the 'options' array perfectly.
      5. **Slides**: Keep bullet points concise. Do not add starting hyphens (- or *) in the text string.

      Generate:
      1. **summary**: A concise 2-3 sentence summary.
      2. **mindMap**: A hierarchical structure (max depth 4).
      3. **quiz**: 5 multiple-choice questions with explanations containing proper math if needed.
      4. **studyPlan**: A structured study schedule (3-5 sessions).
      5. **flashcards**: 10 key concept flashcards (front/back).
      6. **slides**: Exactly 10 presentation slides.

      Output must be valid JSON matching the schema.
    `;

    const toolsSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        mindMap: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            children: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  children: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        children: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              name: { type: Type.STRING },
                              children: {
                                 type: Type.ARRAY,
                                 items: {
                                    type: Type.OBJECT, 
                                    properties: { name: { type: Type.STRING } }
                                 }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        quiz: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            }
          }
        },
        studyPlan: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING },
              topic: { type: Type.STRING },
              activities: { type: Type.ARRAY, items: { type: Type.STRING } },
              duration: { type: Type.STRING }
            }
          }
        },
        flashcards: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING },
              back: { type: Type.STRING }
            }
          }
        },
        slides: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              speakerNotes: { type: Type.STRING }
            }
          }
        }
      },
      required: ["summary", "mindMap", "quiz", "studyPlan", "flashcards", "slides"]
    };

    const toolsResult = await ai.models.generateContent({
      model: modelId,
      contents: { parts: [filePart, { text: toolsPrompt }] },
      config: { responseMimeType: "application/json", responseSchema: toolsSchema }
    });

    const toolsText = toolsResult.text;
    if (!toolsText) throw new Error("Failed to generate study tools JSON");
    const toolsData = JSON.parse(cleanJsonString(toolsText));

    // --- Step 2: Smart Notes (Text) ---
    onProgress(`Phase 2/3: Drafting Comprehensive Notes...`);
    
    const notesPrompt = `
      Create comprehensive, detailed SmartNotes in Markdown format based on the content. 
      
      STRICT FORMATTING RULES:
      1. Use headers (#, ##, ###) for structure.
      2. Use **bold** for key terms (do not use single asterisks).
      3. **MATH**: Use LaTeX for ALL mathematical expressions.
         - Inline: \\( a^2 + b^2 = c^2 \\)
         - Block: \\[ \\sum_{i=0}^n x_i \\]
      4. **Important**: Do NOT escape the backslashes for LaTeX in the final output (e.g. output \\( not \\\\(). The markdown parser needs single backslashes.
      5. The output should be in **${language}**.
      
      Do not wrap in JSON. Return pure Markdown.
    `;

    const notesResult = await ai.models.generateContent({
      model: modelId,
      contents: { parts: [filePart, { text: notesPrompt }] }
    });
    
    const notesText = notesResult.text || "# Error generating notes";

    // --- Step 3: Professional Report (Text) ---
    onProgress(`Phase 3/3: Finalizing Report...`);

    const reportPrompt = `
      Write a detailed professional report summarizing the findings, methodology, and key takeaways from the document.
      The output should be in **${language}**.
      Format: Markdown.
      Use LaTeX \\( ... \\) for any math.
      Do not wrap in JSON. Return pure Markdown.
    `;

    let reportText = "";
    try {
      const reportResult = await ai.models.generateContent({
        model: modelId,
        contents: { parts: [filePart, { text: reportPrompt }] }
      });
      reportText = reportResult.text || "# Error generating report";
    } catch (e) {
      console.warn("Report generation failed, skipping...", e);
      reportText = "## Report Generation Failed\nCould not generate the detailed report due to an API error.";
    }

    // Combine all results
    const finalContent: GeneratedContent = {
      ...toolsData,
      notes: notesText,
      report: reportText
    };

    return finalContent;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateAudioScript = async (text: string, language: Language): Promise<string> => {
  const ai = getAiClient();
  const prompt = `
    Convert the following summary into an engaging, conversational audio podcast script (text only).
    The script should have a Host and a Guest discussing the topic.
    Language: ${language}.
    
    Summary Context:
    ${text}
  `;
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: { parts: [{ text: prompt }] },
  });

  return response.text || "Failed to generate script.";
};

export const generateVideoScript = async (topic: string, language: Language): Promise<string> => {
  const ai = getAiClient();
  const prompt = `
    Act as a professional video producer. Create a detailed video script and storyboard outline for an educational video about: "${topic}".
    
    Language: ${language}.

    Format the output as a structured Markdown table with the following columns:
    | Scene | Time | Visual (Storyboard) | Audio (Script) |
    |-------|------|---------------------|----------------|
    
    Include an intro, key concepts, and a conclusion.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [{ text: prompt }] },
  });

  return response.text || "Failed to generate script.";
};

export const generateInfographicData = async (topic: string, language: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `
    Create a structured JSON for a visual MIND MAP diagram about "${topic}".
    Language: ${language}.
    
    STRICT CONSTRAINT: Keep all labels EXTREMELY SHORT (1-3 words max).
    The structure must be hierarchical:
    1. "centralTopic": The main title (1-3 words).
    2. "branches": An array of exactly 5 to 6 main branches (Level 1).
    3. Each branch has:
       - "label": Short text (1-3 words).
       - "children": An array of 2-3 sub-nodes (Level 2).
    4. Each sub-node (Level 2) has:
       - "label": Short text (1-3 words).
       - "children": An array of 1-2 keywords (Level 3) as strings.

    Output pure JSON only. No markdown formatting.
  `;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [{ text: prompt }] },
    config: { responseMimeType: "application/json" }
  });

  return response.text || "{}";
};

export const generateInfographic = async (topic: string, language: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `
    Create a high-quality, educational infographic image about: "${topic}".
    The style should be clean, modern, and vector-like. 
    Use a white background with a colorful palette.
    Include icons, shapes, and minimal text to explain the concept.
    Language: ${language} (if text appears).
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: prompt }] },
  });

  // Extract the image from parts
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data) {
      return part.inlineData.data;
    }
  }

  throw new Error("No image generated by the model.");
};
