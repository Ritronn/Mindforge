/**
 * MindForge — AI Post-Session Quiz Service
 * Powered by Google Gemini 2.5 Flash & ElevenLabs TTS
 */

const https = require('https');

// Default ElevenLabs Premade Voice ID ("Alice - Clear, Engaging Educator")
const DEFAULT_VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';

/**
 * Condense and deduplicate session activities into clean, high-signal topic bullet points.
 * Prevents large context windows and avoids token waste.
 */
function condenseSessionTopics(activities = [], sessionMeta = {}) {
  const ignoredDomains = [
    'localhost', '127.0.0.1', 'chrome://', 'edge://', 'about:',
    'discord.com', 'spotify.com', 'netflix.com', 'youtube.com/feed',
    'web.whatsapp.com', 'mail.google.com', 'accounts.google.com'
  ];

  const seenTitles = new Set();
  const educationalTopics = [];

  if (Array.isArray(activities)) {
    for (const act of activities) {
      const title = (act.title || act.windowTitle || act.page_title || '').trim();
      const url = (act.url || '').toLowerCase();
      const app = (act.app || act.appName || '').trim();

      // Check if domain is ignored
      const isIgnored = ignoredDomains.some(d => url.includes(d));
      if (isIgnored || !title || title.length < 4) continue;

      // Clean generic browser suffixes
      const cleanTitle = title
        .replace(/ - Google Chrome$/i, '')
        .replace(/ - Brave$/i, '')
        .replace(/ - Microsoft​ Edge$/i, '')
        .replace(/ - YouTube$/i, '')
        .replace(/ \| Coursera$/i, '')
        .replace(/ \| Udemy$/i, '')
        .replace(/ - Wikipedia$/i, '')
        .replace(/ - Stack Overflow$/i, '')
        .trim();

      if (cleanTitle && !seenTitles.has(cleanTitle.toLowerCase())) {
        seenTitles.add(cleanTitle.toLowerCase());
        educationalTopics.push({
          title: cleanTitle,
          app: app || 'Browser',
          durationMinutes: Math.round((act.durationSeconds || act.duration || 60) / 60)
        });
      }
    }
  }

  // Fallback / Session Metadata enrichment
  const sessionTag = sessionMeta.tag || sessionMeta.category || sessionMeta.subject || '';
  const sessionNotes = sessionMeta.notes || sessionMeta.goal || '';

  return {
    subject: sessionTag || 'General Study & Deep Work',
    goal: sessionNotes,
    topics: educationalTopics.slice(0, 15) // Max 15 unique high-relevance items
  };
}

/**
 * Generate 5 MCQ questions using Google Gemini REST API.
 */
async function generateQuizWithGemini(condensedContext) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in .env');
  }

  const prompt = `You are MindForge AI Study Tutor. The user just finished a deep work study session.
Here is the condensed list of topics, subjects, and materials they studied during this session:
- Primary Subject/Goal: ${condensedContext.subject} ${condensedContext.goal ? `(${condensedContext.goal})` : ''}
- Topics / Pages Studied:
${condensedContext.topics.length > 0 ? condensedContext.topics.map(t => `  • "${t.title}" (via ${t.app})`).join('\n') : '  • General concepts in ' + condensedContext.subject}

Generate exactly 5 challenging, educational, multiple-choice questions (MCQs) based STRICTLY on what the user studied.
Return a valid JSON object matching this schema:
{
  "quizTitle": "Post-Session Review: ${condensedContext.subject}",
  "questions": [
    {
      "id": 1,
      "question": "Clear, direct question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0, // 0-indexed integer (0 for A, 1 for B, 2 for C, 3 for D)
      "explanation": "Short 1-2 sentence explanation of why this answer is correct."
    }
  ]
}`;

  const payload = JSON.stringify({
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: "application/json"
    }
  });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('[QuizService] Gemini API error:', response.status, errText);
    throw new Error(`Gemini API failed: ${response.status} ${errText}`);
  }

  const result = await response.json();
  const textContent = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textContent) {
    throw new Error('No content returned from Gemini API');
  }

  const parsedQuiz = JSON.parse(textContent);
  return parsedQuiz;
}

/**
 * Convert character-level alignment from ElevenLabs to word-level timestamps for TalkingHead.
 */
function parseElevenLabsAlignment(text, alignment) {
  if (!alignment || !alignment.characters || !alignment.character_start_times_seconds) {
    const rawWords = text.split(/\s+/).filter(Boolean);
    const avgDuration = 300;
    return {
      words: rawWords,
      wtimes: rawWords.map((_, i) => i * avgDuration),
      wdurations: rawWords.map(() => avgDuration)
    };
  }

  const { characters, character_start_times_seconds, character_end_times_seconds } = alignment;
  const words = [];
  const wtimes = [];
  const wdurations = [];

  let currentWord = '';
  let wordStartTime = null;
  let wordEndTime = null;

  for (let i = 0; i < characters.length; i++) {
    const char = characters[i];
    const startTimeMs = Math.round((character_start_times_seconds[i] || 0) * 1000);
    const endTimeMs = Math.round((character_end_times_seconds[i] || 0) * 1000);

    if (/\s/.test(char)) {
      if (currentWord.length > 0) {
        words.push(currentWord);
        wtimes.push(wordStartTime !== null ? wordStartTime : 0);
        wdurations.push(Math.max(50, (wordEndTime || startTimeMs) - (wordStartTime || 0)));
        currentWord = '';
        wordStartTime = null;
        wordEndTime = null;
      }
    } else {
      if (wordStartTime === null) {
        wordStartTime = startTimeMs;
      }
      wordEndTime = endTimeMs;
      currentWord += char;
    }
  }

  if (currentWord.length > 0) {
    words.push(currentWord);
    wtimes.push(wordStartTime !== null ? wordStartTime : 0);
    wdurations.push(Math.max(50, (wordEndTime || wordStartTime) - (wordStartTime || 0)));
  }

  return { words, wtimes, wdurations };
}

/**
 * Synthesize speech via ElevenLabs TTS.
 * Uses premade voice ID (e.g. Alice: 'Xb7hH8MSUJpSbSDYk0k2') to ensure free-tier compatibility.
 */
async function synthesizeWithTimestamps(text, voiceId = DEFAULT_VOICE_ID) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY is not configured in .env');
  }

  // Clean and prepare spoken text
  const cleanText = text
    .replace(/[#*`_~]/g, '') // remove markdown artifacts
    .replace(/\s+/g, ' ')
    .trim();

  // Try requested voiceId or fallback to Alice (premade)
  const targetVoice = (voiceId && voiceId !== '21m00Tcm4TlvDq8ikWAM') ? voiceId : DEFAULT_VOICE_ID;
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${targetVoice}`;

  const payload = JSON.stringify({
    text: cleanText,
    model_id: 'eleven_multilingual_v2',
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75
    }
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      'Accept': 'audio/mpeg'
    },
    body: payload
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('[QuizService] ElevenLabs API error:', response.status, errText);
    throw new Error(`ElevenLabs TTS failed: ${response.status} ${errText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const audioBase64 = Buffer.from(arrayBuffer).toString('base64');

  const rawWords = cleanText.split(/\s+/).filter(Boolean);
  const avgDuration = 300;

  return {
    audioBase64,
    words: rawWords,
    wtimes: rawWords.map((_, i) => i * avgDuration),
    wdurations: rawWords.map(() => avgDuration)
  };
}

module.exports = {
  condenseSessionTopics,
  generateQuizWithGemini,
  synthesizeWithTimestamps
};
