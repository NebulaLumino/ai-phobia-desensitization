import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "sk-build-time-dummy",
  baseURL: "https://api.deepseek.com/v1",
});

export async function POST(req: NextRequest) {
  try {
    const { action, phobia, fearLevel, hierarchyStep, userInput } = await req.json();

    if (action === "generateHierarchy") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are an AI phobia desensitization specialist. Create a graded exposure hierarchy for the user's specific phobia, following evidence-based systematic desensitization principles. Create 10 steps ranging from least anxiety-provoking to most anxiety-provoking. Rate each step on a SUDS scale (0-100). Format as a numbered list with brief descriptions and fear ratings.` },
          { role: "user", content: `I have a phobia of: ${phobia || "heights"}. My current fear level is: ${fearLevel || "7 out of 10"}. Generate a 10-step graded exposure hierarchy for me.` },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    if (action === "relaxationScript") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are an AI relaxation and desensitization coach. Generate a personalized relaxation script for practicing exposure to the user's phobia at their specific hierarchy step. Include: 1) A 2-minute progressive muscle relaxation intro, 2) Guided imagery of successfully handling the feared situation, 3) A coping statement to repeat. Write in second person.` },
          { role: "user", content: `Generate a relaxation script for practicing exposure to ${phobia || "my phobia"} at hierarchy step ${hierarchyStep || "3"} (SUDS level ${fearLevel || "30-40"}).` },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    if (action === "progressLog") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are an encouraging phobia desensitization coach. Based on the user's practice log, provide: 1) Positive reinforcement for what they accomplished, 2) Normalization of the anxiety they experienced, 3) One specific tip for their next practice session. Be warm and encouraging.` },
          { role: "user", content: userInput || `I just practiced exposure step for my phobia of ${phobia || "my fear"}. Here's my log: I felt anxious but did it anyway. My SUDS went from 70 to 50 by the end.` },
        ],
        temperature: 0.7,
        max_tokens: 600,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: unknown) {
    console.error("DeepSeek API error:", error);
    return NextResponse.json(
      { error: "Failed to generate content. Please try again." },
      { status: 500 }
    );
  }
}
