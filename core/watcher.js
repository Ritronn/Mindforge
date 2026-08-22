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

let lastApp = null;
let watcherInterval = null;
let psScriptPath = null;
let blockScriptPath = null;
let broadcastFn = null;

// ═══════════════════════════════════════════════════════════════════
// GRACE PERIOD TRACKER
// Tracks distractive apps that have been warned but not yet killed
// { [processName]: { pid, warnedAt, reason, popupSent } }
// ═══════════════════════════════════════════════════════════════════
const GRACE_PERIOD_MS = 15000; // 15 seconds
let distractionTimers = {};

/**
 * Classify an app into: productive | distraction | neutral | browser
 * Uses multi-layer detection: name match → exe pattern → directory check
 */
function categorizeApp(appName, title, exePath) {
  if (!appName) return { category: 'neutral', reason: 'Unknown process' };

  const lowerApp = appName.toLowerCase();
  const lowerTitle = (title || '').toLowerCase();

  // Layer 1: Direct name match from database
  for (const [key, category] of Object.entries(CATEGORIES)) {
    if (lowerApp === key || lowerApp.includes(key) || lowerTitle.includes(key)) {
      return { category, reason: `Known ${category}: ${key}` };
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
  return new Promise((resolve) => {
    execFile('powershell.exe', [
      '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', psScriptPath,
    ], { timeout: 8000, encoding: 'utf8', windowsHide: true }, (err, stdout) => {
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
    const msg = `[WARNING] DISTRACTION DETECTED\n\nApp: ${safeApp} (PID: ${pid})\nReason: ${safeReason}\n\nThis app will be CLOSED in ${graceSec} seconds.\nSwitch to a productive app NOW!`;
    const safeMsg = msg.replace(/'/g, "''").replace(/\n/g, '`n');
    const ps = `Add-Type -AssemblyName PresentationFramework; [System.Windows.MessageBox]::Show('${safeMsg}', 'MindForge Focus Guard', 'OK', 'Warning')`;
    exec(`powershell.exe -NoProfile -WindowStyle Hidden -Command "${ps}"`, () => {});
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
      const config = session.getConfig();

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

      // ─── 3-STATE CLASSIFICATION ───
      let classification = categorizeApp(appName, title, exePath);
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
