# 🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scottish Primary EdTech Advent Calendar (CfE P3–P7)

An interactive, zero-dependency, **tool-agnostic 24-day EdTech Advent Calendar** designed for primary school classes across Scotland (**Curriculum for Excellence, Broad General Education, Primary 3 to Primary 7 / First & Second Level**).

Built with pure, dependency-free HTML, CSS, and JavaScript (`index.html`, `style.css`, `app.js`, `challenges.json`), this calendar runs seamlessly on **GitHub Pages** (including project subdirectories) and any classroom tablet, laptop, desktop, or interactive board—with **zero tracking cookies or external dependencies**.

---

## ✨ Key Features

### 1. 100% Tool-Agnostic Across All 32 Scottish Local Authorities
- Every pupil challenge is phrased around **generic digital mediums and unplugged alternatives** (such as *"any digital poster, drawing, or presentation tool"*, *"any camera or voice recorder"*, or *"any visual block-coding editor or unplugged paper grid"*).
- No commercial platforms, specific cloud suites, or locked ecosystems are required—classes can use whichever tools their local authority enables, or complete tasks unplugged!

### 2. Cozy Scottish Winter Aesthetic & Responsive Grid
- **Responsive 24-Door Layout**: Automatically adapts from a **6×4 grid on desktop/smartboards** to a **4×6 tablet grid** and a **2×12 grid on mobile screens**.
- **Festive Scottish Styling**: Deep Highland midnight-blue sky, gold-foil door numbers, woven tartan ribbon borders, and gentle toggleable snowfall.

### 3. Strict WCAG AA Accessibility & Inclusive Design
- **Full Keyboard Navigation**: Navigate with `Tab`, `Shift+Tab`, and **Arrow Keys** (`←`, `→`, `↑`, `↓`, `Home`, `End`) across all 24 doors, with high-contrast focus rings and focus trapping inside modals.
- **Generous Touch Targets**: Every button, toggle, door, and interactive widget cell meets or exceeds **48×48px**.
- **OpenDyslexic / Sans-Serif Toggle**: One-click font toggle in the header enabling `OpenDyslexic` (with dyslexia-friendly fallbacks and enhanced letter, word, and line spacing).
- **Web Speech API "Read Aloud"**: Built into every challenge modal so pupils can listen to the Day Title, CfE Outcome, Quick Challenge, and Deep Dive read aloud (automatically preferring Scottish/UK English voices where installed).
- **Reduced Motion Support**: Respects `prefers-reduced-motion` system settings and provides an explicit **Snowfall On/Off** button.

### 4. Date Locking, Teacher Preview Mode & Digital Badges
- **Automatic December Unlock**: Doors unlock day-by-day through December (Door 1 on 1 December, Door 2 on 2 December, etc.).
- **Teacher Preview Mode (Default PIN: `1234`)**: Discreet toggle in the page footer that unlocks all 24 doors immediately for lesson planning, staffroom previews, or CLPL demonstrations.
- **Local Progress & Confetti**: Opened doors and completed challenges save automatically in `localStorage`, updating the **Digital Badges Earned** progress bar and launching celebratory confetti when pupils complete a task.

### 5. Curriculum-Aligned Challenges & 10 Built-In Interactive Mini-Widgets
Every door features a **15-minute Quick Challenge**, a **45-minute Deep Dive**, a **Teacher Differentiation Note**, and authentic **CfE Technologies Experiences & Outcomes** (`TCH 1-01a` through `TCH 2-15a`), including **10 self-contained interactive mini-widgets** inside the modal:

| Day | Challenge Title | CfE Outcome(s) | Built-In Interactive Widget |
| :--- | :--- | :--- | :--- |
| **Day 1** | Operation North Pole Passphrase | `TCH 1-03a / TCH 2-03a` | 🔐 **Caesar Cipher Wheel (`+3` → *"Sleigh Bells Ring"*) & Passphrase Builder** |
| **Day 4** | Binary Thistle & Snowflake | `TCH 1-14a / TCH 2-14a` | ❄️ **8×8 Binary Pixel Grid (`0` = Dark, `1` = White) + Mirror Symmetry** |
| **Day 7** | Debug the Sleigh Autopilot | `TCH 1-14a / TCH 2-14a` | 🧩 **Visual Block-Code Sequence Sorter** |
| **Day 9** | North Pole Breaking News | `TCH 1-01a / TCH 2-01a` | 📺 **Teleprompter & Festive News Headline Scroller** |
| **Day 10** | Festive Jumper 5×5 LED Badge | `TCH 1-15a / TCH 2-15a` | 💡 **5×5 Wearable LED Badge Matrix** |
| **Day 13** | Kind & Safe in Winter Chats | `TCH 1-03a / TCH 2-03a` | 🛡️ **4-Scenario Cyber Resilience Quiz** |
| **Day 15** | Sleigh-Bell Shake Algorithm | `TCH 1-14b / TCH 2-14b` | 🔔 **Virtual LED Shake Simulator + Input → Process → Output Trace** |
| **Day 16** | Binary Baubles: Counting in 1s and 0s | `TCH 1-14b / TCH 2-14b` | 🎄 **5-Bit Binary Baubles Counter** |
| **Day 19** | Code a Pentatonic Winter Chime | `TCH 1-01a / TCH 2-15a` | 🎵 **8-Step Pentatonic Chime Sequencer** |
| **Day 22** | Spot the AI Elf | `TCH 2-02a` | 🕵️ **3-Round Human vs. AI Detective Card Flip Game** |

---

## 🚀 Hosting Your Own School Copy on GitHub Pages (5 Minutes)

You do **not** need to install any coding software to publish and customise your own copy for your school, cluster, or local authority:

### Step 1: Fork This Repository
1. Sign in to a free [GitHub](https://github.com/) account.
2. Open this repository page and click the **Fork** button in the top-right corner.
3. Choose a repository name (for example, `highland-primary-advent`) and click **Create fork**.

### Step 2: Enable GitHub Pages
1. Inside your newly forked repository, click **Settings** (top navigation tab).
2. In the left sidebar, click **Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select the **`main`** branch and **`/ (root)`** folder, then click **Save**.
5. Wait ~60 seconds and refresh the **Pages** settings screen—your live school URL (`https://<your-username>.github.io/<repo-name>/`) will appear at the top, ready to share via your school website, class blog, digital learning platform, or a classroom QR code.

---

## 🛠️ Customising `challenges.json` for Your School

All 24 daily challenges live inside [`challenges.json`](./challenges.json). Teachers can edit challenges directly inside the GitHub web browser:

1. Click **`challenges.json`** in your GitHub repository file list.
2. Click the **Pencil icon (Edit this file)** in the top-right corner.
3. Edit any challenge text, keeping standard JSON double quotes (`"..."`) intact:

```json
{
  "day": 1,
  "title": "Operation North Pole Passphrase",
  "icon": "🔐",
  "modality": "Any Web Browser",
  "cfeLevel": "First & Second Level (P3–P7)",
  "cfeCode": "TCH 1-03a / TCH 2-03a",
  "cfeOutcome": "I can explore ways to keep digital accounts safe and secure using encryption and strong passphrases.",
  "activityType": "Cyber Resilience",
  "summary": "Short pupil-friendly introduction...",
  "quickChallenge": "15-minute starter activity instructions...",
  "deepDive": "45-minute main lesson investigation...",
  "teacherTip": "Differentiation note for P3–P4 and P5–P7...",
  "widget": "workshop-cipher"
}
```

4. Click **Commit changes...** to save. GitHub Pages will automatically update your live calendar within a minute!

### Classroom Setup Modality Badges
Each day includes a `"modality"` badge shown on its calendar door, inside its challenge modal, and in the **Filter by Classroom Setup** bar above the grid:
- `"Unplugged / No Device"` — Zero pupil devices needed
- `"Any Web Browser"` — Runs in any standard classroom browser
- `"Camera / Mic"` — Uses device camera or voice recording
- `"Coding / Logic"` — Block-coding, binary grids, or logic tasks

### Optional Widget IDs
You can attach (or move) any of the 10 built-in interactive widgets to any day by setting `"widget"` on that day's JSON object (or omit `"widget"` for classroom-only days):
- `"workshop-cipher"` — Caesar Cipher Wheel (`+3` shift) & 3-Random-Word Passphrase Builder
- `"binary-pixel-grid"` — 8×8 Binary Pixel Grid (`0` = Dark, `1` = White) with Mirror Symmetry
- `"block-sorter"` — Autopilot Visual Block-Code Sequence Sorter
- `"teleprompter"` — Teleprompter & Festive News Headline Scroller
- `"led-badge-sim"` — 5×5 Wearable LED Badge Matrix
- `"cyber-quiz"` — Scottish Primary Cyber Resilience Quiz
- `"shake-simulator"` — Virtual 5×5 LED Shake Simulator & Input → Process → Output Inspector
- `"binary-baubles"` — 5-Bit Binary Bauble Counter
- `"melody-maker"` — 8-Step Pentatonic Chime Sequencer
- `"spot-ai-elf"` — 3-Round Human vs. AI Detective Card Flip Game

### Changing the Default Teacher Preview PIN
- By default, clicking **Teacher Preview Mode** in the footer prompts for PIN **`1234`**.
- To set a custom school PIN, open [`app.js`](./app.js) and edit line 10:
  ```js
  const TEACHER_PIN = '1234';
  ```

---

## 💻 Running Locally (For Offline Testing or Development)

Because modern browsers block `fetch('./challenges.json')` when opening raw `file://` URLs from disk, serve the folder using any simple local static server:

```bash
# Using Python 3 (pre-installed on macOS & Linux)
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

---

## 📂 Project Structure

```text
.
├── index.html        # Accessible semantic HTML5 shell & modals
├── style.css         # Scottish winter theme, tartan accents, responsive 6x4 / 2x12 grid
├── app.js            # Date locking, Teacher Preview PIN, Web Speech, confetti & 10 widgets
├── challenges.json   # 24 tool-agnostic CfE P3–P7 EdTech challenges (First & Second Level)
└── README.md         # Forking, customisation, and GitHub Pages deployment guide
```
