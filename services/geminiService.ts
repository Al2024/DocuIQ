
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTIONS } from "../constants";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeDocument = async (
  base64Data: string, 
  projectConventions: { naming: string; numbering: string },
  mimeType: string = 'application/pdf'
) => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        },
        {
          text: `Analyze this document. 
          IMPORTANT: The project naming convention is "${projectConventions.naming}" and the numbering rules are: "${projectConventions.numbering}". 
          
          Extract the following fields: Document Number, Drawing Number (if applicable), Current Revision, Last Issued Date, and Document Title. 
          If any field is missing, return 'N/A'.`
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          docNumber: { type: Type.STRING },
          drawingNumber: { type: Type.STRING },
          revision: { type: Type.STRING },
          lastIssued: { type: Type.STRING },
          title: { type: Type.STRING },
        },
        required: ["docNumber", "drawingNumber", "revision", "lastIssued", "title"],
      },
    },
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse document analysis", e);
    return null;
  }
};

export const startDocumentChat = (
  history: { role: 'user' | 'model', parts: { text: string }[] }[],
  projectContext?: string
) => {
  const ai = getAIClient();
  const systemInstruction = projectContext 
    ? `${SYSTEM_INSTRUCTIONS}\n\nCURRENT PROJECT CONTEXT:\n${projectContext}`
    : SYSTEM_INSTRUCTIONS;

  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: systemInstruction,
    },
  });
};
