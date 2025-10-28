import { NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

export async function POST(request) {
  try {
    const { emails, openaiKey } = await request.json();

    if (!openaiKey) {
      return NextResponse.json(
        { error: "OpenAI API key is required" },
        { status: 400 }
      );
    }

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json(
        { error: "No emails provided" },
        { status: 400 }
      );
    }

    const model = new ChatOpenAI({
      modelName: "gpt-4o",
      openAIApiKey: openaiKey,
      temperature: 0.3,
    });

    const promptTemplate = PromptTemplate.fromTemplate(`
You are an email classification expert. Classify the following email into ONE of these categories:

Categories:
- Important: Personal or work-related emails requiring immediate attention
- Promotions: Sales, discounts, and marketing campaigns
- Social: Social networks, friends, and family
- Marketing: Marketing, newsletters, and notifications
- Spam: Unwanted or unsolicited emails
- General: Default category if none of the above match

Email Details:
From: {from}
Subject: {subject}
Body: {body}

Respond with ONLY the category name (Important, Promotions, Social, Marketing, Spam, or General).
`);

    const classificationPromises = emails.map(async (email) => {
      try {
        const prompt = await promptTemplate.format({
          from: email.from,
          subject: email.subject,
          body: email.snippet || email.body || 'No content',
        });

        const response = await model.invoke(prompt);
        const category = response.content.trim();

        const validCategories = ['Important', 'Promotions', 'Social', 'Marketing', 'Spam', 'General'];
        const normalizedCategory = validCategories.find(
          cat => cat.toLowerCase() === category.toLowerCase()
        ) || 'General';

        return {
          ...email,
          category: normalizedCategory,
        };
      } catch (error) {
        console.error(`Error classifying email ${email.id}:`, error);
        return {
          ...email,
          category: 'General',
          error: 'Classification failed',
        };
      }
    });

    const classifiedEmails = await Promise.all(classificationPromises);

    return NextResponse.json({ 
      emails: classifiedEmails,
      success: true 
    });

  } catch (error) {
    console.error('Classification Error:', error);

    if (error.message?.includes('API key')) {
      return NextResponse.json(
        { error: "Invalid OpenAI API key" },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "Failed to classify emails: " + error.message },
      { status: 500 }
    );
  }
}