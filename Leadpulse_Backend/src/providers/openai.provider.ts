import { Injectable } from '@nestjs/common';
import { openai } from '@/config';

@Injectable()
export class OpenAIProvider {
    async generateColdEmail(leadData: {
        storeName: string;
        ownerName?: string;
        niche: string;
        platform: string;
        hasActiveAds?: boolean;
        followerCount?: string;
    }): Promise<string> {
        const prompt = `
You are an expert copywriter for LeadPulse AI, a lead generation SaaS.
Write a short, punchy, highly personalized cold email.

Recipient: ${leadData.ownerName || 'Store Owner'} from ${leadData.storeName}
Platform: ${leadData.platform}
Niche: ${leadData.niche}
Followers: ${leadData.followerCount || 'N/A'}
Running Ads: ${leadData.hasActiveAds ? 'Yes' : 'No'}

Strategy:
- If running ads: Compliment their strategy, suggest AI optimization
- If not: Suggest scaling with AI-powered outreach

Tone: Professional but conversational, founder-to-founder
Length: Under 150 words
No subject line needed.
    `.trim();

        const response = await openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 300,
        });

        return response.choices[0]?.message?.content || 'Could not generate email.';
    }

    async enrichLeadData(leadData: any): Promise<any> {
        // Use OpenAI to enrich lead data with additional insights
        return leadData;
    }

    async generateCompletion(
        prompt: string,
        options: { temperature?: number; maxTokens?: number } = {},
    ): Promise<string> {
        const response = await openai.chat.completions.create({
            model: 'gpt-4-turbo-preview',
            messages: [{ role: 'user', content: prompt }],
            temperature: options.temperature || 0.7,
            max_tokens: options.maxTokens || 500,
        });

        return response.choices[0]?.message?.content || '';
    }
}
