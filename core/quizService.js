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
 * Generate 5 MCQ questions using Google Gemini REST API with Groq fallback.
 */
async function generateQuizWithGemini(condensedContext) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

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
      "correctAnswer": 0,
      "explanation": "Short 1-2 sentence explanation of why this answer is correct."
    }
  ]
}`;

  // 1. Try Gemini (gemini-flash-latest / gemini-flash-lite-latest)
  if (geminiKey) {
    try {
      const payload = JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json"
        }
      });

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload
      });

      if (response.ok) {
        const result = await response.json();
        const textContent = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textContent) {
          console.log('[QuizService] ✓ Quiz generated using Gemini (gemini-flash-latest)');
          return JSON.parse(textContent);
        }
      } else {
        const errText = await response.text();
        console.warn(`[QuizService] Gemini error (${response.status}): ${errText.substring(0, 100)} — falling back to Groq...`);
      }
    } catch (e) {
      console.warn(`[QuizService] Gemini failed: ${e.message} — falling back to Groq...`);
    }
  }

  // 2. Try Groq (openai/gpt-oss-120b or openai/gpt-oss-20b)
  if (groqKey) {
    try {
      let response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.4
        })
      });

      if (!response.ok) {
        response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${groqKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-20b',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
            temperature: 0.4
          })
        });
      }

      if (response.ok) {
        const d = await response.json();
        const content = d.choices?.[0]?.message?.content;
        if (content) {
          console.log('[QuizService] ✓ Quiz generated using Groq fallback');
          return JSON.parse(content);
        }
      }
    } catch (e) {
      console.warn(`[QuizService] Groq failed: ${e.message}`);
    }
  }

  // 3. Fallback: Local Quiz Template
  console.log('[QuizService] Generating offline fallback quiz template');
  const subjectName = condensedContext.subject || 'Study Session';
  return {
    quizTitle: `Review: ${subjectName}`,
    questions: [
      {
        id: 1,
        question: `What was the primary focus of your session on "${subjectName}"?`,
        options: [
          `Deep focus and comprehensive mastery of ${subjectName}`,
          "Passive browsing without specific target",
          "Surface-level review only",
          "Unrelated general tasks"
        ],
        correctAnswer: 0,
        explanation: `Great work dedicating focused deep work time to ${subjectName}.`
      },
      {
        id: 2,
        question: `Which active recall strategy will best reinforce the material you studied?`,
        options: [
          "Spaced repetition and self-testing",
          "Rereading the same text immediately",
          "Ignoring notes until exam day",
          "Highlighting without summarization"
        ],
        correctAnswer: 0,
        explanation: "Active recall and spaced repetition strengthen long-term memory retrieval pathways."
      },
      {
        id: 3,
        question: `What is the most effective next step to consolidate what you learned?`,
        options: [
          "Explain the core concept simply in your own words (Feynman Technique)",
          "Switch immediately to high-stimulation social media",
          "Skip taking notes or review",
          "Discard any questions you had during the session"
        ],
        correctAnswer: 0,
        explanation: "Teaching or explaining the concept in simple terms highlights gaps in comprehension."
      }
    ]
  };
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
