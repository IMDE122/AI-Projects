import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import cors from 'cors';
import os from 'os';
import { fileURLToPath, pathToFileURL } from 'url';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Configuration
const PORT = process.env.PORT || 8765;
const HOME = process.env.HOME || os.homedir();
const BRIDGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UPLOAD_DIR = path.join(BRIDGE_ROOT, 'uploads');
const DOWNLOAD_DIR = path.join(BRIDGE_ROOT, 'downloads');
const TEMP_DIR = path.join(BRIDGE_ROOT, 'temp');
const SKILLS_DIR = path.join(BRIDGE_ROOT, 'skills');
const IMDE_ECOSYSTEM = path.join(HOME, '.claude/imde-ecosystem');

// Resolve a user-supplied name inside a base directory; null if it escapes it
function safeJoin(base, name) {
  if (typeof name !== 'string' || !name || name.includes('\0')) return null;
  const full = path.resolve(base, name);
  return full.startsWith(base + path.sep) ? full : null;
}

// Ensure directories exist
[UPLOAD_DIR, DOWNLOAD_DIR, TEMP_DIR, SKILLS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Multer for file uploads - keep original filename
const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    // Use original filename, handle collisions by adding timestamp
    const originalName = file.originalname;
    const filePath = path.join(UPLOAD_DIR, originalName);
    if (fs.existsSync(filePath)) {
      const ext = path.extname(originalName);
      const base = path.basename(originalName, ext);
      const timestamp = Date.now();
      cb(null, `${base}-${timestamp}${ext}`);
    } else {
      cb(null, originalName);
    }
  }
});
const upload = multer({ storage, limits: { fileSize: 500 * 1024 * 1024 } });

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(BRIDGE_ROOT, 'client')));

// ==================== CONNECTED CLIENTS ====================
const clients = new Map();
let clientId = 0;

wss.on('connection', (ws, req) => {
  const id = ++clientId;
  const clientInfo = {
    id,
    ws,
    connected: new Date(),
    capabilities: [],
    currentTask: null
  };
  clients.set(id, clientInfo);
  console.log(`[${new Date().toISOString()}] Client connected: ${id} (Total: ${clients.size})`);

  ws.on('message', async (data) => {
    try {
      const msg = JSON.parse(data);
      await handleMessage(id, msg);
    } catch (e) {
      console.error('Message parse error:', e);
      sendSafe(id, { type: 'error', message: 'Invalid message format' });
    }
  });

  ws.on('close', () => {
    clients.delete(id);
    console.log(`[${new Date().toISOString()}] Client disconnected: ${id} (Total: ${clients.size})`);
  });

  ws.on('error', (e) => {
    console.error(`WebSocket error for client ${id}:`, e.message);
  });

  // Send welcome
  sendSafe(id, { type: 'welcome', clientId: id, serverTime: Date.now() });
});

// Safe send that doesn't throw
function sendSafe(clientId, msg) {
  const client = clients.get(clientId);
  if (client && client.ws.readyState === 1) {
    try {
      client.ws.send(JSON.stringify(msg));
    } catch (e) {
      console.error(`Send error for client ${clientId}:`, e.message);
    }
  }
}

// ==================== MESSAGE HANDLING ====================
async function handleMessage(clientId, msg) {
  const client = clients.get(clientId);
  if (!client) return;

  switch (msg.type) {
    case 'register':
      client.capabilities = msg.capabilities || [];
      client.userAgent = msg.userAgent;
      sendSafe(clientId, { type: 'registered', serverCapabilities: getServerCapabilities() });
      console.log(`Client ${clientId} registered with capabilities:`, client.capabilities);
      break;

    case 'screen_frame':
      await handleScreenFrame(clientId, msg);
      break;

    case 'upload_complete':
      await handleUploadComplete(clientId, msg);
      break;

    case 'download_request':
      await handleDownloadRequest(clientId, msg);
      break;

    case 'execute_skill':
      await handleExecuteSkill(clientId, msg);
      break;

    case 'execute_tool':
      await handleExecuteTool(clientId, msg);
      break;

    case 'run_agent_task':
      await handleAgentTask(clientId, msg);
      break;

    case 'scan_local':
      await handleLocalScan(clientId, msg);
      break;

    case 'get_ecosystem_status':
      sendSafe(clientId, { type: 'ecosystem_status', data: getEcosystemStatus() });
      break;

    case 'list_agents':
      await handleListAgents(clientId);
      break;

    case 'list_skills':
      await handleListSkills(clientId);
      break;

    case 'list_tools':
      await handleListTools(clientId);
      break;

    case 'execute':
      await handleExecute(clientId, msg);
      break;

    case 'custom_task':
      await handleCustomTask(clientId, msg);
      break;

    case 'ping':
      sendSafe(clientId, { type: 'pong', timestamp: Date.now() });
      break;

    default:
      console.log('Unknown message type:', msg.type);
  }
}

// ==================== HANDLERS ====================
async function handleScreenFrame(clientId, msg) {
  const client = clients.get(clientId);
  client.lastFrame = msg;

  broadcast({ type: 'screen_update', clientId, frame: msg.frame, timestamp: msg.timestamp }, clientId);

  if (client.currentTask && client.currentTask.type === 'vision') {
    await processVisionTask(clientId, msg);
  }
}

async function handleUploadComplete(clientId, msg) {
  const { fileId, originalName, mimeType, size } = msg;
  const src = safeJoin(UPLOAD_DIR, fileId);
  const dest = safeJoin(UPLOAD_DIR, `${fileId}_${path.basename(String(originalName || ''))}`);

  try {
    if (!src || !dest) throw new Error('Invalid file name');
    await fs.promises.rename(src, dest);
    sendSafe(clientId, { type: 'upload_confirmed', fileId, path: dest });

    if (mimeType && (mimeType.startsWith('image/') || mimeType.startsWith('video/'))) {
      await scanMediaFile(clientId, dest, mimeType);
    }
  } catch (e) {
    console.error('Upload complete error:', e);
    sendSafe(clientId, { type: 'error', message: `Upload confirm failed: ${e.message}` });
  }
}

async function handleDownloadRequest(clientId, msg) {
  const { filePath, fileName } = msg;
  const fullPath = safeJoin(DOWNLOAD_DIR, filePath) || safeJoin(UPLOAD_DIR, filePath);

  try {
    if (!fullPath) throw new Error('Invalid path');
    await fs.promises.access(fullPath);
    const stat = await fs.promises.stat(fullPath);
    const base64 = (await fs.promises.readFile(fullPath)).toString('base64');
    sendSafe(clientId, {
      type: 'download_ready',
      fileName: fileName || path.basename(fullPath),
      size: stat.size,
      data: base64
    });
  } catch (e) {
    sendSafe(clientId, { type: 'error', message: 'File not found' });
  }
}

async function handleExecuteSkill(clientId, msg) {
  const { skillName, params } = msg;
  const client = clients.get(clientId);

  sendSafe(clientId, { type: 'skill_started', skillName });

  try {
    const result = await executeSkill(skillName, params || {});
    sendSafe(clientId, { type: 'skill_completed', skillName, result });
  } catch (e) {
    console.error(`Skill error ${skillName}:`, e);
    sendSafe(clientId, { type: 'skill_error', skillName, error: e.message });
  }
}

async function handleExecuteTool(clientId, msg) {
  const { toolName, args, env } = msg;

  sendSafe(clientId, { type: 'tool_started', toolName });

  try {
    const result = await executeTool(toolName, args || [], env || {});
    sendSafe(clientId, { type: 'tool_completed', toolName, result });
  } catch (e) {
    console.error(`Tool error ${toolName}:`, e);
    sendSafe(clientId, { type: 'tool_error', toolName, error: e.message });
  }
}

async function handleAgentTask(clientId, msg) {
  const { task, agents: agentIds, team } = msg;
  const client = clients.get(clientId);

  client.currentTask = { type: 'agent_task', task, agentIds, team, startTime: Date.now() };
  sendSafe(clientId, { type: 'task_started', taskId: client.currentTask.startTime });

  try {
    const result = await runAgentWorkflow(task, agentIds, team);
    client.currentTask = null;
    sendSafe(clientId, { type: 'task_completed', result });
  } catch (e) {
    client.currentTask = null;
    console.error('Agent task error:', e);
    sendSafe(clientId, { type: 'task_error', error: e.message });
  }
}

async function handleLocalScan(clientId, msg) {
  const { recursive } = msg;
  const paths = Array.isArray(msg.paths) ? msg.paths : [];
  const results = [];

  for (const p of paths) {
    try {
      const fullPath = path.resolve(p);
      const files = await scanDirectory(fullPath, recursive !== false);
      results.push({ path: p, files, count: files.length });
    } catch (e) {
      results.push({ path: p, error: e.message });
    }
  }

  sendSafe(clientId, { type: 'scan_results', results });
}

// ==================== LIST HANDLERS ====================
async function handleListAgents(clientId) {
  try {
    const agentsRegistryData = await fs.promises.readFile(
      path.join(IMDE_ECOSYSTEM, 'registry/agents.json'), 'utf8'
    );
    const agentsRegistry = JSON.parse(agentsRegistryData);
    sendSafe(clientId, { type: 'agents_list', agents: agentsRegistry.agents });
  } catch (e) {
    sendSafe(clientId, { type: 'error', message: `Failed to load agents: ${e.message}` });
  }
}

async function handleListSkills(clientId) {
  try {
    const skillsRegistryData = await fs.promises.readFile(
      path.join(IMDE_ECOSYSTEM, 'registry/skills.json'), 'utf8'
    );
    const skillsRegistry = JSON.parse(skillsRegistryData);
    sendSafe(clientId, { type: 'skills_list', skills: skillsRegistry.skills });
  } catch (e) {
    sendSafe(clientId, { type: 'error', message: `Failed to load skills: ${e.message}` });
  }
}

async function handleListTools(clientId) {
  try {
    const toolsRegistryData = await fs.promises.readFile(
      path.join(IMDE_ECOSYSTEM, 'registry/tools.json'), 'utf8'
    );
    const toolsRegistry = JSON.parse(toolsRegistryData);
    sendSafe(clientId, { type: 'tools_list', tools: toolsRegistry.tools });
  } catch (e) {
    sendSafe(clientId, { type: 'error', message: `Failed to load tools: ${e.message}` });
  }
}

async function handleExecute(clientId, msg) {
  const { name, params } = msg;
  try {
    if (name === 'list_agents') await handleListAgents(clientId);
    else if (name === 'list_skills') await handleListSkills(clientId);
    else if (name === 'list_tools') await handleListTools(clientId);
    else sendSafe(clientId, { type: 'error', message: `Unknown execute command: ${name}` });
  } catch (e) {
    sendSafe(clientId, { type: 'error', message: e.message });
  }
}

// ==================== SKILL EXECUTION ====================
async function executeSkill(skillName, params) {
  if (typeof skillName !== 'string' || skillName !== path.basename(skillName)) {
    throw new Error(`Invalid skill name: ${skillName}`);
  }
  const skillPaths = [
    path.join(SKILLS_DIR, `${skillName}.js`),
    path.join(IMDE_ECOSYSTEM, 'skills', skillName, 'index.js'),
    path.join(HOME, '.claude/skills', skillName, 'index.js')
  ];

  let skillModule = null;
  for (const p of skillPaths) {
    try {
      await fs.promises.access(p);
      skillModule = await import(pathToFileURL(p).href);
      break;
    } catch (e) {
      if (e.code !== 'ENOENT') console.error(`Skill load error (${p}):`, e.message);
    }
  }

  if (!skillModule) {
    try {
      const registryData = await fs.promises.readFile(
        path.join(IMDE_ECOSYSTEM, 'registry/skills.json'), 'utf8'
      );
      const registry = JSON.parse(registryData);
      const skill = registry.skills.find(s => s.id === skillName || s.name === skillName);
      if (skill) {
        return await executeDynamicSkill(skill, params);
      }
    } catch (e) {}
    throw new Error(`Skill not found: ${skillName}`);
  }

  const mod = skillModule.default || skillModule;
  if (typeof mod.execute === 'function') {
    return await mod.execute(params);
  }
  return await mod(params);
}

async function executeDynamicSkill(skill, params) {
  const category = skill.category || 'general';

  switch (category) {
    case 'video':
    case 'media':
      return await executeMediaSkill(skill, params);
    case 'research':
      return await executeResearchSkill(skill, params);
    case 'code':
      return await executeCodeSkill(skill, params);
    default:
      return { success: true, message: `Skill ${skill.name} executed`, params };
  }
}

async function executeMediaSkill(skill, params) {
  const tool = params.tool || 'fal_media.py';
  return await executeTool(tool, params.args || params);
}

async function executeResearchSkill(skill, params) {
  const query = params.query || params.topic;
  return {
    success: true,
    skill: skill.name,
    query,
    result: `Research completed for: ${query}. Use browser to view results.`
  };
}

async function executeCodeSkill(skill, params) {
  return { success: true, skill: skill.name, result: 'Code skill executed' };
}

// ==================== TOOL EXECUTION ====================
async function executeTool(toolName, args = [], env = {}) {
  if (typeof toolName !== 'string' || toolName !== path.basename(toolName)) {
    throw new Error(`Invalid tool name: ${toolName}`);
  }
  const toolPaths = [
    path.join(BRIDGE_ROOT, '../../OpenMontage/tools', toolName),
    path.join(BRIDGE_ROOT, '../tools', toolName),
    path.join(HOME, 'AI-Projects/OpenMontage/tools', toolName)
  ];

  let toolPath = null;
  for (const p of toolPaths) {
    try {
      await fs.promises.access(p);
      toolPath = p;
      break;
    } catch (e) {}
  }

  if (!toolPath) {
    throw new Error(`Tool not found: ${toolName}`);
  }

  return new Promise((resolve, reject) => {
    const isPython = toolPath.endsWith('.py');
    const cmd = isPython ? 'python3' : 'node';
    const child = spawn(cmd, [toolPath, ...args], {
      env: { ...process.env, ...env },
      cwd: path.dirname(toolPath),
      timeout: 300000
    });

    let stdout = '', stderr = '';
    child.stdout.on('data', d => stdout += d.toString());
    child.stderr.on('data', d => stderr += d.toString());

    child.on('close', code => {
      if (code === 0) {
        try { resolve(JSON.parse(stdout)); } catch { resolve({ output: stdout }); }
      } else {
        reject(new Error(stderr || `Exit code ${code}`));
      }
    });

    child.on('error', reject);
  });
}

// ==================== AGENT WORKFLOW ====================
async function runAgentWorkflow(task, agentIds, team) {
  const agentsRegistryData = await fs.promises.readFile(
    path.join(IMDE_ECOSYSTEM, 'registry/agents.json'), 'utf8'
  );
  const agentsRegistry = JSON.parse(agentsRegistryData);

  const teamsRegistryData = await fs.promises.readFile(
    path.join(IMDE_ECOSYSTEM, 'registry/teams.json'), 'utf8'
  );
  const teamsRegistry = JSON.parse(teamsRegistryData);

  let agents;
  if (agentIds) {
    agents = agentIds.map(id => agentsRegistry.agents.find(a => a.id === id)).filter(Boolean);
  } else if (team) {
    const norm = v => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/team$/, '');
    const t = teamsRegistry.teams.find(t => t.id === team || norm(t.id) === norm(team) || norm(t.name) === norm(team));
    if (!t) throw new Error(`Team not found: ${team}`);
    agents = t.members.map(id => agentsRegistry.agents.find(a => a.id === id)).filter(Boolean);
  } else {
    agents = agentsRegistry.agents;
  }

  const results = [];
  for (const agent of agents) {
    const result = await simulateAgentWork(agent, task);
    results.push({ agent: agent.id, result });
  }

  return { task, team: team || 'custom', agents: agents.map(a => a.id), results };
}

async function simulateAgentWork(agent, task) {
  return {
    agent: agent.id,
    role: agent.role,
    task: task.substring(0, 50),
    status: 'completed',
    output: `${agent.name} processed: ${task}`,
    skillsUsed: (agent.capabilities || []).slice(0, 3)
  };
}

// ==================== CUSTOM TASK HANDLER ====================
async function handleCustomTask(clientId, msg) {
  const { task } = msg;
  const client = clients.get(clientId);

  if (!task) {
    sendSafe(clientId, { type: 'custom_task_error', error: 'No task provided' });
    return;
  }

  sendSafe(clientId, { type: 'task_started', taskId: Date.now() });

  try {
    // Use the full project team for custom tasks (team ID: full-project-team)
    const result = await runAgentWorkflow(task, null, 'full-project-team');

    sendSafe(clientId, {
      type: 'custom_task_result',
      result: {
        task,
        agents: result.agents,
        results: result.results,
        completedAt: new Date().toISOString()
      }
    });
  } catch (e) {
    sendSafe(clientId, { type: 'custom_task_error', error: e.message });
  }
}

// ==================== VISION PROCESSING ====================
async function processVisionTask(clientId, frame) {
  const client = clients.get(clientId);
  if (client.currentTask?.onFrame) {
    client.currentTask.onFrame(frame);
  }
}

async function scanMediaFile(clientId, filePath, mimeType) {
  sendSafe(clientId, { type: 'scan_started', file: path.basename(filePath) });

  try {
    const result = await executeTool('fal_media.py', ['analyze', filePath]);
    sendSafe(clientId, { type: 'scan_completed', file: path.basename(filePath), result });
  } catch (e) {
    sendSafe(clientId, { type: 'scan_error', file: path.basename(filePath), error: e.message });
  }
}

// ==================== UTILITIES ====================
async function scanDirectory(dir, recursive) {
  const files = [];
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && recursive) {
      const subFiles = await scanDirectory(fullPath, true);
      files.push(...subFiles);
    } else {
      const stat = await fs.promises.stat(fullPath);
      files.push({
        name: entry.name,
        path: fullPath,
        size: stat.size,
        modified: stat.mtime,
        ext: path.extname(entry.name)
      });
    }
  }
  return files;
}

function getServerCapabilities() {
  return {
    upload: true,
    download: true,
    screenCapture: true,
    skills: true,
    tools: true,
    agents: true,
    localScan: true,
    vision: true,
    maxFileSize: '500MB'
  };
}

function getEcosystemStatus() {
  try {
    const agents = JSON.parse(fs.readFileSync(
      path.join(IMDE_ECOSYSTEM, 'registry/agents.json'), 'utf8'
    ));
    const teams = JSON.parse(fs.readFileSync(
      path.join(IMDE_ECOSYSTEM, 'registry/teams.json'), 'utf8'
    ));
    const skills = JSON.parse(fs.readFileSync(
      path.join(IMDE_ECOSYSTEM, 'registry/skills.json'), 'utf8'
    ));
    return {
      agents: agents.agents.length,
      teams: teams.teams.length,
      skills: skills.skills.length,
      ecosystemPath: IMDE_ECOSYSTEM
    };
  } catch {
    return { error: 'Ecosystem not found' };
  }
}

function broadcast(msg, excludeId) {
  clients.forEach((client, id) => {
    if (id !== excludeId && client.ws.readyState === 1) {
      try {
        client.ws.send(JSON.stringify(msg));
      } catch (e) {}
    }
  });
}

// ==================== REST ENDPOINTS ====================
app.post('/api/upload', (req, res, next) => {
  upload.array('files')(req, res, err => {
    if (err) return res.status(400).json({ success: false, error: err.message });
    next();
  });
}, (req, res) => {
  try {
    const files = (req.files || []).map(f => ({
      fileId: path.basename(f.path),  // This is now the actual stored filename
      originalName: f.originalname,
      mimeType: f.mimetype,
      size: f.size
    }));
    res.json({ success: true, files });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/download/:fileId', async (req, res) => {
  // Check uploads first, then downloads
  for (const base of [UPLOAD_DIR, DOWNLOAD_DIR]) {
    const filePath = safeJoin(base, req.params.fileId);
    if (!filePath) continue;
    try {
      const st = await fs.promises.stat(filePath);
      if (!st.isFile()) continue;
      res.download(filePath);
      return;
    } catch {}
  }

  res.status(404).json({ error: 'Not found' });
});

app.get('/api/status', (req, res) => {
  res.json({
    server: 'IMDE Browser Bridge',
    version: '1.0.0',
    clients: clients.size,
    uptime: process.uptime(),
    ecosystem: getEcosystemStatus()
  });
});

app.post('/api/execute', async (req, res) => {
  const { type, name, params } = req.body;
  try {
    let result;
    if (type === 'skill') result = await executeSkill(name, params || {});
    else if (type === 'tool') result = await executeTool(name, params?.args || [], params?.env || {});
    else throw new Error('Unknown type');
    res.json({ success: true, result });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// List files in uploads and downloads directories
app.get('/api/files', async (req, res) => {
  try {
    const allFiles = [];

    // Scan uploads
    const uploadEntries = await fs.promises.readdir(UPLOAD_DIR, { withFileTypes: true });
    for (const entry of uploadEntries) {
      if (entry.isFile()) {
        const stat = await fs.promises.stat(path.join(UPLOAD_DIR, entry.name));
        // Try to extract original name from fileId pattern: originalName-timestamp.ext
        let originalName = entry.name;
        const match = entry.name.match(/^(.+)-(\d{13})\.(.+)$/);
        if (match) {
          originalName = match[1] + '.' + match[3];
        }
        allFiles.push({
          name: entry.name,
          originalName: originalName,
          path: entry.name,
          size: stat.size,
          type: path.extname(entry.name).slice(1) || 'file',
          modified: stat.mtime.toISOString(),
          source: 'uploads'
        });
      }
    }

    // Scan downloads
    const downloadEntries = await fs.promises.readdir(DOWNLOAD_DIR, { withFileTypes: true });
    for (const entry of downloadEntries) {
      if (entry.isFile()) {
        const stat = await fs.promises.stat(path.join(DOWNLOAD_DIR, entry.name));
        allFiles.push({
          name: entry.name,
          originalName: entry.name,
          path: entry.name,
          size: stat.size,
          type: path.extname(entry.name).slice(1) || 'file',
          modified: stat.mtime.toISOString(),
          source: 'downloads'
        });
      }
    }

    // Sort by modified date, newest first
    allFiles.sort((a, b) => new Date(b.modified) - new Date(a.modified));

    res.json({ success: true, files: allFiles });
  } catch (e) {
    res.status(500).json({ success: false, error: e.message });
  }
});

// ==================== START ====================
server.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} already in use` : e.message);
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`IMDE Browser Bridge running on http://0.0.0.0:${PORT}`);
  console.log(`WebSocket: ws://0.0.0.0:${PORT}`);
  console.log(`Ecosystem: ${IMDE_ECOSYSTEM}`);
});