import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Health / Status endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Online Hinglish -> Devanagari Transliteration Endpoint
app.post('/api/transliterate', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required.' });
    }

    // Try fast Google Input Tools HTTP API first (Zero Gemini API quota cost!)
    const tagRegex = /(\[\s*(?:\d{1,2}:\d{2}(?:\.\d+)?|pause\s*:\s*\d+(?:\.\d+)?s?)\s*\])/gi;
    const segments = text.split(tagRegex);

    try {
      const convertedParts = await Promise.all(
        segments.map(async (seg) => {
          if (!seg.trim() || tagRegex.test(seg)) return seg;

          // Split by lines so punctuation & line breaks stay intact
          const lines = seg.split('\n');
          const outLines = await Promise.all(
            lines.map(async (line) => {
              if (!line.trim()) return line;
              const url = `https://inputtools.google.com/request?text=${encodeURIComponent(
                line
              )}&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`;
              const response = await fetch(url);
              const data: any = await response.json();
              if (data?.[0] === 'SUCCESS' && Array.isArray(data?.[1])) {
                return data[1]
                  .map((item: any) => item?.[1]?.[0] || item?.[0] || '')
                  .join('');
              }
              return line;
            })
          );
          return outLines.join('\n');
        })
      );

      const finalDevanagari = convertedParts.join('');
      if (finalDevanagari.trim()) {
        return res.json({
          success: true,
          devanagariText: finalDevanagari,
          engine: 'google-input-tools',
        });
      }
    } catch (imeErr) {
      console.warn('Google Input Tools fallback to Gemini:', imeErr);
    }

    // Fallback to Gemini API if configured
    if (process.env.GEMINI_API_KEY) {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Transliterate the following Roman Hindi/Urdu (Hinglish) text into accurate Devanagari Hindi script. Do NOT translate the meaning into English; keep the exact Hindi/Urdu words in Devanagari script. Keep all bracketed timing tags like [00:05] or [pause: 2s] completely unchanged:\n\n${text}`,
      });
      const out = response.text?.trim();
      if (out) {
        return res.json({
          success: true,
          devanagariText: out,
          engine: 'gemini',
        });
      }
    }

    return res.status(503).json({ error: 'Online transliteration unavailable' });
  } catch (err: any) {
    console.error('Transliteration error:', err);
    return res.status(500).json({ error: err?.message || 'Transliteration failed' });
  }
});

// TTS Generation endpoint
app.post('/api/tts/generate', async (req, res) => {
  try {
    const {
      text,
      voiceName = 'Kore',
      style = 'Gentle, soothing Hindi/Urdu storytelling narration with warm, poetic cadence and natural pauses',
      model = 'gemini-3.8-flash-lite-tts',
    } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text prompt is required.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in environment secrets.',
        fallbackSuggested: true,
      });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const validVoiceNames = ['Kore', 'Puck', 'Fenrir', 'Zephyr', 'Charon'];
    const chosenVoice = validVoiceNames.includes(voiceName) ? voiceName : 'Kore';

    const chosenModel = model === 'gemini-3.8-flash-tts'
      ? 'gemini-3.8-flash-tts'
      : 'gemini-3.8-flash-lite-tts';

    const response = await ai.models.generateContent({
      model: chosenModel,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.trim(),
              speechMetadata: {
                style: style.trim(),
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: chosenVoice },
          },
        },
      },
    });

    const candidate = response.candidates?.[0];
    const audioPart = candidate?.content?.parts?.find(
      (part: any) => part.inlineData?.data
    );

    const base64Audio = audioPart?.inlineData?.data;

    if (!base64Audio) {
      console.warn('No audio data in Gemini response candidate:', JSON.stringify(candidate));
      return res.status(500).json({
        error: 'No audio returned by Gemini TTS. The model response did not contain audio payload.',
        fallbackSuggested: true,
      });
    }

    return res.json({
      success: true,
      audioBase64: base64Audio,
      mimeType: audioPart?.inlineData?.mimeType || 'audio/wav',
      voiceName: chosenVoice,
      model: chosenModel,
      text: text.trim(),
    });
  } catch (error: any) {
    console.error('Error generating speech with Gemini TTS:', error);
    const errorMessage = error?.message || 'Failed to generate voice';
    return res.status(500).json({
      error: errorMessage,
      fallbackSuggested: true,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
