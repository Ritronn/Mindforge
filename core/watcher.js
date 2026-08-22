const { execFileSync, exec, execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const session = require('./session');

// ═══════════════════════════════════════════════════════════════════
// 3-STATE APP CLASSIFICATION DATABASE
// ═══════════════════════════════════════════════════════════════════

const CATEGORIES = {
  // ─── PRODUCTIVE: IDEs, Terminals, Office, Design, Dev Tools ───
  'code': 'productive',
  'visual studio code': 'productive',
  'cursor': 'productive',
  'windsurf': 'productive',
  'zed': 'productive',
  'webstorm': 'productive',
  'webstorm64': 'productive',
  'pycharm': 'productive',
  'pycharm64': 'productive',
  'intellij': 'productive',
  'idea64': 'productive',
  'rider': 'productive',
  'rider64': 'productive',
  'clion': 'productive',
  'clion64': 'productive',
  'goland': 'productive',
  'goland64': 'productive',
  'datagrip': 'productive',
  'datagrip64': 'productive',
  'phpstorm': 'productive',
  'phpstorm64': 'productive',
  'devenv': 'productive', // Visual Studio
  'android studio': 'productive',
  'studio64': 'productive',
  'sublime_text': 'productive',
  'sublime text': 'productive',
  'notepad++': 'productive',
  'atom': 'productive',
  'brackets': 'productive',
  'vim': 'productive',
  'nvim': 'productive',
  'emacs': 'productive',

  // Terminals
  'terminal': 'productive',
  'windows terminal': 'productive',
  'windowsterminal': 'productive',
  'powershell': 'productive',
  'pwsh': 'productive',
  'cmd': 'productive',
  'conemu64': 'productive',
  'conemu': 'productive',
  'mintty': 'productive',
  'hyper': 'productive',
  'alacritty': 'productive',
  'wezterm-gui': 'productive',
  'iterm': 'productive',
  'iterm2': 'productive',

  // Office & Productivity
  'winword': 'productive',
  'word': 'productive',
  'excel': 'productive',
  'powerpnt': 'productive',
  'powerpoint': 'productive',
  'onenote': 'productive',
  'outlook': 'productive',
  'mspub': 'productive',
  'visio': 'productive',
  'msaccess': 'productive',
  'wps': 'productive',
  'wpp': 'productive',
  'et': 'productive',
  'soffice': 'productive',
  'notion': 'productive',
  'obsidian': 'productive',
  'logseq': 'productive',

  // Design & Creative
  'figma': 'productive',
  'figmabeta': 'productive',
  'illustrator': 'productive',
  'photoshop': 'productive',
  'afterfx': 'productive',
  'premiere pro': 'productive',
  'blender': 'productive',
  'inkscape': 'productive',
  'gimp-2.10': 'productive',
  'gimp': 'productive',

  // Dev Tools
  'docker desktop': 'productive',
  'postman': 'productive',
  'insomnia': 'productive',
  'gitkraken': 'productive',
  'sourcetree': 'productive',

  // Work Communication
  'teams': 'productive',
  'ms-teams': 'productive',
  'zoom': 'productive',

  // MindForge
  'electron': 'productive',
  'mindforge': 'productive',
  'antigravity': 'productive',

  // ─── BROWSER (classified by Chrome extension) ───
  'chrome': 'browser',
  'google chrome': 'browser',
  'firefox': 'browser',
  'safari': 'browser',
  'edge': 'browser',
  'msedge': 'browser',
  'microsoft edge': 'browser',
  'brave': 'browser',
  'opera': 'browser',
  'vivaldi': 'browser',
  'arc': 'browser',

  // ─── DISTRACTIVE: Games, Launchers, Social Media, Entertainment ───
  // Game Launchers
  'steam': 'distraction',
  'steamwebhelper': 'distraction',
  'epicgameslauncher': 'distraction',
  'epicwebhelper': 'distraction',
  'riotclientservices': 'distraction',
  'riotclientux': 'distraction',
  'riotclientcrashhandler': 'distraction',
  'battle.net': 'distraction',
  'galaxyclient': 'distraction',
  'ubisoftconnect': 'distraction',
  'upc': 'distraction',
  'uplaywebcore': 'distraction',
  'eadesktop': 'distraction',
  'eabackgroundservice': 'distraction',
  'origin': 'distraction',

  // Major Games — Riot
  'valorant-win64-shipping': 'distraction',
  'valorant': 'distraction',
  'leagueclient': 'distraction',
  'league of legends': 'distraction',
  'leagueclientux': 'distraction',

  // Valve / Steam Games
  'cs2': 'distraction',
  'csgo': 'distraction',
  'dota2': 'distraction',
  'left4dead2': 'distraction',
  'hl2': 'distraction',
  'tf2': 'distraction',
  'portal2': 'distraction',

  // Epic
  'fortniteclient-win64-shipping': 'distraction',
  'fortnitelauncher': 'distraction',

  // Blizzard
  'overwatch': 'distraction',
  'wow': 'distraction',
  'worldofwarcraft': 'distraction',
  'hearthstone': 'distraction',
  'diablo iv': 'distraction',
  'diablo iii': 'distraction',
  'starcraft ii': 'distraction',

  // Roblox
  'robloxplayerbeta': 'distraction',
  'robloxstudiobeta': 'distraction',
  'roblox': 'distraction',

  // Minecraft
  'minecraft': 'distraction',
  'minecraftlauncher': 'distraction',
  'minecraft.windows': 'distraction',

  // Rockstar
  'gta5': 'distraction',
  'gtav': 'distraction',
  'playgtav': 'distraction',
  'rdr2': 'distraction',
  'socialclubhelper': 'distraction',

  // EA
  'fifa': 'distraction',
  'fc24': 'distraction',
  'fc25': 'distraction',
  'r5apex': 'distraction', // Apex Legends
  'apex legends': 'distraction',

  // Ubisoft
  'acodyssey': 'distraction',
  'acvalhalla': 'distraction',
  'acmirage': 'distraction',
  'r6-siege': 'distraction',
  'rainbowsix': 'distraction',

  // Other Major Games
  'genshinimpact': 'distraction',
  'zenlesszonezero': 'distraction',
  'honkaistarrail': 'distraction',
  'cyberpunk2077': 'distraction',
  'eldenring': 'distraction',
  'palworld-win64-shipping': 'distraction',
  'lethal company': 'distraction',
  'amongus': 'distraction',
  'fallguys_client_game': 'distraction',
  'phasmophobiagame': 'distraction',
  'deadbydaylight-win64-shipping': 'distraction',
  'pubg': 'distraction',
  'tslgame': 'distraction',
  'warframe': 'distraction',
  'warframe.x64': 'distraction',
  'pathofexile': 'distraction',
  'pathofexile_x64': 'distraction',
  'destiny2': 'distraction',
  'terraria': 'distraction',
  'stardewvalley': 'distraction',
  'celeste': 'distraction',
  'hollowknight': 'distraction',
  'sekiro': 'distraction',
  'darksouliii': 'distraction',
  'rocketleague': 'distraction',
  'tekken 8': 'distraction',

  // Social Media & Messaging
  'discord': 'distraction',
  'discordptb': 'distraction',
  'discordcanary': 'distraction',
  'whatsapp': 'distraction',
  'telegram': 'distraction',
  'messenger': 'distraction',
  'slack': 'distraction',
  'signal': 'distraction',
  'skype': 'distraction',
  'instagram': 'distraction',
  'twitter': 'distraction',
  'tiktok': 'distraction',

  // Streaming & Entertainment
  'spotify': 'distraction',
  'netflix': 'distraction',
  'vlc': 'distraction',
  'mpc-hc64': 'distraction',
  'mpc-hc': 'distraction',
  'potplayer': 'distraction',
  'potplayermini64': 'distraction',
  'twitch': 'distraction',

  // Casual & UWP Windows Games
  'solitaire': 'distraction',
  'solitairecollection': 'distraction',
  'microsoft.microsoftsolitairecollection': 'distraction',
  'microsoft solitaire': 'distraction',
  'spider solitaire': 'distraction',
  'freecell': 'distraction',
  'pyramid solitaire': 'distraction',
  'tripeaks': 'distraction',
  'minesweeper': 'distraction',
  'mahjong': 'distraction',
  'sudoku': 'distraction',
  'candy crush': 'distraction',
  'candycrush': 'distraction',
  'chess': 'distraction',
  'pinball': 'distraction',
  'poker': 'distraction',
  'blackjack': 'distraction',
  'asphalt': 'distraction',
  'subway surfers': 'distraction',
  'wordle': 'distraction',
  'crossword': 'distraction',

  // Xbox / Gaming Overlay
  'xbox': 'distraction',
  'xboxapp': 'distraction',
  'xboxgamebar': 'distraction',
  'geforceexperience': 'distraction',
  'geforcenow': 'distraction',
};

// Game engine binary patterns (for unknown executables)
const GAME_EXE_PATTERNS = [
  /.*-win64-shipping$/i,
  /.*-win32-shipping$/i,
  /.*-wingdk-shipping$/i,
  /.*unrealclient.*$/i,
  /.*unitycrashandler.*$/i,
];

// Game installation directory patterns
const GAME_DIR_PATTERNS = [
  /steam[\\/]steamapps[\\/]common/i,
  /epic games/i,
  /riot games/i,
  /rockstar games/i,
  /ubisoft/i,
  /electronic arts/i,
  /blizzard/i,
  /gog galaxy[\\/]games/i,
  /battle\.net/i,
  /xbox games/i,
];

// ═══════════════════════════════════════════════════════════════════
// TITLE-BASED GAME/DISTRACTION KEYWORDS
// Catches games running under generic process names (e.g. Google
// Play Games uses "client", "Service", "crosvm" as process names)
// ═══════════════════════════════════════════════════════════════════
const GAME_TITLE_KEYWORDS = [
  'play games', 'google play games',
  'bouncemasters', 'penguin games',
  'subway surfers', 'candy crush', 'angry birds',
  'clash of clans', 'clash royale', 'brawl stars',
  'pubg mobile', 'call of duty mobile', 'cod mobile',
  'free fire', 'garena', 'mobile legends',
  'genshin impact', 'honkai',
  'asphalt', 'temple run', 'fruit ninja',
  'among us', 'stumble guys', 'fall guys',
  'roblox', 'minecraft',
  'wordle', 'crossword', 'sudoku',
  'solitaire', 'mahjong', 'chess',
  'poker', 'blackjack',
];

// Generic process names used by Android subsystem / emulators
// These need title-based classification instead of process name
const ANDROID_SUBSYSTEM_PROCESSES = [
  'client', 'service', 'crosvm', 'vmcompute',
  'wslhost', 'vmmem', 'qemu-system',
  'noxvmhandle', 'bluestacks', 'ldplayer',
  'memu', 'gameloop',
];

// Critical system and essential tools that should NEVER be killed
const SYSTEM_SAFE_PROCESSES = [
  'explorer', 'taskmgr', 'dwm', 'csrss', 'smss', 'lsass', 'winlogon',
  'services', 'svchost', 'system', 'idle', 'conhost', 'fontdrvhost',
  'sihost', 'ctfmon', 'shellexperiencehost', 'startmenuexperiencehost',
  'searchhost', 'searchindexer', 'runtimebroker', 'applicationframehost',
  'lockapp', 'securityhealthservice', 'smartscreen', 'antigravity',
  'mindforge', 'electron', 'node', 'powershell', 'pwsh', 'cmd', 'git'
];

// AI App Classification In-Memory Cache (Key -> { category, reason, confidence, timestamp })
const aiAppClassificationCache = new Map();
const pendingAiLookups = new Set();
const AI_CACHE_TTL = 60 * 60 * 1000; // 1 hour cache to minimize API calls

let lastApp = null;
let watcherInterval = null;
let psScriptPath = null;
let blockScriptPath = null;
let broadcastFn = null;
let psInFlight = false; // Guard against overlapping PS calls

// ═══════════════════════════════════════════════════════════════════
// GRACE PERIOD TRACKER
// Tracks distractive apps that have been warned but not yet killed
// { [processName]: { pid, warnedAt, reason, popupSent } }
// ═══════════════════════════════════════════════════════════════════
const GRACE_PERIOD_MS = 15000; // 15 seconds
let distractionTimers = {};

/**
 * Trigger background AI classification for unknown applications
 */
function triggerAiClassification(appName, title, exePath, sessionGoal) {
  if (!appName) return;
  const lowerApp = appName.toLowerCase();
  if (SYSTEM_SAFE_PROCESSES.includes(lowerApp)) return;

  const cacheKey = `${lowerApp}_${(title || '').substring(0, 30).toLowerCase()}`;
  if (pendingAiLookups.has(cacheKey)) return;

  pendingAiLookups.add(cacheKey);

  callAiToClassifyApp(appName, title, exePath, sessionGoal)
    .then((result) => {
      aiAppClassificationCache.set(cacheKey, {
        category: result.category,
        reason: result.reason,
        confidence: result.confidence,
        timestamp: Date.now()
      });
      console.log(`[Watcher] 🤖 AI classified: ${appName} ("${title}") → ${result.category.toUpperCase()} (${result.reason}) [conf: ${result.confidence}]`);
    })
    .catch((err) => {
      console.warn(`[Watcher] AI classification error for ${appName}:`, err.message);
    })
    .finally(() => {
      pendingAiLookups.delete(cacheKey);
    });
}

/**
 * Call Groq/Cerebras/OpenRouter/Gemini to classify an unknown desktop app
 */
async function callAiToClassifyApp(appName, title, exePath, sessionGoal) {
  const prompt = `You are a strict focus enforcement AI analyzing active desktop apps on a student's PC.
Session Goal: "${sessionGoal || 'Focus & Deep Work'}"

App to evaluate:
- Process: "${appName}"
- Title: "${title || ''}"
- Executable: "${exePath || ''}"

Classify into EXACTLY ONE:
1. "DISTRACTION" - Video games, emulators, gaming launchers (Steam/Epic/Riot/EA), gambling, social media feed, streaming videos, entertainment.
2. "PRODUCTIVE" - Code editors, IDEs, terminals, docs, math/study tools, work communications.
3. "NEUTRAL" - System utilities, file managers, calculators, settings, drivers.

BE STRICT: If it is a game or leisure app, classify as DISTRACTION.

Reply ONLY with valid JSON:
{"verdict": "DISTRACTION" | "PRODUCTIVE" | "NEUTRAL", "reason": "1 short sentence", "confidence": 0.85}`;

  const groqKey = process.env.GROQ_API_KEY;
  const cerebrasKey = process.env.CEREBRAS_API_KEY;
  const openrouterKey = process.env.OPENROUTER_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  let response = null;

  // 1. Try Groq (ultra-fast: openai/gpt-oss-120b or openai/gpt-oss-20b)
  if (groqKey) {
    try {
      response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${groqKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.05,
          max_tokens: 120,
        })
      });
      if (!response.ok) {
        // Fallback to gpt-oss-20b
        response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${groqKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-20b',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.05,
            max_tokens: 120,
          })
        });
      }
      if (!response.ok) response = null;
    } catch (_) { response = null; }
  }

  // 2. Try Gemini (gemini-flash-latest)
  if (!response && geminiKey) {
    try {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.05, maxOutputTokens: 120 }
        })
      });
      if (response.ok) {
        const gemData = await response.json();
        const text = gemData.candidates?.[0]?.content?.parts?.[0]?.text || '';
        return parseAiAppResponse(text);
      }
      response = null;
    } catch (_) { response = null; }
  }

  // 3. Try Cerebras
  if (!response && cerebrasKey) {
    try {
      response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${cerebrasKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-oss-120b',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.05,
          max_tokens: 120,
        })
      });
      if (!response.ok) response = null;
    } catch (_) { response = null; }
  }

  // 4. Try OpenRouter
  if (!response && openrouterKey) {
    try {
      response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openrouterKey}`,
          'HTTP-Referer': 'https://mindforge.app',
          'X-Title': 'MindForge Focus Assistant',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'google/gemma-2-9b-it:free',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.05,
          max_tokens: 120,
        })
      });
      if (!response.ok) response = null;
    } catch (_) { response = null; }
  }

  if (!response || !response.ok) {
    return { category: 'neutral', reason: 'AI fallback allow', confidence: 0.5 };
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || '';
  return parseAiAppResponse(text);
}

function parseAiAppResponse(rawText) {
  try {
    let clean = (rawText || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    const start = clean.indexOf('{');
    const end = clean.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      clean = clean.substring(start, end + 1);
    }
    const parsed = JSON.parse(clean);
    const verdict = (parsed.verdict || '').toUpperCase();
    const category = verdict === 'DISTRACTION' ? 'distraction' :
                     verdict === 'PRODUCTIVE' ? 'productive' : 'neutral';
    return {
      category,
      reason: parsed.reason || `AI classified: ${category}`,
      confidence: parsed.confidence || 0.85
    };
  } catch (_) {
    return { category: 'neutral', reason: 'AI response parse fallback', confidence: 0.4 };
  }
}

/**
 * Classify an app into: productive | distraction | neutral | browser
 * Uses multi-layer detection: Safe check → Name match → Title check → EXE pattern → Dir pattern → AI
 */
function categorizeApp(appName, title, exePath, sessionGoal) {
  if (!appName) return { category: 'neutral', reason: 'Unknown process' };

  const lowerApp = appName.toLowerCase();
  const lowerTitle = (title || '').toLowerCase();

  // Layer 0: System safe process guard
  if (SYSTEM_SAFE_PROCESSES.includes(lowerApp)) {
    return { category: 'neutral', reason: 'System critical/safe process' };
  }

  // Layer 1: Direct name match from database
  for (const [key, category] of Object.entries(CATEGORIES)) {
    if (lowerApp === key || lowerApp.includes(key) || lowerTitle.includes(key)) {
      return { category, reason: `Known ${category}: ${key}` };
    }
  }

  // Layer 1.5: Title-based game keyword detection
  // Catches games running under generic process names (Android subsystem,
  // emulators, Google Play Games, etc.)
  if (lowerTitle) {
    for (const keyword of GAME_TITLE_KEYWORDS) {
      if (lowerTitle.includes(keyword)) {
        return { category: 'distraction', reason: `Game detected in title: "${keyword}"` };
      }
    }

    // Check if generic Android/emulator process is running a game
    if (ANDROID_SUBSYSTEM_PROCESSES.includes(lowerApp)) {
      if (lowerTitle.includes('game') || lowerTitle.includes('play')) {
        return { category: 'distraction', reason: `Android/emulator game: ${title}` };
      }
    }
  }

  // Layer 2: Game engine binary pattern detection
  for (const pattern of GAME_EXE_PATTERNS) {
    if (pattern.test(lowerApp)) {
      return { category: 'distraction', reason: `Game engine binary: ${appName}` };
    }
  }

  // Layer 3: Game directory detection (if exe path available)
  if (exePath) {
    for (const pattern of GAME_DIR_PATTERNS) {
      if (pattern.test(exePath)) {
        return { category: 'distraction', reason: `Running from game directory` };
      }
    }
  }

  // Layer 4: AI App Classification (cached or background fetch)
  const cacheKey = `${lowerApp}_${(title || '').substring(0, 30).toLowerCase()}`;
  const cachedAi = aiAppClassificationCache.get(cacheKey);
  if (cachedAi && (Date.now() - cachedAi.timestamp < AI_CACHE_TTL)) {
    return {
      category: cachedAi.category,
      reason: `AI: ${cachedAi.reason}`
    };
  }

  // Not in cache: trigger non-blocking AI classification for subsequent polls
  triggerAiClassification(appName, title, exePath, sessionGoal);

  // Default: neutral
  return { category: 'neutral', reason: 'Uncategorized process' };
}

/**
 * Create the active-window detection PowerShell script
 */
function createPsScript() {
  const tmpDir = path.join(require('os').tmpdir(), 'mindforge');
  if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
  const scriptPath = path.join(tmpDir, 'get_active_window.ps1');

  const script = `
try {
  if (-not ([System.Management.Automation.PSTypeName]'MFWin32').Type) {
    Add-Type -TypeDefinition @"
    using System;
    using System.Runtime.InteropServices;
    using System.Text;
    public class MFWin32 {
      [DllImport("user32.dll")]
      public static extern IntPtr GetForegroundWindow();
      [DllImport("user32.dll", CharSet = CharSet.Unicode)]
      public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
      [DllImport("user32.dll", SetLastError = true)]
      public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
    }
"@ -ErrorAction SilentlyContinue
  }

  $hwnd = [MFWin32]::GetForegroundWindow()
  $sb = New-Object System.Text.StringBuilder 256
  [void][MFWin32]::GetWindowText($hwnd, $sb, 256)
  $title = $sb.ToString()
  $procId = [uint32]0
  [void][MFWin32]::GetWindowThreadProcessId($hwnd, [ref]$procId)
  $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
  if ($proc) {
    $exePath = ''
    try { $exePath = $proc.Path } catch { }
    Write-Host "$($proc.ProcessName)|||$title|||$procId|||$exePath"
  } else {
    Write-Host "Unknown|||$title|||0|||"
  }
} catch {
  Write-Host "Unknown|||Error|||0|||"
}
`;
  fs.writeFileSync(scriptPath, script, 'utf8');
  return scriptPath;
}

/**
 * Get the active foreground window info (Windows) - Async non-blocking
 */
function getActiveWindowWindowsAsync() {
  // Prevent overlapping PS calls — if previous call is still running, skip
  if (psInFlight) return Promise.resolve(null);

  psInFlight = true;
  return new Promise((resolve) => {
    execFile('powershell.exe', [
      '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', psScriptPath,
    ], { timeout: 8000, encoding: 'utf8', windowsHide: true }, (err, stdout) => {
      psInFlight = false;

      if (err || !stdout) {
        if (err && err.code !== 'ETIMEDOUT') {
          console.error('[Watcher] PS Error:', err.message);
        }
        return resolve(null);
      }
      const parts = stdout.trim().split('|||');
      if (parts.length < 2) return resolve(null);

      const processName = (parts[0] || '').trim();
      const title = (parts[1] || '').trim();
      const pid = parseInt(parts[2] || '0', 10);
      const exePath = (parts[3] || '').trim();

      resolve({ processName: processName || 'Unknown', title, pid, exePath });
    });
  });
}

function sendWarningPopup(appName, pid, reason, graceSec) {
  try {
    const safeApp = appName.replace(/'/g, "''");
    const safeReason = reason.replace(/'/g, "''");
    const msg = `[WARNING] DISTRACTION DETECTED` + '`n`n' +
      `App: ${safeApp} (PID: ${pid})` + '`n' +
      `Reason: ${safeReason}` + '`n`n' +
      `This app will be CLOSED in ${graceSec} seconds.` + '`n`n' +
      `Do you want to ALLOW this app for this session?` + '`n' +
      `Click YES to Whitelist & Keep Open, or NO to Close.`;

    const ps = `Add-Type -AssemblyName PresentationFramework; $res = [System.Windows.MessageBox]::Show('${msg}', 'MindForge Focus Guard', 'YesNo', 'Warning'); Write-Output $res`;
    exec(`powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -Command "${ps}"`, (err, stdout) => {
      if (!err && stdout) {
        const choice = stdout.trim();
        if (choice === 'Yes') {
          console.log(`[Watcher] 🛡 User chose to ALLOW app: ${appName}`);
          session.allowApp(appName);
          const timerKey = `${appName}_${pid}`;
          delete distractionTimers[timerKey];
          session.clearViolation(appName);
          if (broadcastFn) {
            broadcastFn({
              type: 'app_allowed',
              app: appName,
              timestamp: Date.now()
            });
          }
        }
      }
    });
    console.log(`[Watcher] Warning popup sent for: ${appName} (PID: ${pid})`);
  } catch (err) {
    console.error(`[Watcher] Popup error:`, err.message);
  }
}

function sendKillPopup(appName, pid, reason) {
  try {
    const safeApp = appName.replace(/'/g, "''");
    const safeReason = reason.replace(/'/g, "''");
    const msg = `[BLOCKED] DISTRACTION BLOCKED\n\nApp: ${safeApp} (PID: ${pid})\nReason: ${safeReason}\n\nProcess terminated to protect your focus.\nGet back to work!`;
    const safeMsg = msg.replace(/'/g, "''").replace(/\n/g, '`n');
    const ps = `Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show('${safeMsg}', 'MindForge Focus Guard', 'OK', 'Error')`;
    exec(`powershell.exe -NoProfile -WindowStyle Hidden -Command "${ps}"`, () => {});
    console.log(`[Watcher] Kill popup sent for: ${appName} (PID: ${pid})`);
  } catch (err) {
    console.error(`[Watcher] Kill popup error:`, err.message);
  }
}

/**
 * Force-kill a process by PID with fallback to taskkill
 */
/**
 * Force-kill a process by PID with fallback to taskkill
 */
function killProcess(appName, pid) {
  let killed = false;

  // 1. Try killing by PID tree
  if (pid && pid > 0) {
    try {
      execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], {
        windowsHide: true,
        timeout: 5000,
      });
      console.log(`[Watcher] 🪓 KILLED PID ${pid}: ${appName}`);
      killed = true;
    } catch (_) {}
  }

  // 2. Try killing by image name
  if (appName) {
    try {
      execFileSync('taskkill', ['/IM', `${appName}.exe`, '/F'], {
        windowsHide: true,
        timeout: 5000,
      });
      console.log(`[Watcher] 🪓 KILLED (by name): ${appName}.exe`);
      killed = true;
    } catch (_) {}
  }

  // 3. Extra targets for UWP games like Solitaire
  const lower = (appName || '').toLowerCase();
  if (lower.includes('solitaire') || lower.includes('applicationframehost')) {
    const uwpTargets = ['SolitaireCollection.exe', 'MicrosoftSolitaireCollection.exe'];
    for (const target of uwpTargets) {
      try {
        execFileSync('taskkill', ['/IM', target, '/F'], { windowsHide: true, timeout: 5000 });
        console.log(`[Watcher] 🪓 KILLED UWP target: ${target}`);
        killed = true;
      } catch (_) {}
    }
  }

  return killed;
}

/**
 * Start polling — 3-state classification with grace period enforcement
 * Only records events when a session is active
 */
async function startWatcher(broadcast) {
  broadcastFn = broadcast || (() => {});
  psScriptPath = createPsScript();

  // Resolve block_distraction.ps1 path (bundled with app)
  blockScriptPath = path.join(__dirname, '..', 'scripts', 'block_distraction.ps1');
  if (!fs.existsSync(blockScriptPath)) {
    console.log('[Watcher] ⚠ block_distraction.ps1 not found at:', blockScriptPath);
    console.log('[Watcher] Using inline classification only');
    blockScriptPath = null;
  } else {
    console.log('[Watcher] ✓ Block script ready:', blockScriptPath);
  }

  console.log('[Watcher] PowerShell script ready');

  watcherInterval = setInterval(async () => {
    // Only record when session is active and NOT on break
    if (!session.isActive() || session.isPaused()) return;

    try {
      const win = await getActiveWindowWindowsAsync();
      const config = session.getConfig() || { allowedApps: [] };

      if (!session.isActive()) return;

      if (!win) {
        session.addEvent('system', 'Idle', null, 'idle', true);
        if (lastApp !== 'Idle') {
          console.log('[Watcher] ▸ Idle');
          lastApp = 'Idle';
        }
        return;
      }

      const appName = win.processName;
      const title = win.title;
      const pid = win.pid;
      const exePath = win.exePath;

      const lowerApp = appName.toLowerCase();
      const lowerTitle = (title || '').toLowerCase();

      // IGNORE popup window process itself ("powershell" with title "MindForge Focus Guard")
      if (lowerApp === 'powershell' && (lowerTitle.includes('mindforge') || lowerTitle.includes('focus guard'))) {
        return;
      }

      // Check if app is in user's allowed list
      let isAllowed = false;
      if (config.allowedApps && config.allowedApps.some(a => lowerApp.includes(a))) {
        isAllowed = true;
      }

      // ─── 3-STATE CLASSIFICATION (with AI Fallback) ───
      const sessionStatus = session.getStatus() || {};
      let classification = categorizeApp(appName, title, exePath, sessionStatus.goal);
      let category = classification.category;
      let reason = classification.reason;

      // Override: user-allowed apps are always productive
      if (isAllowed) {
        category = 'productive';
        reason = 'User-allowed app';
      }

      // Always add to session memory (heartbeat every 2s)
      session.addEvent('system', appName, null, category, false);

      // ─── LOG ON APP CHANGE ───
      if (appName !== lastApp) {
        const emoji = category === 'productive' ? '✅' :
                      category === 'distraction' ? '🛑' :
                      category === 'browser' ? '🌐' : '⚖️';
        console.log(`[Watcher] ${emoji} ${appName} (${category}) — "${title}" [PID: ${pid}]`);
        lastApp = appName;

        // Broadcast app change to UI
        broadcastFn({
          type: 'event',
          app: appName,
          category: category,
          reason: reason,
          pid: pid,
          source: 'desktop',
          timestamp: Date.now()
        });
      }

      // ═══════════════════════════════════════════════════════════
      // DISTRACTION ENFORCEMENT (Grace Period → Warning → Kill)
      // ═══════════════════════════════════════════════════════════

      if (category === 'distraction') {
        const timerKey = `${appName}_${pid}`;

        if (!distractionTimers[timerKey]) {
          // ── First detection: start grace timer & show warning popup ──
          const graceSec = Math.round(GRACE_PERIOD_MS / 1000);
          sendWarningPopup(appName, pid, reason, graceSec);

          distractionTimers[timerKey] = {
            pid: pid,
            appName: appName,
            reason: reason,
            warnedAt: Date.now(),
            popupSent: true,
          };

          session.setViolationStart(appName, Date.now());

          // Broadcast distraction warning to UI
          const elapsed = Date.now() - (session.getStatus().startTime || Date.now());
          const focusMinutes = Math.round(elapsed / 60000);
          broadcastFn({
            type: 'distraction_warning',
            app: appName,
            category: category,
            reason: reason,
            pid: pid,
            gracePeriodSec: graceSec,
            focusMinutes: focusMinutes,
            timestamp: Date.now()
          });

          console.log(`[Watcher] ⏳ Grace period started for ${appName} (${graceSec}s)`);

        } else {
          // ── Already warned: check if grace period expired ──
          const timer = distractionTimers[timerKey];
          const elapsedMs = Date.now() - timer.warnedAt;

          if (elapsedMs >= GRACE_PERIOD_MS) {
            // Grace period EXPIRED — KILL THE PROCESS
            console.log(`[Watcher] ⏰ Grace period expired for ${appName} (PID: ${pid}) — KILLING`);

            const killed = killProcess(appName, pid);

            if (killed) {
              sendKillPopup(appName, pid, reason);

              // Broadcast kill event to UI
              broadcastFn({
                type: 'distraction_killed',
                app: appName,
                pid: pid,
                reason: reason,
                timestamp: Date.now()
              });
            }

            // Clean up timer
            delete distractionTimers[timerKey];
            session.clearViolation(appName);
          }
        }
      }

    } catch (err) {
      console.error('[Watcher] Error:', err.message);
    }
  }, 2000);

  console.log('[Watcher] 🔍 3-State Polling active (every 2s) — Productive ✅ | Neutral ⚖️ | Distraction 🛑');
  console.log(`[Watcher] Grace period: ${GRACE_PERIOD_MS / 1000}s warning before kill`);
}

function stopWatcher() {
  if (watcherInterval) { clearInterval(watcherInterval); watcherInterval = null; }
  distractionTimers = {};
}

module.exports = { startWatcher, stopWatcher, categorizeApp };
