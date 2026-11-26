-- Main.server
-- Arcade Hub × Project Perfect World - Main Server Initialization
-- Place in: ServerScriptService.Main (Script)
-- Loads: GodAIWorldDirector, GodAIExternalBridge, FreeLLMAPIClient, TetrisBattle, etc.

local ServerScriptService = game:GetService("ServerScriptService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

print("==========================================")
print("  ARCADE HUB × PROJECT PERFECT WORLD")
print("  Main Server Initialization v2.0.0")
print("  Brand: IMDE | Owner: 1358487011")
print("==========================================")

-- ===== MODULE LOADING =====
local modules = {}
local loadOrder = {
	"FreeLLMAPIClient",
	"GodAIExternalBridge",
	"GodAIWorldDirector",
	"TetrisBattle",
}

local function loadModule(name: string)
	local moduleScript = ServerScriptService:FindFirstChild(name)
	if not moduleScript then
		-- Try ReplicatedStorage for shared modules
		moduleScript = ReplicatedStorage:FindFirstChild(name)
	end

	if moduleScript and moduleScript:IsA("ModuleScript") then
		local success, result = pcall(function()
			return require(moduleScript)
		end)
		if success then
			modules[name] = result
			print("[Main] Loaded:", name)
			return result
		else
			warn("[Main] Failed to load", name, ":", result)
		end
	else
		warn("[Main] Module not found:", name)
	end
	return nil
end

-- Load all modules in order
for _, name in ipairs(loadOrder) do
	loadModule(name)
	task.wait(0.1) -- Small delay between loads
end

-- ===== GOD AI WORLD DIRECTOR INITIALIZATION =====
local GodAIWorldDirector = modules.GodAIWorldDirector

if GodAIWorldDirector then
	task.spawn(function()
		task.wait(1) -- Wait for other systems to settle
		GodAIWorldDirector.start()
		print("[Main] God AI World Director STARTED")
	end)
else
	warn("[Main] GodAIWorldDirector not loaded - running without AI Director")
end

-- ===== TETRIS BATTLE REGISTRATION =====
local TetrisBattle = modules.TetrisBattle

if TetrisBattle and TetrisBattle.register then
	task.spawn(function()
		task.wait(2)
		local success = pcall(function()
			TetrisBattle.register()
		end)
		if success then
			print("[Main] TetrisBattle registered")
		else
			warn("[Main] TetrisBattle registration failed")
		end
	end)
end

-- ===== PLAYER HANDLING =====
local OWNER_ID = 1358487011

Players.PlayerAdded:Connect(function(player)
	print("[Main] Player joined:", player.Name, "(" .. player.UserId .. ")")

	if player.UserId == OWNER_ID then
		print("[Main] *** OWNER DETECTED ***", player.Name)
		-- Owner-specific initialization
		task.wait(3)
		if GodAIWorldDirector and GodAIWorldDirector.announce then
			GodAIWorldDirector.announce("System: Owner " .. player.Name .. " has entered the hub. Command Center active.", "ALL")
		end
	end
end)

Players.PlayerRemoving:Connect(function(player)
	print("[Main] Player left:", player.Name)

	if player.UserId == OWNER_ID then
		print("[Main] Owner left the game")
	end
end)

-- ===== HEALTH CHECK / STATUS =====
local function printStatus()
	print("------------------------------------------")
	print("  SYSTEM STATUS")
	print("------------------------------------------")
	print("  FreeLLMAPIClient:", modules.FreeLLMAPIClient and "LOADED" or "MISSING")
	print("  GodAIExternalBridge:", modules.GodAIExternalBridge and "LOADED" or "MISSING")
	print("  GodAIWorldDirector:", modules.GodAIWorldDirector and "LOADED" or "MISSING")
	print("  TetrisBattle:", modules.TetrisBattle and "LOADED" or "MISSING")
	print("  Players Online:", #Players:GetPlayers())
	print("  God AI Running:", GodAIWorldDirector and GodAIWorldDirector.isActive() and "YES" or "NO")
	print("------------------------------------------")
end

-- Print status every 60 seconds
task.spawn(function()
	while true do
		task.wait(60)
		printStatus()
	end
end)

-- Initial status
task.wait(3)
printStatus()

-- ===== GRACEFUL SHUTDOWN =====
game:BindToClose(function()
	print("[Main] Server shutting down...")
	if GodAIWorldDirector then
		GodAIWorldDirector.stop()
	end
	print("[Main] Shutdown complete")
end)

print("[Main] Initialization complete. Arcade Hub is LIVE.")