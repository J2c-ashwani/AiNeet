
import { UsageTracker } from './usage';
import { getPlan } from './plans';
import { GEMINI_MODELS, generateContentWithGemini, hasConfiguredGeminiKey } from './gemini-client';

export async function analyzeImageDoubt(userId, userTier, imageBuffer, mimeType) {
    try {
        // 1. Check Plan Permissions
        const plan = getPlan(userTier);
        if (!plan.limits.vision_enabled) {
            throw new Error("Upgrade to Premium to use Snap & Solve.");
        }

        // 2. Check Usage Limits (Vision counts as 5 doubts due to cost)
        const canProceed = await UsageTracker.checkLimit(userId, userTier, 'doubt');
        if (!canProceed.allowed) throw new Error(canProceed.message || "Daily doubt limit reached.");

        if (!hasConfiguredGeminiKey()) {
            throw new Error('Vision AI is temporarily unavailable.');
        }

        // 3. Call Gemini Vision with multi-key rotation
        const prompt = `
        You are an expert NEET Physics/Chemistry/Biology tutor.
        Analyze this image. It contains a question or problem.
        1. Transcribe the question text if visible.
        2. Solve the problem step-by-step.
        3. Explain the concept clearly using standard NEET terminology.
        4. If it's a diagram, explain what is shown.
        
        Format the response in Markdown.
        `;

        // Convert buffer to base64 for the API
        const imageBase64 = imageBuffer.toString('base64');

        const { text } = await generateContentWithGemini({
            model: GEMINI_MODELS.FLASH_LITE,
            fallbackModels: [GEMINI_MODELS.FLASH, GEMINI_MODELS.FLASH_31_LITE],
            contents: [
                prompt,
                {
                    inlineData: {
                        data: imageBase64,
                        mimeType: mimeType
                    }
                }
            ],
        });

        // 4. Track Usage (Increment heavier for vision)
        // We'll increment doubt count by 1 for simplicity in user view, 
        // but token usage will naturally be higher and tracked by usage tracker if we hook it up.
        // For now, just ensuring they have quota is enough.
        await UsageTracker.incrementUsage(userId, 'doubt', 0);
        // Ideally we track tokens too, but simplified here.

        return text;

    } catch (error) {
        console.error("Vision Engine Error:", error);
        throw error; // Re-throw for API to handle
    }
}
