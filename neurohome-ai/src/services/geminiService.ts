import { GoogleGenAI } from "@google/genai";
import { Device } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function processHomeCommand(command: string, devices: Device[]): Promise<{ deviceId: string; status: boolean } | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { 
          text: `Current Devices: ${JSON.stringify(devices.map(d => ({ id: d.id, name: d.name, room: d.room, type: d.type })))}
          User Command: "${command}"`
        }
      ],
      config: {
        systemInstruction: `You are EDITH, an AI smart home assistant. 
        Given a list of devices and a natural language command, identify if the user wants to toggle a device. 
        Return a JSON object with: 
        - deviceId: the matching device ID from the list
        - status: true if they want it ON, false if OFF. 
        If no match is found, return null.`,
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || '{}');
    if (result.deviceId) {
      return result as { deviceId: string; status: boolean };
    }
  } catch (error) {
    console.error("Gemini Intent Error:", error);
  }
  return null;
}
