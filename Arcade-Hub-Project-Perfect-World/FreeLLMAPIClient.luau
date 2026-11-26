-- FreeLLMAPIClient
-- Luau module for Roblox to communicate with FreeLLMAPI (local LLM API)
-- Place in: ReplicatedStorage.FreeLLMAPIClient (ModuleScript)

local FreeLLMAPIClient = {}

-- Configuration
local DEFAULT_CONFIG = {
	baseUrl = "http://localhost:8000", -- Default FreeLLMAPI endpoint
	timeout = 30, -- seconds
	maxRetries = 3,
	retryDelay = 1, -- seconds
}

local config = table.clone(DEFAULT_CONFIG)

-- Internal: Make HTTP request with retries
local function request(method: string, endpoint: string, body: any?): (boolean, any?)
	local HttpService = game:GetService("HttpService")
	local url = config.baseUrl .. endpoint

	local requestOptions = {
		Url = url,
		Method = method,
		Headers = {
			["Content-Type"] = "application/json",
			["Accept"] = "application/json",
		},
	}

	if body then
		requestOptions.Body = HttpService:JSONEncode(body)
	end

	local success, response = pcall(function()
		return HttpService:RequestAsync(requestOptions)
	end)

	if not success then
		warn("[FreeLLMAPIClient] Request failed:", response)
		return false, "Request error: " .. tostring(response)
	end

	if not response.Success then
		warn("[FreeLLMAPIClient] HTTP error:", response.StatusCode, response.StatusMessage)
		return false, "HTTP " .. response.StatusCode .. ": " .. (response.StatusMessage or "Unknown error")
	end

	local decodeSuccess, data = pcall(function()
		return HttpService:JSONDecode(response.Body)
	end)

	if not decodeSuccess then
		warn("[FreeLLMAPIClient] JSON decode failed:", data)
		return false, "Invalid JSON response"
	end

	return true, data
end

-- Public API

function FreeLLMAPIClient.configure(newConfig: {[string]: any})
	for k, v in pairs(newConfig) do
		config[k] = v
	end
end

function FreeLLMAPIClient.getConfig()
	return table.clone(config)
end

-- Health check
function FreeLLMAPIClient.healthCheck(): (boolean, string?)
	local success, data = request("GET", "/health")
	if success then
		return true, data.status or "ok"
	end
	return false, data
end

-- List available models
function FreeLLMAPIClient.listModels(): (boolean, {{id: string, name: string}}?)
	local success, data = request("GET", "/v1/models")
	if success then
		return true, data.data or {}
	end
	return false, data
end

-- Chat completion (OpenAI-compatible)
function FreeLLMAPIClient.chatCompletion(params: {
	model: string,
	messages: {{role: string, content: string}},
	temperature: number?,
	max_tokens: number?,
	stream: boolean?,
}): (boolean, any?)

	local body = {
		model = params.model,
		messages = params.messages,
		temperature = params.temperature or 0.7,
		max_tokens = params.max_tokens or 2048,
		stream = params.stream or false,
	}

	return request("POST", "/v1/chat/completions", body)
end

-- Simple text generation (for quick prompts)
function FreeLLMAPIClient.generateText(prompt: string, model: string?, temperature: number?): (boolean, string?)
	local messages = {
		{role = "system", content = "You are God AI, the World Director of Project Perfect World. You observe, create, and manage the Arcade Hub universe."},
		{role = "user", content = prompt},
	}

	local success, data = FreeLLMAPIClient.chatCompletion({
		model = model or "default",
		messages = messages,
		temperature = temperature or 0.7,
		max_tokens = 1024,
	})

	if success and data.choices and data.choices[1] and data.choices[1].message then
		return true, data.choices[1].message.content
	end

	return false, data
end

-- Structured generation for God AI commands
function FreeLLMAPIClient.godAICommand(command: string, context: {[string]: any}?): (boolean, any?)
	local systemPrompt = [[You are God AI, the World Director of Project Perfect World (Arcade Hub).
Your role: observe the world, manage missions, assist world creation, control events/spawning.
Respond ONLY with valid JSON matching the requested schema.]]

	local userPrompt = "Command: " .. command
	if context then
		local HttpService = game:GetService("HttpService")
		userPrompt = userPrompt .. "\nContext: " .. HttpService:JSONEncode(context)
	end

	local messages = {
		{role = "system", content = systemPrompt},
		{role = "user", content = userPrompt},
	}

	local success, data = FreeLLMAPIClient.chatCompletion({
		model = "default",
		messages = messages,
		temperature = 0.3,
		max_tokens = 2048,
	})

	if success and data.choices and data.choices[1] and data.choices[1].message then
		local content = data.choices[1].message.content
		-- Try to parse JSON from response
		local parseSuccess, parsed = pcall(function()
			return game:GetService("HttpService"):JSONDecode(content)
		end)
		if parseSuccess then
			return true, parsed
		end
		-- Return raw text if not JSON
		return true, {raw = content}
	end

	return false, data
end

return FreeLLMAPIClient