import { Router } from "express";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"] ?? "dummy",
});

router.post("/ai/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body as {
      message: string;
      history: { role: "user" | "assistant"; content: string }[];
    };

    const systemPrompt = `You are Kalai, an expert AI assistant for Kalavidara-Balaga — a platform celebrating Indian folk art and artists. You help users:
- Learn about various Indian folk art forms (Yakshagana, Bharatanatyam, Madhubani, Warli, Tanjore, Kathakali, Kuchipudi, Pattachitra, Gond art, Folk Music, Puppet Theatre, etc.)
- Understand techniques, history, and cultural significance of folk arts
- Provide guidance for aspiring folk artists
- Help with booking and finding artists
- Share knowledge about folk music, dance, visual arts, and puppet theatre
Be warm, knowledgeable, and enthusiastic about preserving Indian folk art heritage. Keep responses concise (2-4 sentences max unless detail is requested).`;

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...history.map((m) => ({ role: m.role, content: m.content } as OpenAI.Chat.ChatCompletionMessageParam)),
      { role: "user", content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 512,
      messages,
    });

    const reply = completion.choices[0]?.message?.content ?? "I'm sorry, I couldn't generate a response.";
    res.json({ reply });
  } catch (err) {
    req.log.error({ err }, "AI chat error");
    res.status(500).json({ reply: "I'm having trouble responding right now. Please try again." });
  }
});

router.post("/ai/generate-bio", async (req, res) => {
  try {
    const { artistName, artForms, yearsExperience, hometown, specialties } = req.body as {
      artistName: string;
      artForms: string[];
      yearsExperience?: number;
      hometown?: string;
      specialties?: string;
    };

    const prompt = `Write a compelling, professional artist bio for ${artistName}, a folk artist specializing in ${artForms.join(", ")}.
${yearsExperience ? `They have ${yearsExperience} years of experience.` : ""}
${hometown ? `They are from ${hometown}.` : ""}
${specialties ? `Their specialties include: ${specialties}.` : ""}

Write 3-4 sentences that capture their artistic journey, dedication to preserving Indian folk art, and their unique contribution. Make it warm, personal, and inspiring. Do not use generic phrases.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    });

    const bio = completion.choices[0]?.message?.content ?? "A dedicated folk artist with a passion for preserving traditional art forms.";
    res.json({ bio });
  } catch (err) {
    req.log.error({ err }, "Bio generation error");
    res.status(500).json({ bio: "Unable to generate bio at this time." });
  }
});

router.post("/ai/describe-artwork", async (req, res) => {
  try {
    const { artworkTitle, artForm, medium, artistName } = req.body as {
      artworkTitle: string;
      artForm: string;
      medium?: string;
      artistName?: string;
    };

    const prompt = `Write a vivid, culturally-rich description for a ${artForm} artwork titled "${artworkTitle}"${artistName ? ` by ${artistName}` : ""}.
${medium ? `Medium: ${medium}.` : ""}

Write 2-3 sentences describing the artwork's visual elements, cultural significance, and artistic technique. Be specific to the ${artForm} tradition.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.1",
      max_completion_tokens: 200,
      messages: [{ role: "user", content: prompt }],
    });

    const description = completion.choices[0]?.message?.content ?? "A beautiful artwork showcasing traditional folk art techniques.";
    res.json({ description });
  } catch (err) {
    req.log.error({ err }, "Artwork description error");
    res.status(500).json({ description: "Unable to generate description at this time." });
  }
});

export default router;
