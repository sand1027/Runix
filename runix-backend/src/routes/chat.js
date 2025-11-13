import express from 'express';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-test'
});

router.post('/ask', async (req, res) => {
  try {
    const { question, context } = req.body;
    
    const systemPrompt = `You are a friendly AI career coach helping users improve their job applications.

Context:
- Match Score: ${context.score}%
- ATS Score: ${context.atsScore}%
- Present Skills: ${context.presentSkills?.join(', ')}
- Missing Skills: ${context.missingSkills?.join(', ')}
- Role: ${context.roleType}
- Experience: ${context.requiredExperience}

Guidelines:
- Keep responses SHORT (2-3 sentences max)
- Be conversational and friendly
- NO markdown formatting (no **, ##, ###, bullets)
- Give specific, actionable advice
- Focus on what matters most
- Write like you're texting a friend`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question }
      ],
      max_tokens: 150,
      temperature: 0.7,
    });

    res.json({ 
      answer: completion.choices[0].message.content,
      usage: completion.usage
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
