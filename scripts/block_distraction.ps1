#Requires -Version 5.1
<#
.SYNOPSIS
    MindForge Focus Guard — 3-State Desktop App Process Analyzer & Blocker
.DESCRIPTION
    Analyzes a process by PID or scans all running processes.
    Classifies each into: distractive | neutral | productive
    For distractive apps: displays a warning popup, then kills the process.
    For games: uses precision heuristics (exe metadata, engine signatures, known DB).
.PARAMETER ProcessId
    Specific PID to analyze and act on.
.PARAMETER ScanAll
    Scan all running processes with main windows and return JSON classification.
.PARAMETER DryRun
    Classify without killing — for testing.
.PARAMETER GracePeriodSec
    Seconds to wait after warning before killing (default: 15).
#>

param(
    [int]$ProcessId = 0,
    [switch]$ScanAll,
    [switch]$DryRun,
    [int]$GracePeriodSec = 15
)

# ═══════════════════════════════════════════════════════════════════
# CLASSIFICATION DATABASE
# ═══════════════════════════════════════════════════════════════════

# ── PRODUCTIVE: Work tools, IDEs, terminals, office apps ──
$ProductiveProcesses = @(
    # IDEs & Code Editors
    'code', 'Code', 'devenv', 'idea64', 'idea', 'pycharm64', 'pycharm',
    'webstorm64', 'webstorm', 'phpstorm64', 'phpstorm', 'rider64', 'rider',
    'clion64', 'clion', 'goland64', 'goland', 'datagrip64', 'datagrip',
    'AndroidStudio', 'studio64', 'sublime_text', 'notepad++', 'atom',
    'brackets', 'vim', 'nvim', 'emacs', 'cursor', 'Cursor',
    'windsurf', 'zed',

    # Terminals & Shells
    'WindowsTerminal', 'powershell', 'pwsh', 'cmd',
    'ConEmu64', 'ConEmu', 'mintty', 'Hyper', 'Alacritty', 'wezterm-gui',
    'iterm2',

    # Office & Productivity
    'WINWORD', 'EXCEL', 'POWERPNT', 'ONENOTE', 'OUTLOOK', 'MSPUB',
    'VISIO', 'MSACCESS',
    'wps', 'wpp', 'et',  # WPS Office
    'soffice', 'scalc', 'simpress', 'swriter',  # LibreOffice
    'Notion', 'Obsidian', 'LogSeq',

    # Design & Creative (Work)
    'figma', 'Figma', 'FigmaBeta',
    'Illustrator', 'Photoshop', 'AfterFX', 'Premiere Pro',
    'blender', 'Blender',
    'inkscape', 'gimp-2.10',

    # Browsers (classified separately by extension, but process = neutral/productive)
    # Note: browsers are NOT in this list. They are handled as 'browser' category.

    # Dev Tools & Utilities
    'docker', 'Docker Desktop', 'Postman', 'Insomnia',
    'GitKraken', 'SourceTree', 'TortoiseGitProc',
    'pgAdmin4', 'mongod', 'mysql', 'redis-server',
    'node', 'python', 'python3', 'java', 'javaw', 'dotnet',
    'wsl', 'bash',

    # Communication (Work context)
    'Teams', 'ms-teams', 'Zoom', 'zoom',

    # Note-taking & Research
    'Zotero', 'Mendeley', 'calibre',

    # MindForge itself
    'electron', 'Electron', 'mindforge', 'MindForge', 'antigravity'
)

# ── DISTRACTIVE: Games, entertainment apps, social media, streaming ──
$DistractiveProcesses = @(
    # ─── Game Launchers & Storefronts ───
    'steam', 'Steam', 'steamwebhelper',
    'EpicGamesLauncher', 'EpicWebHelper',
    'RiotClientServices', 'RiotClientUx', 'RiotClientCrashHandler',
    'Battle.net', 'Battle.net.exe',
    'GalaxyClient', 'GOG Galaxy',
    'UbisoftConnect', 'upc', 'UplayWebCore',
    'EADesktop', 'EABackgroundService', 'Origin', 'OriginWebHelperService',
    'Bethesda.net_Launcher',
    'IndieGala', 'itch',

    # ─── Major PC Games (Exhaustive) ───
    # Riot Games
    'VALORANT-Win64-Shipping', 'VALORANT', 'valorant',
    'LeagueClient', 'League of Legends', 'LeagueClientUx',
    'RiotClientServices',

    # Valve / Steam Games
    'cs2', 'csgo', 'Counter-Strike Global Offensive',
    'dota2', 'Dota 2',
    'left4dead2', 'hl2', 'tf', 'tf2',
    'portal2',

    # Epic / Fortnite
    'FortniteClient-Win64-Shipping', 'FortniteLauncher',

    # Blizzard
    'Overwatch', 'Overwatch 2', 'wow', 'WorldOfWarcraft',
    'Hearthstone', 'Diablo IV', 'Diablo III',
    'StarCraft II',

    # Roblox
    'RobloxPlayerBeta', 'RobloxStudioBeta', 'Roblox',

    # Minecraft
    'Minecraft', 'javaw',  # Note: javaw also used by other Java apps
    'MinecraftLauncher', 'Minecraft.Windows',

    # GTA / Rockstar
    'GTA5', 'GTAV', 'PlayGTAV',
    'RDR2', 'RedDeadRedemption2',
    'SocialClubHelper',

    # EA Games
    'FIFA', 'FC24', 'FC25',
    'Madden', 'Apex Legends', 'r5apex',
    'NeedForSpeed', 'nfs',

    # Ubisoft
    'ACOdyssey', 'ACValhalla', 'ACMirage',
    'R6-Siege', 'RainbowSix',
    'FarCry6', 'WatchDogs',

    # Other Major Games
    'GenshinImpact', 'ZenlessZoneZero', 'HonkaiStarRail',
    'Cyberpunk2077',
    'eldenring', 'EldenRing',
    'Hogwarts Legacy',
    'Palworld-Win64-Shipping',
    'Lethal Company',
    'AmongUs',
    'FallGuys_client_game',
    'PhasmophobiaGame',
    'DeadByDaylight-Win64-Shipping',
    'PUBG', 'TslGame',
    'Warframe', 'Warframe.x64',
    'PathOfExile', 'PathOfExile_x64',
    'destiny2',
    'Terraria', 'starbound',
    'StardewValley',
    'Celeste', 'HollowKnight',
    'Sekiro',
    'DarkSoulsIII',
    'RocketLeague',
    'TEKKEN 8',

    # ─── Casual & UWP Windows Games ───
    'Solitaire', 'SolitaireCollection', 'Microsoft.MicrosoftSolitaireCollection',
    'Spider Solitaire', 'FreeCell', 'Pyramid Solitaire', 'TriPeaks',
    'Minesweeper', 'Mahjong', 'Sudoku',
    'CandyCrush', 'CandyCrushSaga', 'Chess', 'Pinball',
    'Poker', 'Blackjack', 'Asphalt', 'SubwaySurfers', 'Wordle', 'Crossword',

    # ─── Social Media & Messaging (Distraction) ───
    'Discord', 'DiscordPTB', 'DiscordCanary', 'DiscordDevelopment',
    'WhatsApp', 'Telegram', 'Messenger',
    'Slack',
    'Signal',
    'Skype',

    # ─── Streaming & Entertainment ───
    'Spotify', 'SpotifyAB',
    'Netflix',
    'vlc', 'VLC',
    'mpc-hc64', 'mpc-hc',
    'PotPlayer', 'PotPlayerMini64',
    'Twitch',
    'AmazonVideo',
    'DisneyPlus',

    # ─── Other Distractions ───
    'Xbox', 'XboxApp', 'XboxGameBar',
    'GeForceExperience', 'GeForceNOW'
)

# ── Game Engine / Binary Pattern Signatures ──
$GameExePatterns = @(
    '*-Win64-Shipping*',
    '*-Win32-Shipping*',
    '*UnrealEditor*',
    '*UE4Editor*',
    '*UE5Editor*',
    '*-WinGDK-Shipping*',
    '*Client-Win64*',
    '*Game-Win64*'
)

# ── Game Metadata Keywords (FileDescription / ProductName / CompanyName) ──
$GameMetadataKeywords = @(
    'game', 'gaming', 'entertainment',
    'unreal engine', 'unity',
    'electronic arts', 'ea games',
    'riot games', 'valve',
    'blizzard', 'activision',
    'ubisoft', 'epic games',
    'rockstar', 'bethesda',
    'capcom', 'bandai namco',
    'square enix', 'mihoyo', 'hoyoverse',
    'fromsoftware', 'cd projekt',
    'respawn entertainment',
    'digital extremes',
    'grinding gear games',
    'mojang', 'supergiant',
    'team cherry', 'innersloth',
    'psyonix', 'krafton',
    'pubg', 'garena',
    'simulator', 'tycoon'
)

# ── Directories that indicate game installations ──
$GameDirectoryPatterns = @(
    '*\Steam\steamapps\common\*',
    '*\Epic Games\*',
    '*\Riot Games\*',
    '*\Program Files*\Rockstar Games\*',
    '*\Program Files*\Ubisoft\*',
    '*\Program Files*\Electronic Arts\*',
    '*\Program Files*\Blizzard*',
    '*\Program Files*\GOG Galaxy\Games\*',
    '*\Battle.net\*',
    '*\Xbox Games\*',
    '*\WindowsApps\*Game*'
)

# ── Browser process names (handled separately) ──
$BrowserProcesses = @(
    'chrome', 'msedge', 'firefox', 'brave', 'opera', 'vivaldi', 'safari',
    'iexplore', 'chromium', 'Arc'
)

# ═══════════════════════════════════════════════════════════════════
# CLASSIFICATION ENGINE
# ═══════════════════════════════════════════════════════════════════

function Get-ProcessCategory {
    param(
        [System.Diagnostics.Process]$Process
    )

    $procName = $Process.ProcessName
    $procPath = ''
    $fileDesc = ''
    $productName = ''
    $companyName = ''

    try {
        $procPath = $Process.Path
        if ($procPath -and (Test-Path $procPath)) {
            $versionInfo = (Get-Item $procPath).VersionInfo
            if ($versionInfo.FileDescription) { $fileDesc = $versionInfo.FileDescription.ToLower() }
            if ($versionInfo.ProductName) { $productName = $versionInfo.ProductName.ToLower() }
            if ($versionInfo.CompanyName) { $companyName = $versionInfo.CompanyName.ToLower() }
        }
    } catch {
        # Access denied for some system processes — skip metadata
    }

    $lowerName = $procName.ToLower()

    # ─── Step 1: Check Browser ───
    foreach ($b in $BrowserProcesses) {
        if ($lowerName -eq $b.ToLower()) {
            return @{
                Category = 'browser'
                Reason   = "Browser process: $procName"
                Detail   = 'Categorized by Chrome extension'
            }
        }
    }

    # ─── Step 2: Check Known Productive ───
    foreach ($p in $ProductiveProcesses) {
        if ($lowerName -eq $p.ToLower()) {
            return @{
                Category = 'productive'
                Reason   = "Known productive app: $procName"
                Detail   = $productName
            }
        }
    }

    # ─── Step 3: Check Known Distractive ───
    foreach ($d in $DistractiveProcesses) {
        if ($lowerName -eq $d.ToLower() -or $lowerName -like "*$($d.ToLower())*") {
            return @{
                Category = 'distraction'
                Reason   = "Known distraction: $procName"
                Detail   = $productName
            }
        }
    }

    # ─── Step 4: Game Engine Executable Pattern Matching ───
    foreach ($pattern in $GameExePatterns) {
        if ($procName -like $pattern) {
            return @{
                Category = 'distraction'
                Reason   = "Game engine binary pattern: $procName"
                Detail   = "Matched pattern: $pattern"
            }
        }
    }

    # ─── Step 5: Game Installation Directory Detection ───
    if ($procPath) {
        foreach ($dirPattern in $GameDirectoryPatterns) {
            if ($procPath -like $dirPattern) {
                return @{
                    Category = 'distraction'
                    Reason   = "Running from game directory"
                    Detail   = "Path: $procPath"
                }
            }
        }
    }

    # ─── Step 6: File Metadata Keyword Analysis ───
    $allMeta = "$fileDesc $productName $companyName"
    foreach ($keyword in $GameMetadataKeywords) {
        if ($allMeta -like "*$keyword*") {
            return @{
                Category = 'distraction'
                Reason   = "Game metadata detected: '$keyword'"
                Detail   = "FileDesc='$fileDesc' Product='$productName' Company='$companyName'"
            }
        }
    }

    # ─── Step 7: High GPU/Memory heuristic for unknown fullscreen apps ───
    # (Skip for now — would need DirectX/fullscreen detection which is complex)

    # ─── Default: Neutral ───
    return @{
        Category = 'neutral'
        Reason   = "Uncategorized process"
        Detail   = "Process: $procName | Product: $productName"
    }
}

# ═══════════════════════════════════════════════════════════════════
# POPUP FUNCTIONS
# ═══════════════════════════════════════════════════════════════════

function Show-WarningPopup {
    param(
        [string]$AppName,
        [int]$PID,
        [string]$Reason,
        [int]$CountdownSec
    )
    Add-Type -AssemblyName PresentationFramework -ErrorAction SilentlyContinue
    $msg = @"
[WARNING] DISTRACTION DETECTED

App: $AppName  (PID: $PID)
Reason: $Reason

This process will be TERMINATED in $CountdownSec seconds.
Switch to a productive app NOW to stay focused!
"@
    [System.Windows.MessageBox]::Show(
        $msg,
        'MindForge Focus Guard',
        [System.Windows.MessageBoxButton]::OK,
        [System.Windows.MessageBoxImage]::Warning
    ) | Out-Null
}

function Show-KillNotification {
    param(
        [string]$AppName,
        [int]$PID,
        [string]$Reason
    )
    Add-Type -AssemblyName PresentationFramework -ErrorAction SilentlyContinue
    $msg = @"
[BLOCKED] DISTRACTION BLOCKED

App: $AppName  (PID: $PID)
Reason: $Reason

This process has been terminated to protect your focus session.
Get back to work!
"@
    [System.Windows.MessageBox]::Show(
        $msg,
        'MindForge Focus Guard',
        [System.Windows.MessageBoxButton]::OK,
        [System.Windows.MessageBoxImage]::Error
    ) | Out-Null
}

# ═══════════════════════════════════════════════════════════════════
# MAIN EXECUTION
# ═══════════════════════════════════════════════════════════════════

if ($ScanAll) {
    # ── Scan all visible-window processes and return JSON ──
    $results = @()
    $processes = Get-Process | Where-Object { $_.MainWindowTitle -ne '' }

    foreach ($proc in $processes) {
        $classification = Get-ProcessCategory -Process $proc
        $results += @{
            PID         = $proc.Id
            Name        = $proc.ProcessName
            Title       = $proc.MainWindowTitle
            Category    = $classification.Category
            Reason      = $classification.Reason
            Detail      = $classification.Detail
        }
    }

    # Output as JSON for Node.js to parse
    $results | ConvertTo-Json -Depth 3
    exit 0
}

if ($ProcessId -gt 0) {
    # ── Analyze a specific PID ──
    try {
        $proc = Get-Process -Id $ProcessId -ErrorAction Stop
    } catch {
        Write-Host "ERROR: Process with PID $ProcessId not found."
        exit 1
    }

    $classification = Get-ProcessCategory -Process $proc
    $appName = $proc.ProcessName
    $category = $classification.Category

    # Output classification as JSON
    $result = @{
        PID      = $ProcessId
        Name     = $appName
        Title    = $proc.MainWindowTitle
        Category = $category
        Reason   = $classification.Reason
        Detail   = $classification.Detail
    }

    if ($category -eq 'distraction') {
        if ($DryRun) {
            Write-Host "DRY RUN: Would warn and kill $appName (PID: $ProcessId)"
            $result | ConvertTo-Json -Depth 2
            exit 0
        }

        # Show warning popup (non-blocking — runs in background job)
        $warningJob = Start-Job -ScriptBlock {
            param($app, $pid, $reason, $secs)
            Add-Type -AssemblyName PresentationFramework
            $msg = "[WARNING] DISTRACTION DETECTED`n`nApp: $app  (PID: $pid)`nReason: $reason`n`nThis process will be TERMINATED in $secs seconds.`nSwitch to a productive app NOW!"
            [System.Windows.MessageBox]::Show($msg, 'MindForge Focus Guard', 'OK', 'Warning') | Out-Null
        } -ArgumentList $appName, $ProcessId, $classification.Reason, $GracePeriodSec

        # Wait grace period
        Start-Sleep -Seconds $GracePeriodSec

        # Check if process is still running
        $stillRunning = $null
        try {
            $stillRunning = Get-Process -Id $ProcessId -ErrorAction Stop
        } catch {
            # Process already closed by user — good!
            $result.Action = 'spared'
            $result | ConvertTo-Json -Depth 2
            exit 0
        }

        # Still running after grace period — KILL IT
        try {
            Stop-Process -Id $ProcessId -Force -ErrorAction Stop
            $result.Action = 'killed'
            Write-Host "KILLED: $appName (PID: $ProcessId)"
        } catch {
            # Try taskkill as fallback (for tree kill)
            try {
                & taskkill /PID $ProcessId /T /F 2>$null
                $result.Action = 'killed_taskkill'
                Write-Host "KILLED (taskkill): $appName (PID: $ProcessId)"
            } catch {
                $result.Action = 'kill_failed'
                Write-Host "FAILED to kill: $appName (PID: $ProcessId)"
            }
        }

        # Show kill confirmation popup
        Start-Job -ScriptBlock {
            param($app, $pid, $reason)
            Add-Type -AssemblyName PresentationFramework
            $msg = "[BLOCKED] DISTRACTION BLOCKED`n`nApp: $app  (PID: $pid)`nReason: $reason`n`nProcess terminated to protect your focus.`nGet back to work!"
            [System.Windows.MessageBox]::Show($msg, 'MindForge Focus Guard', 'OK', 'Error') | Out-Null
        } -ArgumentList $appName, $ProcessId, $classification.Reason | Out-Null

        $result | ConvertTo-Json -Depth 2
        exit 0
    }
    else {
        # Productive or Neutral — just output classification
        $result.Action = 'none'
        $result | ConvertTo-Json -Depth 2
        exit 0
    }
}

# ── No arguments: show usage ──
Write-Host @"
MindForge Focus Guard - Process Analyzer & Blocker

Usage:
  .\block_distraction.ps1 -ProcessId <PID>              Analyze & act on specific process
  .\block_distraction.ps1 -ProcessId <PID> -DryRun      Classify without killing
  .\block_distraction.ps1 -ScanAll                       Scan all windowed processes (JSON)
  .\block_distraction.ps1 -ProcessId <PID> -GracePeriodSec 10   Custom grace period

States:
  productive   - Keep running, track as focus time
  neutral      - Keep running, display on dashboard
  distraction  - Warn (popup) -> 15s grace -> Kill process
"@
