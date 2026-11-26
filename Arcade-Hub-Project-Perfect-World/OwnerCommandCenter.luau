-- OwnerCommandCenter
-- Futuristic purple/blue holographic Owner Command Center UI with God AI chat
-- Place in: StarterPlayerScripts.OwnerCommandCenter (LocalScript)
-- Requires: ReplicatedStorage.GodAIRemotes (RemoteEvents/RemoteFunctions)

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local player = Players.LocalPlayer
local OWNER_ID = 1358487011

-- Wait for remotes
local remotesFolder = ReplicatedStorage:WaitForChild("GodAIRemotes", 10)
if not remotesFolder then
	warn("[OwnerCommandCenter] GodAIRemotes not found")
	return
end

local remotes = {
	worldStatus = remotesFolder:WaitForChild("WorldStatus"),
	missionUpdate = remotesFolder:WaitForChild("MissionUpdate"),
	eventTrigger = remotesFolder:WaitForChild("EventTrigger"),
	announcement = remotesFolder:WaitForChild("Announcement"),
	weatherChange = remotesFolder:WaitForChild("WeatherChange"),
	ownerCommand = remotesFolder:WaitForChild("OwnerCommand"),
	aiChat = remotesFolder:WaitForChild("AIChat"),
}

-- UI Configuration
local UI_CONFIG = {
	theme = {
		primary = Color3.fromRGB(138, 43, 226),    -- Purple
		secondary = Color3.fromRGB(0, 191, 255),   -- Deep Sky Blue
		accent = Color3.fromRGB(255, 20, 147),     -- Deep Pink
		background = Color3.fromRGB(10, 5, 25),    -- Dark navy
		surface = Color3.fromRGB(20, 10, 50),      -- Slightly lighter
		border = Color3.fromRGB(138, 43, 226, 0.5),
		text = Color3.fromRGB(230, 230, 255),
		textDim = Color3.fromRGB(160, 150, 200),
		success = Color3.fromRGB(0, 255, 127),
		warning = Color3.fromRGB(255, 165, 0),
		error = Color3.fromRGB(255, 50, 50),
	},
	animationSpeed = 0.3,
	cornerRadius = 12,
}

-- State
local isOpen = false
local chatHistory = {}
local currentTab = "dashboard"
local worldData = {}

-- Utility Functions
local function createCorner(radius)
	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, radius or UI_CONFIG.cornerRadius)
	return corner
end

local function createStroke(color, thickness)
	local stroke = Instance.new("UIStroke")
	stroke.Color = color
	stroke.Thickness = thickness or 1
	stroke.Transparency = 0.3
	return stroke
end

local function tween(instance, properties, duration, easingStyle, easingDirection)
	local tweenInfo = TweenInfo.new(
		duration or UI_CONFIG.animationSpeed,
		easingStyle or Enum.EasingStyle.Quart,
		easingDirection or Enum.EasingDirection.Out
	)
	local t = TweenService:Create(instance, tweenInfo, properties)
	t:Play()
	return t
end

local function addGlowEffect(parent, color)
	local glow = Instance.new("UIStroke")
	glow.Color = color
	glow.Thickness = 2
	glow.Transparency = 0.5
	glow.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	glow.Parent = parent

	-- Pulse animation
	task.spawn(function()
		while glow.Parent do
			tween(glow, {Transparency = 0.2}, 1, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
			task.wait(1)
			tween(glow, {Transparency = 0.7}, 1, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
			task.wait(1)
		end
	end)
	return glow
end

-- Main UI Creation
local screenGui = Instance.new("ScreenGui")
screenGui.Name = "OwnerCommandCenter"
screenGui.ResetOnSpawn = false
screenGui.IgnoreGuiInset = true
screenGui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
screenGui.Parent = player:WaitForChild("PlayerGui")

-- Background blur/overlay
local backdrop = Instance.new("Frame")
backdrop.Name = "Backdrop"
backdrop.Size = UDim2.fromScale(1, 1)
backdrop.Position = UDim2.fromScale(0, 0)
backdrop.BackgroundColor3 = Color3.fromRGB(0, 0, 0)
backdrop.BackgroundTransparency = 0.7
backdrop.Visible = false
backdrop.ZIndex = 10
backdrop.Parent = screenGui

-- Main window
local mainFrame = Instance.new("Frame")
mainFrame.Name = "MainFrame"
mainFrame.Size = UDim2.fromOffset(900, 600)
mainFrame.Position = UDim2.fromScale(0.5, 0.5)
mainFrame.AnchorPoint = Vector2.new(0.5, 0.5)
mainFrame.BackgroundColor3 = UI_CONFIG.theme.background
mainFrame.BackgroundTransparency = 0.1
mainFrame.Visible = false
mainFrame.ZIndex = 11
mainFrame.Parent = screenGui

createCorner(16).Parent = mainFrame
createStroke(UI_CONFIG.theme.primary, 2).Parent = mainFrame
addGlowEffect(mainFrame, UI_CONFIG.theme.primary)

-- Title bar
local titleBar = Instance.new("Frame")
titleBar.Name = "TitleBar"
titleBar.Size = UDim2.new(1, 0, 0, 50)
titleBar.BackgroundColor3 = UI_CONFIG.theme.surface
titleBar.BackgroundTransparency = 0.5
titleBar.ZIndex = 12
titleBar.Parent = mainFrame

createCorner(16).Parent = titleBar
-- Mask bottom corners
local titleMask = Instance.new("Frame")
titleMask.Size = UDim2.new(1, 0, 0, 16)
titleMask.Position = UDim2.fromScale(0, 1)
titleMask.AnchorPoint = Vector2.new(0, 1)
titleMask.BackgroundColor3 = UI_CONFIG.theme.surface
titleMask.BackgroundTransparency = 0.5
titleMask.BorderSizePixel = 0
titleMask.ZIndex = 12
titleMask.Parent = titleBar

local titleLabel = Instance.new("TextLabel")
titleLabel.Name = "Title"
titleLabel.Size = UDim2.new(1, -120, 1, 0)
titleLabel.Position = UDim2.fromOffset(20, 0)
titleLabel.BackgroundTransparency = 1
titleLabel.Text = "IMDE COMMAND CENTER  ◈  GOD AI WORLD DIRECTOR"
titleLabel.TextColor3 = UI_CONFIG.theme.primary
titleLabel.TextSize = 18
titleLabel.Font = Enum.Font.GothamBold
titleLabel.TextXAlignment = Enum.TextXAlignment.Left
titleLabel.ZIndex = 13
titleLabel.Parent = titleBar

-- Version badge
local versionBadge = Instance.new("TextLabel")
versionBadge.Name = "VersionBadge"
versionBadge.Size = UDim2.fromOffset(80, 24)
versionBadge.Position = UDim2.new(1, -100, 0.5, -12)
versionBadge.BackgroundColor3 = UI_CONFIG.theme.primary
versionBadge.BackgroundTransparency = 0.3
versionBadge.Text = "v2.0.0"
versionBadge.TextColor3 = UI_CONFIG.theme.text
versionBadge.TextSize = 11
versionBadge.Font = Enum.Font.GothamMedium
versionBadge.ZIndex = 13
versionBadge.Parent = titleBar
createCorner(6).Parent = versionBadge

-- Close button
local closeBtn = Instance.new("TextButton")
closeBtn.Name = "CloseButton"
closeBtn.Size = UDim2.fromOffset(36, 36)
closeBtn.Position = UDim2.new(1, -44, 0.5, -18)
closeBtn.BackgroundColor3 = UI_CONFIG.theme.error
closeBtn.BackgroundTransparency = 0.7
closeBtn.Text = "✕"
closeBtn.TextColor3 = UI_CONFIG.theme.text
closeBtn.TextSize = 16
closeBtn.Font = Enum.Font.GothamBold
closeBtn.ZIndex = 13
closeBtn.Parent = titleBar
createCorner(8).Parent = closeBtn

-- Tab bar
local tabBar = Instance.new("Frame")
tabBar.Name = "TabBar"
tabBar.Size = UDim2.new(1, 0, 0, 44)
tabBar.Position = UDim2.fromOffset(0, 50)
tabBar.BackgroundColor3 = UI_CONFIG.theme.surface
tabBar.BackgroundTransparency = 0.3
tabBar.ZIndex = 12
tabBar.Parent = mainFrame

local tabLayout = Instance.new("UIListLayout")
tabLayout.FillDirection = Enum.FillDirection.Horizontal
tabLayout.Padding = UDim.new(0, 4)
tabLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
tabLayout.VerticalAlignment = Enum.VerticalAlignment.Center
tabLayout.Parent = tabBar

local tabPadding = Instance.new("UIPadding")
tabPadding.PaddingLeft = UDim.new(0, 16)
tabPadding.PaddingRight = UDim.new(0, 16)
tabPadding.Parent = tabBar

-- Content area
local contentArea = Instance.new("Frame")
contentArea.Name = "ContentArea"
contentArea.Size = UDim2.new(1, -32, 1, -110)
contentArea.Position = UDim2.fromOffset(16, 110)
contentArea.BackgroundTransparency = 1
contentArea.ZIndex = 12
contentArea.Parent = mainFrame

-- Tab pages container
local pages = Instance.new("Folder")
pages.Name = "Pages"
pages.Parent = contentArea

-- ===== TAB CREATION =====
local tabs = {"dashboard", "ai_chat", "world_control", "missions", "assets", "settings"}
local tabButtons = {}
local tabPages = {}

local tabData = {
	dashboard = {name = "DASHBOARD", icon = "📊"},
	ai_chat = {name = "AI CHAT", icon = "🤖"},
	world_control = {name = "WORLD", icon = "🌍"},
	missions = {name = "MISSIONS", icon = "📋"},
	assets = {name = "ASSETS", icon = "📦"},
	settings = {name = "SETTINGS", icon = "⚙️"},
}

for _, tabKey in ipairs(tabs) do
	local data = tabData[tabKey]

	-- Tab button
	local btn = Instance.new("TextButton")
	btn.Name = tabKey .. "Tab"
	btn.Size = UDim2.fromOffset(110, 36)
	btn.BackgroundColor3 = UI_CONFIG.theme.surface
	btn.BackgroundTransparency = 0.5
	btn.Text = data.icon .. "  " .. data.name
	btn.TextColor3 = UI_CONFIG.theme.textDim
	btn.TextSize = 12
	btn.Font = Enum.Font.GothamMedium
	btn.ZIndex = 13
	btn.Parent = tabBar
	createCorner(8).Parent = btn

	tabButtons[tabKey] = btn

	-- Tab page
	local page = Instance.new("ScrollingFrame")
	page.Name = tabKey .. "Page"
	page.Size = UDim2.fromScale(1, 1)
	page.BackgroundTransparency = 1
	page.ScrollBarThickness = 6
	page.ScrollBarImageColor3 = UI_CONFIG.theme.primary
	page.ScrollBarImageTransparency = 0.5
	page.Visible = false
	page.ZIndex = 12
	page.Parent = pages

	local pageLayout = Instance.new("UIListLayout")
	pageLayout.Padding = UDim.new(0, 12)
	pageLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
	pageLayout.Parent = page

	local pagePadding = Instance.new("UIPadding")
	pagePadding.PaddingTop = UDim.new(0, 8)
	pagePadding.PaddingBottom = UDim.new(0, 8)
	pagePadding.Parent = page

	tabPages[tabKey] = page

	-- Click handler
	btn.MouseButton1Click:Connect(function()
		switchTab(tabKey)
	end)

	btn.MouseEnter:Connect(function()
		if currentTab ~= tabKey then
			tween(btn, {BackgroundTransparency = 0.2, TextColor3 = UI_CONFIG.theme.text}, 0.2)
		end
	end)

	btn.MouseLeave:Connect(function()
		if currentTab ~= tabKey then
			tween(btn, {BackgroundTransparency = 0.5, TextColor3 = UI_CONFIG.theme.textDim}, 0.2)
		end
	end)
end

function switchTab(tabKey)
	if currentTab == tabKey then return end

	-- Hide current
	if tabPages[currentTab] then
		tabPages[currentTab].Visible = false
	end
	if tabButtons[currentTab] then
		tween(tabButtons[currentTab], {BackgroundTransparency = 0.5, TextColor3 = UI_CONFIG.theme.textDim}, 0.2)
	end

	-- Show new
	currentTab = tabKey
	tabPages[tabKey].Visible = true
	tween(tabButtons[tabKey], {BackgroundTransparency = 0, TextColor3 = UI_CONFIG.theme.primary}, 0.2)

	-- Load tab-specific data
	if tabKey == "dashboard" then
		refreshDashboard()
	elseif tabKey == "missions" then
		refreshMissions()
	end
end

-- ===== DASHBOARD TAB =====
function createStatCard(title, value, subtitle, color)
	local card = Instance.new("Frame")
	card.Size = UDim2.fromOffset(260, 120)
	card.BackgroundColor3 = UI_CONFIG.theme.surface
	card.BackgroundTransparency = 0.3
	createCorner(12).Parent = card
	createStroke(color, 1).Parent = card

	local titleLabel = Instance.new("TextLabel")
	titleLabel.Size = UDim2.new(1, -20, 0, 24)
	titleLabel.Position = UDim2.fromOffset(10, 10)
	titleLabel.BackgroundTransparency = 1
	titleLabel.Text = title
	titleLabel.TextColor3 = UI_CONFIG.theme.textDim
	titleLabel.TextSize = 13
	titleLabel.Font = Enum.Font.GothamMedium
	titleLabel.TextXAlignment = Enum.TextXAlignment.Left
	titleLabel.Parent = card

	local valueLabel = Instance.new("TextLabel")
	valueLabel.Name = "ValueLabel"
	valueLabel.Size = UDim2.new(1, -20, 0, 48)
	valueLabel.Position = UDim2.fromOffset(10, 34)
	valueLabel.BackgroundTransparency = 1
	valueLabel.Text = tostring(value)
	valueLabel.TextColor3 = color
	valueLabel.TextSize = 36
	valueLabel.Font = Enum.Font.GothamBold
	valueLabel.TextXAlignment = Enum.TextXAlignment.Left
	valueLabel.Parent = card

	local subLabel = Instance.new("TextLabel")
	subLabel.Size = UDim2.new(1, -20, 0, 20)
	subLabel.Position = UDim2.fromOffset(10, 88)
	subLabel.BackgroundTransparency = 1
	subLabel.Text = subtitle
	subLabel.TextColor3 = UI_CONFIG.theme.textDim
	subLabel.TextSize = 11
	subLabel.Font = Enum.Font.Gotham
	subLabel.TextXAlignment = Enum.TextXAlignment.Left
	subLabel.Parent = card

	return card
end

function refreshDashboard()
	local page = tabPages.dashboard
	page:ClearAllChildren()

	local pageLayout = Instance.new("UIListLayout")
	pageLayout.Padding = UDim.new(0, 12)
	pageLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
	pageLayout.Parent = page

	local pagePadding = Instance.new("UIPadding")
	pagePadding.PaddingTop = UDim.new(0, 8)
	pagePadding.PaddingBottom = UDim.new(0, 8)
	pagePadding.Parent = page

	-- Stats grid
	local statsGrid = Instance.new("Frame")
	statsGrid.Name = "StatsGrid"
	statsGrid.Size = UDim2.new(1, 0, 0, 140)
	statsGrid.BackgroundTransparency = 1
	statsGrid.Parent = page

	local gridLayout = Instance.new("UIGridLayout")
	gridLayout.CellSize = UDim2.fromOffset(260, 120)
	gridLayout.CellPadding = UDim2.fromOffset(12, 12)
	gridLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
	gridLayout.Parent = statsGrid

	-- Stat cards
	local stats = {
		{"Players Online", worldData.playerCount or 0, "Connected to hub", UI_CONFIG.theme.secondary},
		{"Active Missions", #worldData.activeMissions or 0, "In progress", UI_CONFIG.theme.accent},
		{"World Events", #worldData.activeEvents or 0, "Running", UI_CONFIG.theme.warning},
		{"AI Status", "ONLINE", "External bridge active", UI_CONFIG.theme.success},
	}

	for _, stat in ipairs(stats) do
		createStatCard(stat[1], stat[2], stat[3], stat[4]).Parent = statsGrid
	end

	-- Quick actions
	local actionsLabel = Instance.new("TextLabel")
	actionsLabel.Size = UDim2.new(1, 0, 0, 30)
	actionsLabel.BackgroundTransparency = 1
	actionsLabel.Text = "QUICK ACTIONS"
	actionsLabel.TextColor3 = UI_CONFIG.theme.primary
	actionsLabel.TextSize = 14
	actionsLabel.Font = Enum.Font.GothamBold
	actionsLabel.TextXAlignment = Enum.TextXAlignment.Left
	actionsLabel.Parent = page

	local actionsGrid = Instance.new("Frame")
	actionsGrid.Name = "ActionsGrid"
	actionsGrid.Size = UDim2.new(1, 0, 0, 100)
	actionsGrid.BackgroundTransparency = 1
	actionsGrid.Parent = page

	local actionsLayout = Instance.new("UIGridLayout")
	actionsLayout.CellSize = UDim2.fromOffset(200, 44)
	actionsLayout.CellPadding = UDim2.fromOffset(12, 12)
	actionsLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
	actionsLayout.Parent = actionsGrid

	local actions = {
		{"🌍 Observe World", "observe", UI_CONFIG.theme.secondary},
		{"🌤️ Change Weather", "weather", UI_CONFIG.theme.accent},
		{"📢 Announcement", "announce", UI_CONFIG.theme.warning},
		{"🎯 Create Mission", "mission", UI_CONFIG.theme.primary},
	}

	for _, action in ipairs(actions) do
		local btn = Instance.new("TextButton")
		btn.Size = UDim2.fromOffset(200, 44)
		btn.BackgroundColor3 = action[3]
		btn.BackgroundTransparency = 0.3
		btn.Text = action[1]
		btn.TextColor3 = UI_CONFIG.theme.text
		btn.TextSize = 13
		btn.Font = Enum.Font.GothamSemibold
		btn.ZIndex = 13
		btn.Parent = actionsGrid
		createCorner(10).Parent = btn
		createStroke(action[3], 1).Parent = btn

		btn.MouseButton1Click:Connect(function()
			handleQuickAction(action[2])
		end)

		btn.MouseEnter:Connect(function()
			tween(btn, {BackgroundTransparency = 0, Size = UDim2.fromOffset(208, 48)}, 0.15)
		end)
		btn.MouseLeave:Connect(function()
			tween(btn, {BackgroundTransparency = 0.3, Size = UDim2.fromOffset(200, 44)}, 0.15)
		end)
	end

	-- Recent activity
	local activityLabel = Instance.new("TextLabel")
	activityLabel.Size = UDim2.new(1, 0, 0, 30)
	activityLabel.BackgroundTransparency = 1
	activityLabel.Text = "RECENT ACTIVITY"
	activityLabel.TextColor3 = UI_CONFIG.theme.primary
	activityLabel.TextSize = 14
	activityLabel.Font = Enum.Font.GothamBold
	activityLabel.TextXAlignment = Enum.TextXAlignment.Left
	activityLabel.Parent = page

	local activityFrame = Instance.new("Frame")
	activityFrame.Size = UDim2.new(1, 0, 0, 200)
	activityFrame.BackgroundColor3 = UI_CONFIG.theme.surface
	activityFrame.BackgroundTransparency = 0.3
	createCorner(12).Parent = activityFrame
	createStroke(UI_CONFIG.theme.border, 1).Parent = activityFrame
	activityFrame.Parent = page

	local activityList = Instance.new("UIListLayout")
	activityList.Padding = UDim.new(0, 4)
	activityList.Parent = activityFrame

	local activityPadding = Instance.new("UIPadding")
	activityPadding.PaddingTop = UDim.new(0, 10)
	activityPadding.PaddingBottom = UDim.new(0, 10)
	activityPadding.PaddingLeft = UDim.new(0, 16)
	activityPadding.PaddingRight = UDim.new(0, 16)
	activityPadding.Parent = activityFrame

	-- Sample activity items
	local activities = {
		{"System", "God AI World Director v2.0.0 initialized", "info", tick() - 60},
		{"External AI", "FreeLLMAPI connection established", "success", tick() - 45},
		{"World", "Periodic observation started (30s interval)", "info", tick() - 30},
		{"Owner", "Command center access granted", "success", tick() - 10},
	}

	for _, act in ipairs(activities) do
		local item = Instance.new("Frame")
		item.Size = UDim2.new(1, 0, 0, 36)
		item.BackgroundTransparency = 1
		item.Parent = activityFrame

		local timeLabel = Instance.new("TextLabel")
		timeLabel.Size = UDim2.fromOffset(60, 36)
		timeLabel.BackgroundTransparency = 1
		timeLabel.Text = formatTime(act[4])
		timeLabel.TextColor3 = UI_CONFIG.theme.textDim
		timeLabel.TextSize = 11
		timeLabel.Font = Enum.Font.GothamMono
		timeLabel.TextXAlignment = Enum.TextXAlignment.Right
		timeLabel.Parent = item

		local typeColor = act[3] == "success" and UI_CONFIG.theme.success or
			act[3] == "warning" and UI_CONFIG.theme.warning or
			act[3] == "error" and UI_CONFIG.theme.error or UI_CONFIG.theme.secondary

		local typeLabel = Instance.new("TextLabel")
		typeLabel.Size = UDim2.fromOffset(80, 36)
		typeLabel.Position = UDim2.fromOffset(70, 0)
		typeLabel.BackgroundTransparency = 1
		typeLabel.Text = "[" .. act[1]:upper() .. "]"
		typeLabel.TextColor3 = typeColor
		typeLabel.TextSize = 11
		typeLabel.Font = Enum.Font.GothamBold
		typeLabel.TextXAlignment = Enum.TextXAlignment.Left
		typeLabel.Parent = item

		local msgLabel = Instance.new("TextLabel")
		msgLabel.Size = UDim2.new(1, -160, 1, 0)
		msgLabel.Position = UDim2.fromOffset(160, 0)
		msgLabel.BackgroundTransparency = 1
		msgLabel.Text = act[2]
		msgLabel.TextColor3 = UI_CONFIG.theme.text
		msgLabel.TextSize = 12
		msgLabel.Font = Enum.Font.Gotham
		msgLabel.TextXAlignment = Enum.TextXAlignment.Left
		msgLabel.TextTruncate = Enum.TextTruncate.AtEnd
		msgLabel.Parent = item
	end
end

-- ===== AI CHAT TAB =====
function setupAIChatTab()
	local page = tabPages.ai_chat

	-- Chat display
	local chatFrame = Instance.new("Frame")
	chatFrame.Name = "ChatFrame"
	chatFrame.Size = UDim2.new(1, 0, 1, -80)
	chatFrame.BackgroundColor3 = UI_CONFIG.theme.surface
	chatFrame.BackgroundTransparency = 0.3
	createCorner(12).Parent = chatFrame
	createStroke(UI_CONFIG.theme.border, 1).Parent = chatFrame
	chatFrame.Parent = page

	local chatScroll = Instance.new("ScrollingFrame")
	chatScroll.Name = "ChatScroll"
	chatScroll.Size = UDim2.new(1, -16, 1, -16)
	chatScroll.Position = UDim2.fromOffset(8, 8)
	chatScroll.BackgroundTransparency = 1
	chatScroll.ScrollBarThickness = 6
	chatScroll.ScrollBarImageColor3 = UI_CONFIG.theme.primary
	chatScroll.AutomaticCanvasSize = Enum.AutomaticSize.Y
	chatScroll.CanvasSize = UDim2.fromScale(0, 0)
	chatScroll.Parent = chatFrame

	local chatLayout = Instance.new("UIListLayout")
	chatLayout.Padding = UDim.new(0, 12)
	chatLayout.Parent = chatScroll

	local chatPadding = Instance.new("UIPadding")
	chatPadding.PaddingTop = UDim.new(0, 8)
	chatPadding.PaddingBottom = UDim.new(0, 8)
	chatPadding.PaddingLeft = UDim.new(0, 8)
	chatPadding.PaddingRight = UDim.new(0, 8)
	chatPadding.Parent = chatScroll

	-- Input area
	local inputFrame = Instance.new("Frame")
	inputFrame.Name = "InputFrame"
	inputFrame.Size = UDim2.new(1, 0, 0, 60)
	inputFrame.Position = UDim2.new(0, 0, 1, -60)
	inputFrame.BackgroundTransparency = 1
	inputFrame.Parent = page

	local inputBox = Instance.new("TextBox")
	inputBox.Name = "InputBox"
	inputBox.Size = UDim2.new(1, -100, 1, -12)
	inputBox.Position = UDim2.fromOffset(8, 6)
	inputBox.BackgroundColor3 = UI_CONFIG.theme.background
	inputBox.BackgroundTransparency = 0.2
	inputBox.PlaceholderText = "Ask God AI anything... (e.g., 'Create a boss battle mission', 'Set weather to storm')"
	inputBox.PlaceholderColor3 = UI_CONFIG.theme.textDim
	inputBox.Text = ""
	inputBox.TextColor3 = UI_CONFIG.theme.text
	inputBox.TextSize = 14
	inputBox.Font = Enum.Font.Gotham
	inputBox.TextXAlignment = Enum.TextXAlignment.Left
	inputBox.ClearTextOnFocus = false
	inputBox.Parent = inputFrame
	createCorner(10).Parent = inputBox
	createStroke(UI_CONFIG.theme.border, 1).Parent = inputBox

	local sendBtn = Instance.new("TextButton")
	sendBtn.Name = "SendButton"
	sendBtn.Size = UDim2.fromOffset(84, 44)
	sendBtn.Position = UDim2.new(1, -92, 0.5, -22)
	sendBtn.BackgroundColor3 = UI_CONFIG.theme.primary
	sendBtn.BackgroundTransparency = 0.2
	sendBtn.Text = "SEND"
	sendBtn.TextColor3 = UI_CONFIG.theme.text
	sendBtn.TextSize = 13
	sendBtn.Font = Enum.Font.GothamBold
	sendBtn.ZIndex = 13
	sendBtn.Parent = inputFrame
	createCorner(10).Parent = sendBtn
	createStroke(UI_CONFIG.theme.primary, 1).Parent = sendBtn

	-- Chat functions
	local function addChatMessage(role, content, timestamp)
		local msgFrame = Instance.new("Frame")
		msgFrame.Size = UDim2.new(1, 0, 0, 0)
		msgFrame.BackgroundTransparency = 1
		msgFrame.AutomaticSize = Enum.AutomaticSize.Y
		msgFrame.Parent = chatScroll

		local isUser = role == "user"
		local bubbleColor = isUser and UI_CONFIG.theme.primary or UI_CONFIG.theme.secondary
		local align = isUser and Enum.HorizontalAlignment.Right or Enum.HorizontalAlignment.Left
		local textColor = UI_CONFIG.theme.text

		local bubble = Instance.new("Frame")
		bubble.Size = UDim2.new(0, 0, 0, 0)
		bubble.AutomaticSize = Enum.AutomaticSize.XY
		bubble.BackgroundColor3 = bubbleColor
		bubble.BackgroundTransparency = 0.3
		createCorner(14).Parent = bubble
		createStroke(bubbleColor, 1).Parent = bubble
		bubble.Parent = msgFrame

		local msgLayout = Instance.new("UIListLayout")
		msgLayout.HorizontalAlignment = align
		msgLayout.Parent = msgFrame

		local roleLabel = Instance.new("TextLabel")
		roleLabel.Size = UDim2.fromOffset(0, 18)
		roleLabel.BackgroundTransparency = 1
		roleLabel.Text = isUser and "YOU" or "GOD AI"
		roleLabel.TextColor3 = bubbleColor
		roleLabel.TextSize = 10
		roleLabel.Font = Enum.Font.GothamBold
		roleLabel.TextXAlignment = Enum.TextXAlignment.Left
		roleLabel.Parent = bubble

		local contentLabel = Instance.new("TextLabel")
		contentLabel.Size = UDim2.fromOffset(0, 0)
		contentLabel.BackgroundTransparency = 1
		contentLabel.Text = content
		contentLabel.TextColor3 = textColor
		contentLabel.TextSize = 13
		contentLabel.Font = Enum.Font.Gotham
		contentLabel.TextXAlignment = Enum.TextXAlignment.Left
		contentLabel.TextWrapped = true
		contentLabel.AutomaticSize = Enum.AutomaticSize.XY
		contentLabel.Parent = bubble

		local timeLabel = Instance.new("TextLabel")
		timeLabel.Size = UDim2.fromOffset(0, 14)
		timeLabel.BackgroundTransparency = 1
		timeLabel.Text = formatTime(timestamp or tick())
		timeLabel.TextColor3 = UI_CONFIG.theme.textDim
		timeLabel.TextSize = 9
		timeLabel.Font = Enum.Font.GothamMono
		timeLabel.TextXAlignment = Enum.TextXAlignment.Left
		timeLabel.Parent = bubble

		-- Padding inside bubble
		local bubblePadding = Instance.new("UIPadding")
		bubblePadding.PaddingTop = UDim.new(0, 8)
		bubblePadding.PaddingBottom = UDim.new(0, 8)
		bubblePadding.PaddingLeft = UDim.new(0, 12)
		bubblePadding.PaddingRight = UDim.new(0, 12)
		bubblePadding.Parent = bubble

		-- Max width constraint
		local constraint = Instance.new("UISizeConstraint")
		constraint.MaxSize = Vector2.new(500, math.huge)
		constraint.Parent = bubble

		-- Auto-scroll to bottom
		task.wait()
		chatScroll.CanvasPosition = Vector2.new(0, chatScroll.AbsoluteCanvasSize.Y)
	end

	sendBtn.MouseButton1Click:Connect(function()
		local text = inputBox.Text
		if text and text ~= "" then
			inputBox.Text = ""
			addChatMessage("user", text, tick())

			-- Send to God AI
			task.spawn(function()
				local success, response = remotes.aiChat:InvokeServer(text)
				if success then
					local content = type(response) == "table" and response.raw or tostring(response)
					addChatMessage("assistant", content, tick())
				else
					addChatMessage("assistant", "⚠️ Error: " .. tostring(response), tick())
				end
			end)
		end
	end)

	inputBox.FocusLost:Connect(function(enterPressed)
		if enterPressed then
			sendBtn.MouseButton1Click:Fire()
		end
	end)

	-- Welcome message
	addChatMessage("assistant", "🌌 God AI World Director online. How may I assist you, Creator?", tick())
end

-- ===== WORLD CONTROL TAB =====
function setupWorldControlTab()
	local page = tabPages.world_control

	-- Weather control
	local weatherSection = createSection(page, "WEATHER CONTROL", UI_CONFIG.theme.secondary)

	local weatherGrid = Instance.new("Frame")
	weatherGrid.Size = UDim2.new(1, 0, 0, 100)
	weatherGrid.BackgroundTransparency = 1
	weatherGrid.Parent = weatherSection

	local weatherLayout = Instance.new("UIGridLayout")
	weatherLayout.CellSize = UDim2.fromOffset(160, 44)
	weatherLayout.CellPadding = UDim2.fromOffset(12, 12)
	weatherLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
	weatherLayout.Parent = weatherGrid

	local weathers = {
		{"☀️ Clear", "clear", 300},
		{"🌧️ Rain", "rain", 300},
		{"⛈️ Storm", "storm", 300},
		{"❄️ Snow", "snow", 300},
		{"🌫️ Fog", "fog", 300},
		{"🌈 Aurora", "aurora", 600},
	}

	for _, w in ipairs(weathers) do
		local btn = createActionButton(weatherGrid, w[1], w[3] .. "s", UI_CONFIG.theme.secondary)
		btn.MouseButton1Click:Connect(function()
			executeCommand("weather", w[2], w[3])
		end)
	end

	-- Time control
	local timeSection = createSection(page, "TIME CONTROL", UI_CONFIG.theme.accent)

	local timeGrid = Instance.new("Frame")
	timeGrid.Size = UDim2.new(1, 0, 0, 100)
	timeGrid.BackgroundTransparency = 1
	timeGrid.Parent = timeSection

	local timeLayout = Instance.new("UIGridLayout")
	timeLayout.CellSize = UDim2.fromOffset(160, 44)
	timeLayout.CellPadding = UDim2.fromOffset(12, 12)
	timeLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
	timeLayout.Parent = timeGrid

	local times = {
		{"🌅 Dawn (6:00)", "dawn"},
		{"☀️ Noon (12:00)", "noon"},
		{"🌇 Dusk (18:00)", "dusk"},
		{"🌙 Midnight (0:00)", "midnight"},
	}

	for _, t in ipairs(times) do
		local btn = createActionButton(timeGrid, t[1], "", UI_CONFIG.theme.accent)
		btn.MouseButton1Click:Connect(function()
			executeCommand("time", t[2])
		end)
	end

	-- Spawning
	local spawnSection = createSection(page, "ENTITY SPAWNING", UI_CONFIG.theme.primary)

	local spawnGrid = Instance.new("Frame")
	spawnGrid.Size = UDim2.new(1, 0, 0, 100)
	spawnGrid.BackgroundTransparency = 1
	spawnGrid.Parent = spawnSection

	local spawnLayout = Instance.new("UIGridLayout")
	spawnLayout.CellSize = UDim2.fromOffset(180, 44)
	spawnLayout.CellPadding = UDim2.fromOffset(12, 12)
	spawnLayout.HorizontalAlignment = Enum.HorizontalAlignment.Center
	spawnLayout.Parent = spawnGrid

	local entities = {
		{"🏰 Arcade Cabinet", "arcade_cabinet"},
		{"💰 Coin Pile", "coin_pile"},
		{"⭐ VIP Pad", "vip_pad"},
		{"🎁 Reward Chest", "reward_chest"},
		{"👾 NPC Bot", "npc_bot"},
		{"🎪 Event Marker", "event_marker"},
	}

	for _, e in ipairs(entities) do
		local btn = createActionButton(spawnGrid, e[1], "", UI_CONFIG.theme.primary)
		btn.MouseButton1Click:Connect(function()
			executeCommand("spawn", e[2])
		end)
	end

	-- Announcements
	local announceSection = createSection(page, "ANNOUNCEMENTS", UI_CONFIG.theme.warning)

	local announceInput = Instance.new("TextBox")
	announceInput.Size = UDim2.new(1, -120, 0, 44)
	announceInput.BackgroundColor3 = UI_CONFIG.theme.background
	announceInput.BackgroundTransparency = 0.2
	announceInput.PlaceholderText = "Enter announcement message..."
	announceInput.PlaceholderColor3 = UI_CONFIG.theme.textDim
	announceInput.Text = ""
	announceInput.TextColor3 = UI_CONFIG.theme.text
	announceInput.TextSize = 14
	announceInput.Font = Enum.Font.Gotham
	announceInput.Parent = announceSection
	createCorner(10).Parent = announceInput
	createStroke(UI_CONFIG.theme.border, 1).Parent = announceInput

	local announceBtn = createActionButton(announceSection, "📢 BROADCAST TO ALL", "", UI_CONFIG.theme.warning)
	announceBtn.Size = UDim2.fromOffset(200, 44)
	announceBtn.MouseButton1Click:Connect(function()
		if announceInput.Text ~= "" then
			executeCommand("announce", announceInput.Text, "ALL")
			announceInput.Text = ""
		end
	end)
end

-- ===== MISSIONS TAB =====
function setupMissionsTab()
	local page = tabPages.missions

	local missionList = Instance.new("Frame")
	missionList.Name = "MissionList"
	missionList.Size = UDim2.new(1, 0, 1, -60)
	missionList.BackgroundTransparency = 1
	missionList.Parent = page

	local listLayout = Instance.new("UIListLayout")
	listLayout.Padding = UDim.new(0, 8)
	listLayout.Parent = missionList

	-- Create mission button
	local createBtn = createActionButton(page, "➕ CREATE NEW MISSION", "", UI_CONFIG.theme.accent)
	createBtn.Size = UDim2.fromOffset(240, 44)
	createBtn.Position = UDim2.new(0.5, -120, 1, -50)
	createBtn.AnchorPoint = Vector2.new(0.5, 0)
	createBtn.Parent = page
	createBtn.MouseButton1Click:Connect(function()
		showMissionCreator()
	end)
end

function refreshMissions()
	-- This would fetch from server via RemoteFunction
	-- For now, placeholder
end

function showMissionCreator()
	-- Modal for creating missions
	print("Mission creator opened")
end

-- ===== ASSETS TAB =====
function setupAssetsTab()
	local page = tabPages.assets

	local label = Instance.new("TextLabel")
	label.Size = UDim2.new(1, 0, 0, 40)
	label.BackgroundTransparency = 1
	label.Text = "📦 ASSET REGISTRY & DEPLOYMENT\n(Connects to GodAI_AssetRegistry)"
	label.TextColor3 = UI_CONFIG.theme.textDim
	label.TextSize = 14
	label.Font = Enum.Font.Gotham
	label.TextWrapped = true
	label.Parent = page
end

-- ===== SETTINGS TAB =====
function setupSettingsTab()
	local page = tabPages.settings

	-- AI Bridge Toggle
	local bridgeSection = createSection(page, "EXTERNAL AI BRIDGE", UI_CONFIG.theme.primary)

	local toggleFrame = Instance.new("Frame")
	toggleFrame.Size = UDim2.new(1, 0, 0, 50)
	toggleFrame.BackgroundTransparency = 1
	toggleFrame.Parent = bridgeSection

	local toggleLabel = Instance.new("TextLabel")
	toggleLabel.Size = UDim2.new(1, -80, 1, 0)
	toggleLabel.BackgroundTransparency = 1
	toggleLabel.Text = "FreeLLMAPI Connection"
	toggleLabel.TextColor3 = UI_CONFIG.theme.text
	toggleLabel.TextSize = 14
	toggleLabel.Font = Enum.Font.GothamMedium
	toggleLabel.TextXAlignment = Enum.TextXAlignment.Left
	toggleLabel.Parent = toggleFrame

	local toggleBtn = Instance.new("TextButton")
	toggleBtn.Size = UDim2.fromOffset(70, 32)
	toggleBtn.Position = UDim2.new(1, -70, 0.5, -16)
	toggleBtn.BackgroundColor3 = UI_CONFIG.theme.success
	toggleBtn.Text = "ON"
	toggleBtn.TextColor3 = UI_CONFIG.theme.text
	toggleBtn.TextSize = 12
	toggleBtn.Font = Enum.Font.GothamBold
	toggleBtn.Parent = toggleFrame
	createCorner(16).Parent = toggleBtn

	local bridgeEnabled = true
	toggleBtn.MouseButton1Click:Connect(function()
		bridgeEnabled = not bridgeEnabled
		toggleBtn.Text = bridgeEnabled and "ON" or "OFF"
		toggleBtn.BackgroundColor3 = bridgeEnabled and UI_CONFIG.theme.success or UI_CONFIG.theme.error
		executeCommand("aibridge", bridgeEnabled)
	end)

	-- Version info
	local versionSection = createSection(page, "VERSION INFO", UI_CONFIG.theme.textDim)

	local versionInfo = Instance.new("TextLabel")
	versionInfo.Size = UDim2.new(1, 0, 0, 100)
	versionInfo.BackgroundTransparency = 1
	versionInfo.Text = [[God AI World Director v2.0.0
FreeLLMAPI Bridge: Connected
Owner ID: 1358487011 (IMDE)
Build: Arcade Hub × Project Perfect World
Roblox Studio Lite Compatible]]
	versionInfo.TextColor3 = UI_CONFIG.theme.textDim
	versionInfo.TextSize = 13
	versionInfo.Font = Enum.Font.Gotham
	versionInfo.TextXAlignment = Enum.TextXAlignment.Left
	versionInfo.TextYAlignment = Enum.TextYAlignment.Top
	versionInfo.Parent = versionSection
end

-- ===== HELPER FUNCTIONS =====
function createSection(parent, title, color)
	local section = Instance.new("Frame")
	section.Size = UDim2.new(1, 0, 0, 0)
	section.AutomaticSize = Enum.AutomaticSize.Y
	section.BackgroundTransparency = 1
	section.Parent = parent

	local layout = Instance.new("UIListLayout")
	layout.Padding = UDim.new(0, 8)
	layout.Parent = section

	local titleLabel = Instance.new("TextLabel")
	titleLabel.Size = UDim2.new(1, 0, 0, 28)
	titleLabel.BackgroundTransparency = 1
	titleLabel.Text = title
	titleLabel.TextColor3 = color
	titleLabel.TextSize = 13
	titleLabel.Font = Enum.Font.GothamBold
	titleLabel.TextXAlignment = Enum.TextXAlignment.Left
	titleLabel.Parent = section

	-- Accent line
	local line = Instance.new("Frame")
	line.Size = UDim2.new(1, 0, 0, 2)
	line.BackgroundColor3 = color
	line.BackgroundTransparency = 0.5
	line.BorderSizePixel = 0
	line.Parent = section

	return section
end

function createActionButton(parent, text, subtitle, color)
	local btn = Instance.new("TextButton")
	btn.Size = UDim2.fromOffset(180, 44)
	btn.BackgroundColor3 = color
	btn.BackgroundTransparency = 0.3
	btn.Text = ""
	btn.ZIndex = 13
	btn.Parent = parent
	createCorner(10).Parent = btn
	createStroke(color, 1).Parent = btn

	local mainText = Instance.new("TextLabel")
	mainText.Size = UDim2.new(1, -16, 0, 22)
	mainText.Position = UDim2.fromOffset(8, subtitle ~= "" and 2 or 11)
	mainText.BackgroundTransparency = 1
	mainText.Text = text
	mainText.TextColor3 = UI_CONFIG.theme.text
	mainText.TextSize = 13
	mainText.Font = Enum.Font.GothamSemibold
	mainText.TextXAlignment = Enum.TextXAlignment.Center
	mainText.Parent = btn

	if subtitle ~= "" then
		local subText = Instance.new("TextLabel")
		subText.Size = UDim2.new(1, -16, 0, 16)
		subText.Position = UDim2.fromOffset(8, 24)
		subText.BackgroundTransparency = 1
		subText.Text = subtitle
		subText.TextColor3 = UI_CONFIG.theme.textDim
		subText.TextSize = 10
		subText.Font = Enum.Font.Gotham
		subText.TextXAlignment = Enum.TextXAlignment.Center
		subText.Parent = btn
	end

	btn.MouseEnter:Connect(function()
		tween(btn, {BackgroundTransparency = 0, Size = UDim2.fromOffset(188, 48)}, 0.15)
	end)
	btn.MouseLeave:Connect(function()
		tween(btn, {BackgroundTransparency = 0.3, Size = UDim2.fromOffset(180, 44)}, 0.15)
	end)

	return btn
end

function handleQuickAction(action)
	if action == "observe" then
		executeCommand("observetoggle")
	elseif action == "weather" then
		switchTab("world_control")
	elseif action == "announce" then
		switchTab("world_control")
	elseif action == "mission" then
		switchTab("missions")
	end
end

function executeCommand(command, ...)
	local args = {...}
	task.spawn(function()
		local success, result = remotes.ownerCommand:InvokeServer(command, unpack(args))
		if not success then
			warn("[OwnerCommandCenter] Command failed:", result)
		end
	end)
end

function formatTime(timestamp)
	local diff = tick() - timestamp
	if diff < 60 then return math.floor(diff) .. "s ago" end
	if diff < 3600 then return math.floor(diff/60) .. "m ago" end
	if diff < 86400 then return math.floor(diff/3600) .. "h ago" end
	return math.floor(diff/86400) .. "d ago"
end

-- ===== OPEN/CLOSE HANDLING =====
function openUI()
	if isOpen then return end
	isOpen = true

	backdrop.Visible = true
	mainFrame.Visible = true

	-- Animate in
	backdrop.BackgroundTransparency = 1
	tween(backdrop, {BackgroundTransparency = 0.7}, 0.3)

	mainFrame.Size = UDim2.fromOffset(0, 0)
	tween(mainFrame, {Size = UDim2.fromOffset(900, 600)}, 0.4, Enum.EasingStyle.Back, Enum.EasingDirection.Out)

	switchTab("dashboard")
end

function closeUI()
	if not isOpen then return end
	isOpen = false

	tween(backdrop, {BackgroundTransparency = 1}, 0.2)
	tween(mainFrame, {Size = UDim2.fromOffset(0, 0)}, 0.2, Enum.EasingStyle.Back, Enum.EasingDirection.In)

	task.delay(0.25, function()
		backdrop.Visible = false
		mainFrame.Visible = false
	end)
end

closeBtn.MouseButton1Click:Connect(closeUI)
backdrop.MouseButton1Click:Connect(closeUI)

-- Toggle with Insert key (or customize)
UserInputService.InputBegan:Connect(function(input, gameProcessed)
	if gameProcessed then return end
	if input.KeyCode == Enum.KeyCode.Insert then
		if player.UserId == OWNER_ID then
			if isOpen then closeUI() else openUI() end
		end
	end
end)

-- Handle incoming data from server
remotes.worldStatus.OnClientEvent:Connect(function(data)
	worldData = data
	if currentTab == "dashboard" then
		refreshDashboard()
	end
end)

remotes.announcement.OnClientEvent:Connect(function(data)
	-- Show notification
	print("[Announcement]", data.message)
end)

remotes.weatherChange.OnClientEvent:Connect(function(data)
	print("[Weather]", data.weatherType, data.duration)
end)

remotes.missionUpdate.OnClientEvent:Connect(function(data)
	print("[Mission]", data.action, data.mission)
	if currentTab == "missions" then
		refreshMissions()
	end
end)

remotes.eventTrigger.OnClientEvent:Connect(function(data)
	print("[Event]", data.action, data.event)
end)

-- Initialize tabs
setupAIChatTab()
setupWorldControlTab()
setupMissionsTab()
setupAssetsTab()
setupSettingsTab()

-- Auto-open for owner (optional)
if player.UserId == OWNER_ID then
	task.wait(2)
	openUI()
end

print("[OwnerCommandCenter] Loaded for", player.Name, player.UserId == OWNER_ID and "(OWNER)" or "")