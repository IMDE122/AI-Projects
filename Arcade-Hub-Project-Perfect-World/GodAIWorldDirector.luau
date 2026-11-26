-- GodAIWorldDirector
-- World Director system for Project Perfect World with FreeLLMAPI integration
-- Place in: ServerScriptService.GodAIWorldDirector (ModuleScript)
-- Requires: ServerScriptService.GodAIExternalBridge (ModuleScript)

local GodAIWorldDirector = {}

local GodAIExternalBridge = require(script.Parent.GodAIExternalBridge)
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

-- Configuration
local DIRECTOR_CONFIG = {
	version = "2.0.0",
	autoObserveInterval = 30, -- seconds
	enableExternalAI = true,
	enablePeriodicReports = true,
	reportInterval = 60, -- seconds
	ownerId = 1358487011,
}

-- State
local isRunning = false
local observationThread = nil
local reportThread = nil
local activeMissions = {}
local worldEvents = {}

-- Remote events for client communication
local remotes = {}

local function ensureRemotes()
	local folder = ReplicatedStorage:FindFirstChild("GodAIRemotes")
	if not folder then
		folder = Instance.new("Folder")
		folder.Name = "GodAIRemotes"
		folder.Parent = ReplicatedStorage
	end

	local function getOrCreate(name: string, className: string)
		local existing = folder:FindFirstChild(name)
		if existing then return existing end
		local inst = Instance.new(className)
		inst.Name = name
		inst.Parent = folder
		return inst
	end

	remotes.worldStatus = getOrCreate("WorldStatus", "RemoteEvent")
	remotes.missionUpdate = getOrCreate("MissionUpdate", "RemoteEvent")
	remotes.eventTrigger = getOrCreate("EventTrigger", "RemoteEvent")
	remotes.announcement = getOrCreate("Announcement", "RemoteEvent")
	remotes.weatherChange = getOrCreate("WeatherChange", "RemoteEvent")
	remotes.ownerCommand = getOrCreate("OwnerCommand", "RemoteFunction")
	remotes.aiChat = getOrCreate("AIChat", "RemoteFunction")

	return remotes
end

-- Public API

function GodAIWorldDirector.start()
	if isRunning then
		warn("[GodAIWorldDirector] Already running")
		return
	end

	ensureRemotes()
	isRunning = true

	print("[GodAIWorldDirector] Starting v" .. DIRECTOR_CONFIG.version)

	-- Health check external AI
	if DIRECTOR_CONFIG.enableExternalAI then
		task.spawn(function()
			local success, status = GodAIExternalBridge.healthCheck()
			if success then
				print("[GodAIWorldDirector] External AI connected: " .. status)
			else
				warn("[GodAIWorldDirector] External AI unavailable:", status)
			end
		end)
	end

	-- Start periodic observation
	if DIRECTOR_CONFIG.enablePeriodicReports then
		observationThread = task.spawn(function()
			while isRunning do
				task.wait(DIRECTOR_CONFIG.autoObserveInterval)
				if isRunning then
					GodAIWorldDirector.observeWorld()
				end
			end
		end)
	end

	-- Start periodic reports
	reportThread = task.spawn(function()
		while isRunning do
			task.wait(DIRECTOR_CONFIG.reportInterval)
			if isRunning then
				GodAIWorldDirector.generateWorldReport()
			end
		end
	end)

	-- Handle owner commands
	remotes.ownerCommand.OnServerInvoke = function(player, command, ...)
		if player.UserId ~= DIRECTOR_CONFIG.ownerId then
			return false, "Unauthorized"
		end
		return GodAIWorldDirector.handleOwnerCommand(command, ...)
	end

	-- Handle AI chat from owner
	remotes.aiChat.OnServerInvoke = function(player, message)
		if player.UserId ~= DIRECTOR_CONFIG.ownerId then
			return false, "Unauthorized"
		end
		return GodAIWorldDirector.handleAIChat(message)
	end

	print("[GodAIWorldDirector] Started successfully")
end

function GodAIWorldDirector.stop()
	isRunning = false

	if observationThread then
		task.cancel(observationThread)
		observationThread = nil
	end

	if reportThread then
		task.cancel(reportThread)
		reportThread = nil
	end

	print("[GodAIWorldDirector] Stopped")
end

function GodAIWorldDirector.getVersion(): string
	return DIRECTOR_CONFIG.version
end

function GodAIWorldDirector.isActive(): boolean
	return isRunning
end

-- World Observation

function GodAIWorldDirector.observeWorld()
	local playerCount = #Players:GetPlayers()
	local context = {
		playerCount = playerCount,
		players = {},
		serverTime = tick(),
		activeMissions = #activeMissions,
		activeEvents = #worldEvents,
	}

	for _, player in ipairs(Players:GetPlayers()) do
		if player.Character and player.Character:FindFirstChild("HumanoidRootPart") then
			local hrp = player.Character.HumanoidRootPart
			table.insert(context.players, {
				id = player.UserId,
				name = player.Name,
				position = {x = hrp.Position.X, y = hrp.Position.Y, z = hrp.Position.Z},
			})
		end
	end

	if DIRECTOR_CONFIG.enableExternalAI then
		GodAIExternalBridge.observeWorldRegion(Vector3.new(0, 0, 0), 1000)
	end

	-- Fire to clients for UI updates
	remotes.worldStatus:FireAllClients(context)
end

function GodAIWorldDirector.generateWorldReport()
	local success, report = GodAIExternalBridge.getWorldStatus()
	if success then
		print("[GodAIWorldDirector] World Report:", report)
	end
end

-- Mission Management

function GodAIWorldDirector.createMission(missionType: string, params: {[string]: any}?): (boolean, string?)
	local success, result = GodAIExternalBridge.createMission(missionType, params)

	if success then
		local missionId = "mission_" .. tick()
		activeMissions[missionId] = {
			id = missionId,
			type = missionType,
			params = params or {},
			status = "active",
			createdAt = tick(),
			result = result,
		}

		remotes.missionUpdate:FireAllClients({
			action = "created",
			mission = activeMissions[missionId],
		})

		return true, missionId
	end

	return false, result
end

function GodAIWorldDirector.completeMission(missionId: string, success: boolean, details: {[string]: any}?)
	local mission = activeMissions[missionId]
	if not mission then return false end

	mission.status = success and "completed" or "failed"
	mission.completedAt = tick()
	mission.details = details

	remotes.missionUpdate:FireAllClients({
		action = "completed",
		mission = mission,
	})

	-- Cleanup after delay
	task.delay(10, function()
		activeMissions[missionId] = nil
	end)

	return true
end

function GodAIWorldDirector.getActiveMissions()
	return activeMissions
end

-- Entity Spawning

function GodAIWorldDirector.spawnEntity(entityType: string, position: Vector3, properties: {[string]: any}?): (boolean, any?)
	return GodAIExternalBridge.spawnEntity(entityType, position, properties)
end

-- World Events

function GodAIWorldDirector.triggerEvent(eventType: string, params: {[string]: any}?): (boolean, any?)
	local success, result = GodAIExternalBridge.triggerEvent(eventType, params)

	if success then
		local eventId = "event_" .. tick()
		worldEvents[eventId] = {
			id = eventId,
			type = eventType,
			params = params or {},
			startedAt = tick(),
			result = result,
		}

		remotes.eventTrigger:FireAllClients({
			action = "triggered",
			event = worldEvents[eventId],
		})
	end

	return success, result
end

function GodAIWorldDirector.setWeather(weatherType: string, duration: number?): (boolean, any?)
	local success, result = GodAIExternalBridge.setWeather(weatherType, duration)

	if success then
		remotes.weatherChange:FireAllClients({
			weatherType = weatherType,
			duration = duration or 300,
		})
	end

	return success, result
end

function GodAIWorldDirector.announce(message: string, target: string?): (boolean, any?)
	local success, result = GodAIExternalBridge.announce(message, target)

	if success then
		remotes.announcement:FireAllClients({
			message = message,
			target = target or "ALL",
			timestamp = tick(),
		})
	end

	return success, result
end

-- Inspection

function GodAIWorldDirector.inspectTarget(target: string): (boolean, any?)
	return GodAIExternalBridge.inspectTarget(target)
end

-- Owner Command Center

function GodAIWorldDirector.handleOwnerCommand(command: string, ...): (boolean, any?)
	local args = {...}

	if command == "status" then
		return GodAIExternalBridge.getOwnerStatus()
	elseif command == "spawn" then
		local entityType = args[1]
		local position = args[2] or Vector3.new(0, 10, 0)
		local props = args[3]
		return GodAIWorldDirector.spawnEntity(entityType, position, props)
	elseif command == "event" then
		local eventType = args[1]
		local params = args[2]
		return GodAIWorldDirector.triggerEvent(eventType, params)
	elseif command == "weather" then
		local weatherType = args[1]
		local duration = args[2]
		return GodAIWorldDirector.setWeather(weatherType, duration)
	elseif command == "announce" then
		local message = args[1]
		local target = args[2]
		return GodAIWorldDirector.announce(message, target)
	elseif command == "mission" then
		local missionType = args[1]
		local params = args[2]
		return GodAIWorldDirector.createMission(missionType, params)
	elseif command == "inspect" then
		local target = args[1]
		return GodAIWorldDirector.inspectTarget(target)
	elseif command == "observetoggle" then
		DIRECTOR_CONFIG.enablePeriodicReports = not DIRECTOR_CONFIG.enablePeriodicReports
		return true, {enabled = DIRECTOR_CONFIG.enablePeriodicReports}
	elseif command == "aibridge" then
		local enabled = args[1]
		GodAIExternalBridge.setEnabled(enabled)
		return true, {enabled = enabled}
	end

	return false, "Unknown command: " .. command
end

function GodAIWorldDirector.handleAIChat(message: string): (boolean, any?)
	return GodAIExternalBridge.ownerChat(message)
end

-- Player Events

Players.PlayerAdded:Connect(function(player)
	if player.UserId == DIRECTOR_CONFIG.ownerId then
		print("[GodAIWorldDirector] Owner joined:", player.Name)
		GodAIWorldDirector.announce("System: Owner " .. player.Name .. " has entered the hub.", "ALL")
	end
end)

Players.PlayerRemoving:Connect(function(player)
	if player.UserId == DIRECTOR_CONFIG.ownerId then
		print("[GodAIWorldDirector] Owner left:", player.Name)
	end
end)

return GodAIWorldDirector