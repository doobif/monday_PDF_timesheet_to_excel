import { GoogleGenAI, Type } from "@google/genai";
import { Shift } from '../types';
import { getWeekNumber } from '../utils/dateUtils';
import { v4 as uuidv4 } from 'uuid';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface AIInput {
  type: 'pdf'; // Restricted to PDF only based on requirements
  content: string; // Base64 string for PDF
}

export interface ParsedData {
  shifts: Shift[];
  metadata: {
    phoneNumber: string;
    month: string;
  };
}

export const parseShiftsWithAI = async (input: AIInput): Promise<ParsedData> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const systemPrompt = `
      You are an expert data extraction AI. 
      Your task is to extract work shift information AND user metadata from the provided PDF timesheet.

      Rules for Metadata:
      - **Phone Number**: Look for a phone number (e.g., 054-1234567 or 0541234567).
      - **Report Month**: Look for the text describing the month/period near the title 'כרטיס עבודה חודשי'.
        - **CRITICAL**: Extract the text EXACTLY as it appears in the document (e.g., "משמרות נובמבר 2025").
        - **DO NOT** convert it to 'YYYY-MM'. Return the raw Hebrew string.
      
      Rules for Shifts:
      - Look for tabular data or lists containing dates and hours.
      - **Shift Type**: Extract the text EXACTLY as shown in the column (e.g., 'מהדורה מרכזית', 'רצועת בוקר', 'הפקה').
        - **DO NOT** map this to categories like 'Morning', 'Evening', or 'Other'.
        - **DO NOT** translate English to Hebrew or vice versa. Copy the text as-is.
      - **Date**: Extract the date and strictly format it as YYYY-MM-DD (this is required for sorting/calculations).
      - **Hours**: Extract the numeric value of hours.

      Return a JSON object with 'metadata' and 'shifts'.
    `;

    const contents = {
      parts: [
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: input.content
          }
        },
        {
          text: "Extract metadata (phone, exact month text) and all shift rows (exact type text). Return valid JSON."
        }
      ]
    };

    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            metadata: {
              type: Type.OBJECT,
              properties: {
                phoneNumber: { type: Type.STRING, description: "The user's phone number found in the doc" },
                month: { type: Type.STRING, description: "The exact text string of the month (e.g. 'משמרות נובמבר 2025')" }
              },
              required: ["phoneNumber", "month"]
            },
            shifts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING, description: "YYYY-MM-DD format" },
                  hours: { type: Type.NUMBER },
                  type: { type: Type.STRING, description: "The exact text of the shift type" },
                },
                required: ["date", "hours", "type"]
              }
            }
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || '{}');
    const rawShifts = rawData.shifts || [];
    const metadata = rawData.metadata || { phoneNumber: '', month: '' };

    // Post-process to add IDs and week numbers
    const processedShifts = rawShifts.map((item: any) => ({
      id: uuidv4(),
      date: item.date,
      type: item.type,
      hours: item.hours,
      weekNumber: getWeekNumber(item.date)
    }));

    return {
      shifts: processedShifts,
      metadata: {
        phoneNumber: metadata.phoneNumber || '',
        month: metadata.month || ''
      }
    };

  } catch (error) {
    console.error("Error parsing shifts with AI:", error);
    throw new Error("Failed to parse document.");
  }
};