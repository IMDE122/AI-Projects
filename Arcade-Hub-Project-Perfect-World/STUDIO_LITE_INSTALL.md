# Roblox Studio Lite (Android) Installation Guide
## Arcade Hub × Project Perfect World — FreeLLMAPI + God AI Integration

---

## 📋 Prerequisites

1. **Roblox Studio Lite** installed on Android (from Play Store)
2. **FreeLLMAPI running** on your Termux/Ubuntu proot:
   ```bash
   # In Termux:
   proot-distro login ubuntu
   cd /path/to/freellmapi
   python -m freellmapi --host 0.0.0.0 --port 8000
   ```
3. **Android device on same network** as FreeLLMAPI server (or use localhost if running on same device)

---

## 📁 File Structure Overview

Create this exact structure in **Roblox Studio Lite Explorer**:

```
📁 ReplicatedStorage
  📄 FreeLLMAPIClient (ModuleScript)
  📁 GodAIRemotes (Folder) — Auto-created by GodAIWorldDirector

📁 ServerScriptService
  📄 Main (Script)
  📄 GodAIExternalBridge (ModuleScript)
  📄 GodAIWorldDirector (ModuleScript)
  📄 TetrisBattle (ModuleScript) — Your existing module

📁 StarterPlayerScripts
  📄 OwnerCommandCenter (LocalScript)
```

---

## 🛠️ Step-by-Step Installation

### Step 1: Open Your Place in Studio Lite
1. Open **Roblox Studio Lite** on Android
2. Open your **Arcade Hub place file** (`.rbxl` or `.rbxlx`)
3. Ensure you're in **Edit Mode** (not Play Solo)

### Step 2: Create ModuleScripts in ServerScriptService

#### 2A: FreeLLMAPIClient (Shared - Put in ReplicatedStorage)
1. In Explorer, right-click **ReplicatedStorage** → **Insert Object** → **ModuleScript**
2. Rename to: `FreeLLMAPIClient`
3. Open the script, **delete all content**, paste from: `FreeLLMAPIClient.luau`
4. **IMPORTANT**: Edit line 7 — change `baseUrl` to your FreeLLMAPI IP:
   ```luau
   baseUrl = "http://YOUR_SERVER_IP:8000",  -- e.g., "http://192.168.1.50:8000"
   ```
   - If FreeLLMAPI runs on **same Android device**: use `http://localhost:8000`
   - If on **PC/server**: use PC's LAN IP (find with `ip addr` or `ifconfig`)

#### 2B: GodAIExternalBridge
1. Right-click **ServerScriptService** → **Insert Object** → **ModuleScript**
2. Rename to: `GodAIExternalBridge`
3. Paste content from: `GodAIExternalBridge.luau`

#### 2C: GodAIWorldDirector
1. Right-click **ServerScriptService** → **Insert Object** → **ModuleScript**
4. Rename to: `GodAIWorldDirector`
5. Paste content from: `GodAIWorldDirector.luau`

#### 2D: Main (Server Script)
1. Right-click **ServerScriptService** → **Insert Object** → **Script** (not ModuleScript!)
2. Rename to: `Main`
3. Paste content from: `Main.server.luau`

### Step 3: Create Owner Command Center (Client)

1. In Explorer, expand **StarterPlayer** → **StarterPlayerScripts**
2. Right-click **StarterPlayerScripts** → **Insert Object** → **LocalScript**
3. Rename to: `OwnerCommandCenter`
4. Paste content from: `OwnerCommandCenter.luau`

### Step 4: Verify Your Existing TetrisBattle
1. Check **ServerScriptService** for existing `TetrisBattle` ModuleScript
2. If missing, create it and paste your TetrisBattle v14 code
3. Ensure it has a `register()` function

### Step 5: Configure FreeLLMAPI Network Access

**Critical for Android Studio Lite:**

#### Option A: FreeLLMAPI on Same Android Device (Termux)
- FreeLLMAPI runs on `localhost:8000`
- In `FreeLLMAPIClient.luau`, keep: `baseUrl = "http://localhost:8000"`
- **No extra config needed**

#### Option B: FreeLLMAPI on PC/Server (Different Device)
1. Find your PC's LAN IP:
   - Windows: `ipconfig` → IPv4 Address (e.g., `192.168.1.100`)
   - Linux/Mac: `ip addr` or `ifconfig`
2. Ensure FreeLLMAPI binds to `0.0.0.0`:
   ```bash
   python -m freellmapi --host 0.0.0.0 --port 8000
   ```
3. In `FreeLLMAPIClient.luau`, set:
   ```luau
   baseUrl = "http://192.168.1.100:8000",
   ```
4. **Firewall**: Allow port 8000 on PC (Windows Defender / ufw)

#### Option C: ngrok Tunnel (If not on same network)
1. On PC: `ngrok http 8000`
2. Copy HTTPS URL (e.g., `https://abc123.ngrok-free.app`)
3. In `FreeLLMAPIClient.luau`:
   ```luau
   baseUrl = "https://abc123.ngrok-free.app",
   ```

---

## 🧪 Testing Checklist

### After Installation, Test in Order:

| Test | Expected Result |
|------|-----------------|
| **1. Save place** (Ctrl+S / File → Save) | No errors in Output |
| **2. Play Solo** (▶ Play) | Scripts load without red errors |
| **3. Check Output** (View → Output) | See: `God AI World Director STARTED`, `External AI connected: ok` |
| **4. Join as Owner** (UserId 1358487011) | Command Center auto-opens (Insert key toggles) |
| **5. Test AI Chat tab** | Type "Hello God AI" → Get response from FreeLLMAPI |
| **6. Test World Control** | Click weather buttons → Check server output |
| **7. Test Spawn** | Click "Arcade Cabinet" → Entity spawns at owner position |

### Common Issues & Fixes:

| Issue | Fix |
|-------|-----|
| `HttpService:RequestAsync failed` | Enable **HttpService** in Game Settings → Security → Allow HTTP Requests ✅ |
| `Connection refused` | Check FreeLLMAPI is running, IP/port correct, firewall allows 8000 |
| `ModuleScript not found` | Verify exact names: `FreeLLMAPIClient`, `GodAIExternalBridge`, `GodAIWorldDirector` |
| Command Center doesn't open | Confirm your UserId = 1358487011, press **Insert** key (or customize keybind) |
| "Unauthorized" in Output | Only Owner (1358487011) can use Command Center |

---

## 🔧 Studio Lite Android Tips

### Navigation
- **Two-finger pan** = Move camera
- **Pinch** = Zoom
- **Long press** = Right-click context menu
- **Three-finger tap** = Toggle Explorer/Properties

### Editing Scripts
- Tap script → **Edit** (pencil icon) → Full-screen editor
- **Auto-save** works, but tap **✓ Done** to commit
- Use **Search** (magnifying glass) to find functions

### Output/Console
- **View** tab → **Output** → Shows print/warn/error
- **Filter** by "Script" or "Server" / "Client"

### Testing Multiplayer
- **Test** tab → **Start Server** (2 players)
- Second window = simulated client
- Owner features only work on **actual Owner account**

---

## 📂 File Copy Checklist

Copy these files to your Android device (via USB, cloud, or GitHub):

- [ ] `FreeLLMAPIClient.luau` → ReplicatedStorage
- [ ] `GodAIExternalBridge.luau` → ServerScriptService
- [ ] `GodAIWorldDirector.luau` → ServerScriptService
- [ ] `Main.server.luau` → ServerScriptService (as Script)
- [ ] `OwnerCommandCenter.luau` → StarterPlayerScripts
- [ ] Your existing `TetrisBattle` module → ServerScriptService

---

## 🚀 Next Steps After Install

1. **Customize God AI prompts** in `GodAIExternalBridge.luau` (system prompts)
2. **Add more World Director commands** in `GodAIWorldDirector.luau`
3. **Expand Owner Command Center** tabs (Assets, Missions UI)
4. **Connect Asset Registry** (`GodAI_AssetRegistry` module)
5. **Add Deployment Service** (`GodAIAssetDeploymentService`)

---

## 📞 Support

If something breaks:
1. Check **Output** for red error messages
2. Verify **FreeLLMAPI health**: `curl http://YOUR_IP:8000/health`
3. Test **chat completion**: `curl -X POST http://YOUR_IP:8000/v1/chat/completions -H "Content-Type: application/json" -d '{"model":"default","messages":[{"role":"user","content":"test"}]}'`

**Files location on your server:** `/root/AI-Projects/Arcade-Hub-Project-Perfect-World/`

---

*Generated for Arcade Hub × Project Perfect World — IMDE Brand*