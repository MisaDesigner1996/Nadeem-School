import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const NADEEN_HANDBOOK_CHUNKS = [
  {
    id: 'HB-01',
    title: 'Dilmunia Campus Hours & Drop-off',
    text: 'Gates open at 7:15 AM. Registration begins at 7:45 AM sharp. Primary dismissal is at 2:15 PM (Sun–Thu) and Secondary dismissal is at 2:45 PM. After-school Nadeen Join activities run until 3:45 PM.',
  },
  {
    id: 'HB-02',
    title: 'Uniform & House Kit Policy',
    text: 'Students wear the forest-green Nadeen polo with dark charcoal shorts, trousers, or skort and plain black shoes. On PE and House Days, students wear their assigned House jersey (Dilmun Gold, Muharraq Emerald, Saar Crimson, or Awal Cobalt).',
  },
  {
    id: 'HB-03',
    title: 'Nadeen Pay & Nut-Free Cafeteria',
    text: 'Nadeen School is strictly nut-free and sesame-free. Lunches are purchased cashlessly via Nadeen Pay using parent top-ups. Daily consumption logs are visible to parents inside Vault.',
  },
  {
    id: 'HB-04',
    title: 'Term Dates 2026–2027',
    text: 'Term 2 begins January 10, 2027. Mid-term break runs February 14–18, 2027. Spirit Week takes place the first week of March 2027. Term 2 concludes March 25, 2027.',
  },
  {
    id: 'HB-05',
    title: 'Digital Citizenship & Photo Privacy',
    text: 'Student photos and videos posted inside Nadeen Pack remain strictly inside the closed school community unless flagged by a Super Admin for public Meta/Nadeen Life sharing with verified parental media consent.',
  },
];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. AI Caption & Tone Coach + English-to-Arabic translation
  app.post('/api/ai/coach', async (req, res) => {
    try {
      const draft = String(req.body?.draft || '').trim();
      const targetLanguage = String(req.body?.targetLanguage || 'Arabic');
      if (!draft) {
        return res.status(400).json({ error: 'Please enter a draft message first.' });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API key is not configured in Settings > Secrets.',
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze this student school-community post draft for Nadeen Wolf (an international K-12 school in Bahrain).
Draft: """${draft}"""
Target translation language: ${targetLanguage}

Evaluate:
1. respectfulTonePercent (0-100)
2. toneSummary (short 3-6 word description, e.g. "Respectful and Collaborative")
3. privacyCheckPercent (0-100; deduct if personal phone numbers, home addresses, full student IDs/CPR, or private family details appear)
4. privacySummary (short phrase, e.g. "Contains no private details")
5. constructiveTip (1 concise sentence to improve clarity or kindness)
6. revisedDraft (a polished version keeping the student's authentic voice)
7. translation (natural, accurate translation into ${targetLanguage}, preserving hashtags)`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              respectfulTonePercent: { type: Type.INTEGER },
              toneSummary: { type: Type.STRING },
              privacyCheckPercent: { type: Type.INTEGER },
              privacySummary: { type: Type.STRING },
              constructiveTip: { type: Type.STRING },
              revisedDraft: { type: Type.STRING },
              translation: { type: Type.STRING },
            },
            required: [
              'respectfulTonePercent',
              'toneSummary',
              'privacyCheckPercent',
              'privacySummary',
              'constructiveTip',
              'revisedDraft',
              'translation',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to analyze draft.';
      return res.status(500).json({ error: message });
    }
  });

  // 2. Smart AI Moderation & Pre-Publish Filter (used in Post Composer & Nadeen Lab Moderation Sandbox)
  app.post('/api/ai/moderate', async (req, res) => {
    try {
      const content = String(req.body?.content || '').trim();
      const context = String(req.body?.context || 'pack_post');
      if (!content) {
        return res.status(400).json({ error: 'Content is required for moderation check.' });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API key is not configured in Settings > Secrets.',
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are the Nadeen Wolf AI Safety & Community Filter for a school app in Bahrain.
Context: ${context}
Submitted text: """${content}"""

Classify whether the text should be:
- "approved" (safe, respectful, no personal data leak, appropriate for school community)
- "flagged_review" (borderline sarcasm, exclusion/bullying risk, unverified rumors, potential privacy leak, or needs Social/Student Admin review; note false positives clearly for educational feedback)
- "blocked" (severe profanity, harassment, hate speech, or dangerous content)

Provide:
- decision: "approved" | "flagged_review" | "blocked"
- confidence: integer 0-100
- triggeredSignals: array of short rule labels (empty if approved)
- explanation: 1-2 clear sentences explaining why it was approved or flagged (including false-positive nuance if harmless slang triggered a check)
- censoredText: text with any vulgar/inappropriate words replaced by asterisks (keep clean text unchanged)`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              decision: { type: Type.STRING },
              confidence: { type: Type.INTEGER },
              triggeredSignals: { type: Type.ARRAY, items: { type: Type.STRING } },
              explanation: { type: Type.STRING },
              censoredText: { type: Type.STRING },
            },
            required: ['decision', 'confidence', 'triggeredSignals', 'explanation', 'censoredText'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Moderation check failed.';
      return res.status(500).json({ error: message });
    }
  });

  // 3. Inline English <-> Arabic Translation (Chat & Feed)
  app.post('/api/ai/translate', async (req, res) => {
    try {
      const text = String(req.body?.text || '').trim();
      const targetLanguage = String(req.body?.targetLanguage || 'Arabic');
      if (!text) {
        return res.status(400).json({ error: 'Text is required for translation.' });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API key is not configured in Settings > Secrets.',
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Translate the following school communication cleanly and naturally into ${targetLanguage}. Return only the translated text with no extra commentary:\n\n${text}`,
      });

      return res.json({ translation: (response.text ?? '').trim() });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Translation failed.';
      return res.status(500).json({ error: message });
    }
  });

  // 4. School Knowledge Assistant (RAG strictly grounded on Nadeen Handbook)
  app.post('/api/ai/knowledge', async (req, res) => {
    try {
      const question = String(req.body?.question || '').trim();
      if (!question) {
        return res.status(400).json({ error: 'Please ask a question.' });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API key is not configured in Settings > Secrets.',
        });
      }

      const handbookContext = NADEEN_HANDBOOK_CHUNKS.map(
        (c) => `[${c.id}] ${c.title}: ${c.text}`
      ).join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are the Nadeen Lab School Knowledge Assistant. You MUST answer ONLY using the verified Nadeen School Handbook excerpts below.
If the answer is not in the excerpts, set grounded=false and explicitly explain that the information is missing from the verified handbook so you will not guess or hallucinate.

Verified Handbook Excerpts:
${handbookContext}

Student Question: """${question}"""`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
              grounded: { type: Type.BOOLEAN },
              citedIds: { type: Type.ARRAY, items: { type: Type.STRING } },
              hallucinationLesson: { type: Type.STRING },
            },
            required: ['answer', 'grounded', 'citedIds', 'hallucinationLesson'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        ...parsed,
        sources: NADEEN_HANDBOOK_CHUNKS.filter((c) => parsed.citedIds?.includes(c.id)),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Knowledge query failed.';
      return res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nadeen Wolf server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
