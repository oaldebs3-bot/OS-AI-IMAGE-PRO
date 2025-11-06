import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio } from '../constants';

// Assume process.env.API_KEY is available
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
    const ai = getAiClient();
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        } else {
            throw new Error("No image was generated. The response may have been blocked.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the image.");
    }
};

export interface ImageData {
    data: string; // base64 encoded string without the data URI prefix
    mimeType: string;
}

export const editImage = async (prompt: string, image: ImageData): Promise<string> => {
    const ai = getAiClient();
    try {
        const imagePart = {
            inlineData: {
                data: image.data,
                mimeType: image.mimeType,
            },
        };
        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [imagePart, textPart],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        const imageResponsePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

        if (imageResponsePart && imageResponsePart.inlineData) {
            const base64ImageBytes = imageResponsePart.inlineData.data;
            const mimeType = imageResponsePart.inlineData.mimeType;
            return `data:${mimeType};base64,${base64ImageBytes}`;
        }
        
        throw new Error("No image was returned from the edit. The response may have been blocked.");

    } catch (error) {
        console.error("Error editing image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to edit image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while editing the image.");
    }
};
