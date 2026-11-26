-- GodAIExternalBridge
-- Bridges God AI (World Director, Observer) to FreeLLMAPI for external LLM capabilities
-- Place in: ServerScriptService.GodAIExternalBridge (ModuleScript)

local GodAIExternalBridge = {}

local FreeLLMAPIClient = require(game.ReplicatedStorage.FreeLLMAPIClient)

-- Configuration
local BRIDGE_CONFIG = {
	enabled = true,
	defaultModel = "default",
	requestTimeout = 30,
	cacheResponses = true,
	cacheTTL = 60, -- seconds
}

-- Response cache
local responseCache = {}

-- Internal: Cache management
local function getCacheKey(command: string, context: {[string]: any}?): string
	local HttpService = game:GetService("HttpService")
	local keyData = {command = command, context = context}
	return HttpService:JSONEncode(keyData)
end

local function getCachedResponse(key: string): any?
	if not BRIDGE_CONFIG.cacheResponses then return nil end
	local cached = responseCache[key]
	if cached and (tick() - cached.timestamp) < BRIDGE_CONFIG.cacheTTL then
		return cached.data
	end
	responseCache[key] = nil
	return nil
end

local function setCache(key: string, data: any)
	if not BRIDGE_CONFIG.cacheResponses then return end
	responseCache[key] = {data = data, timestamp = tick()}
end

-- Public API

function GodAIExternalBridge.setEnabled(enabled: boolean)
	BRIDGE_CONFIG.enabled = enabled
end

function GodAIExternalBridge.isEnabled(): boolean
	return BRIDGE_CONFIG.enabled
end

function GodAIExternalBridge.configure(config: {[string]: any})
	for k, v in pairs(config) do
		BRIDGE_CONFIG[k] = v
	end
	FreeLLMAPIClient.configure(config)
end

-- Core: Send command to God AI via FreeLLMAPI
function GodAIExternalBridge.sendCommand(command: string, context: {[string]: any}?): (boolean, any?)
	if not BRIDGE_CONFIG.enabled then
		return false, "Bridge disabled"
	end

	local cacheKey = getCacheKey(command, context)
	local cached = getCachedResponse(cacheKey)
	if cached then
		return true, cached
	end

	local success, result = FreeLLMAPIClient.godAICommand(command, context)

	if success then
		setCache(cacheKey, result)
	end

	return success, result
end

-- World Director Commands

function GodAIExternalBridge.getWorldStatus(): (boolean, any?)
	return GodAIExternalBridge.sendCommand("GET_WORLD_STATUS", {
		timestamp = tick(),
		requestor = "WorldDirector",
	})
end

function GodAIExternalBridge.createMission(missionType: string, params: {[string]: any}?): (boolean, any?)
	return GodAIExternalBridge.sendCommand("CREATE_MISSION", {
		missionType = missionType,
		params = params or {},
		requestor = "WorldDirector",
	})
end

function GodAIExternalBridge.spawnEntity(entityType: string, position: Vector3, properties: {[string]: any}?): (boolean, any?)
	return GodAIExternalBridge.sendCommand("SPAWN_ENTITY", {
		entityType = entityType,
		position = {x = position.X, y = position.Y, z = position.Z},
		properties = properties or {},
		requestor = "WorldDirector",
	})
end

function GodAIExternalBridge.triggerEvent(eventType: string, params: {[string]: any}?): (boolean, any?)
	return GodAIExternalBridge.sendCommand("TRIGGER_EVENT", {
		eventType = eventType,
		params = params or {},
		requestor = "WorldDirector",
	})
end

function GodAIExternalBridge.setWeather(weatherType: string, duration: number?): (boolean, any?)
	return GodAIExternalBridge.sendCommand("SET_WEATHER", {
		weatherType = weatherType,
		duration = duration or 300,
		requestor = "WorldDirector",
	})
end

function GodAIExternalBridge.announce(message: string, target: string?): (boolean, any?)
	return GodAIExternalBridge.sendCommand("ANNOUNCE", {
		message = message,
		target = target or "ALL",
		requestor = "WorldDirector",
	})
end

function GodAIExternalBridge.inspectTarget(target: string): (boolean, any?)
	return GodAIExternalBridge.sendCommand("INSPECT", {
		target = target,
		requestor = "WorldDirector",
	})
end

-- Observer Commands

function GodAIExternalBridge.observePlayer(player: Player): (boolean, any?)
	return GodAIExternalBridge.sendCommand("OBSERVE_PLAYER", {
		playerId = player.UserId,
		playerName = player.Name,
		position = {x = player.Character.HumanoidRootPart.Position.X, y = player.Character.HumanoidRootPart.Position.Y, z = player.Character.HumanoidRootPart.Position.Z}
			if player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			else {x = 0, y = 0, z = 0},
		requestor = "Observer",
	})
end

function GodAIExternalBridge.observeWorldRegion(center: Vector3, radius: number): (boolean, any?)
	return GodAIExternalBridge.sendCommand("OBSERVE_REGION", {
		center = {x = center.X, y = center.Y, z = center.Z},
		radius = radius,
		requestor = "Observer",
	})
end

function GodAIExternalBridge.reportAnomaly(anomalyType: string, details: {[string]: any}): (boolean, any?)
	return GodAIExternalBridge.sendCommand("REPORT_ANOMALY", {
		anomalyType = anomalyType,
		details = details,
		requestor = "Observer",
	})
end

-- Owner Command Center Commands

function GodAIExternalBridge.ownerChat(message: string): (boolean, any?)
	return GodAIExternalBridge.sendCommand("OWNER_CHAT", {
		message = message,
		ownerId = 1358487011,
		requestor = "CommandCenter",
	})
end

function GodAIExternalBridge.getOwnerStatus(): (boolean, any?)
	return GodAIExternalBridge.sendCommand("GET_OWNER_STATUS", {
		ownerId = 1358487011,
		requestor = "CommandCenter",
	})
end

-- Utility

function GodAIExternalBridge.clearCache()
	responseCache = {}
end

function GodAIExternalBridge.healthCheck(): (boolean, string?)
	return FreeLLMAPIClient.healthCheck()
end

return GodAIExternalBridge