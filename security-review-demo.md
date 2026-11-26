# Security Review Demo - Using ECC Security Review Skill

## Scenario
User asks: "Review this code for security issues"

```typescript
// BAD CODE - for demo
const apiKey = "sk-proj-abc123";  // HARDCODED SECRET!
const dbPassword = "password123"; // IN SOURCE CODE!

app.post('/api/users', async (req, res) => {
  const user = await db.query(
    `INSERT INTO users (email, name) VALUES ('${req.body.email}', '${req.body.name}')`
  ); // SQL INJECTION!
  res.json(user);
});
```

## Applying ECC Security Review Skill

### Checklist Results:

| Check | Status | Finding |
|-------|--------|---------|
| **Secrets Management** | ❌ FAIL | Hardcoded API key and DB password |
| **Input Validation** | ❌ FAIL | No validation, direct string interpolation |
| **SQL Injection** | ❌ FAIL | Raw SQL with user input |
| **Rate Limiting** | ❌ FAIL | No rate limiting on public endpoint |

### Fixed Code (PASS):
```typescript
// GOOD CODE
import { z } from 'zod';

const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100)
});

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) throw new Error('OPENAI_API_KEY not configured');

app.post('/api/users', async (req, res) => {
  const parsed = CreateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input' });
  }
  
  const user = await db.query(
    'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
    [parsed.data.email, parsed.data.name]
  ); // Parameterized query - SAFE
  res.json(user);
});
```

## Summary
Using ECC `ecc-security-review` skill via IMDE ecosystem:
- Systematic checklist catches common AI-introduced vulnerabilities
- Covers secrets, input validation, SQL injection, file uploads, payments
- Provides clear PASS/FAIL criteria with code examples
