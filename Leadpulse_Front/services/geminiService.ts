import { GoogleGenAI } from "@google/genai";
import { Lead } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateColdEmail = async (lead: Lead, senderName: string = "Alex"): Promise<string> => {
  try {
    const prompt = `
      You are an expert copywriter for a high-end e-commerce SaaS called LeadPulse AI.
      Write a short, punchy, and highly personalized cold email to a prospect.
      
      Sender: ${senderName} from LeadPulse AI.
      Recipient: ${lead.ownerName}, owner of ${lead.storeName}.
      
      **Scraped Intelligence:**
      - Niche: ${lead.niche}
      - Platform: ${lead.platform}
      - Socials: ${lead.followerCount} followers on IG.
      - Ads Status: ${lead.hasActiveAds ? "They ARE currently running Facebook Ads." : "They are NOT currently running ads."}
      
      **Strategy:**
      - If they run ads: Compliment their creative strategy but mention how AI can lower their CPA.
      - If they don't run ads: Ask if they are relying solely on organic (${lead.engagementRate} engagement) and suggest scaling with paid + AI.
      
      Goal: Get them to reply to see a demo of how we can increase their LTV by 30% using AI.
      
      Tone: Professional but conversational, confident, not salesy. Like a founder talking to a founder.
      Constraints: Under 150 words. No subject line needed, just body.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate email. Please try again.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);

    // Check for quota exceeded error
    if (error?.message?.includes('quota') || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      // Extract retry time if available
      const retryMatch = error.message.match(/retry in ([\d.]+)s/i);
      const retryTime = retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : 30;

      throw new Error(
        `⏱️ Gemini API quota exceeded. Please wait ${retryTime} seconds and try again. ` +
        `Free tier allows 5 requests per minute. Consider upgrading your API plan for higher limits.`
      );
    }

    // Check for API key error
    if (error?.message?.includes('API key') || error?.message?.includes('authentication')) {
      throw new Error('🔑 Invalid API key. Please check your Gemini API configuration.');
    }

    // Generic error
    throw new Error(`❌ Failed to generate email: ${error?.message || 'Unknown error'}. Please try again.`);
  }
};