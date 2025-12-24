# Agent Guardrails

This document defines operational rules for AI agents working on the Wedding Speech Coach project.

---

## 🔒 API Contract Rules

### Source of Truth

> [!IMPORTANT]
> The file `contract/openapi.yaml` is the **single source of truth** for all API endpoints.

### Rules

1. **Never invent endpoints** — All API calls must correspond to paths defined in `openapi.yaml`.
2. **Update contract first** — If a new endpoint is needed, modify `openapi.yaml` before writing any implementation code.
3. **Match schemas exactly** — Request/response bodies must conform to the schemas defined in the contract.
4. **Respect versioning** — All endpoints are prefixed with `/api/v1` as defined in the contract servers block.

---

## 🛡️ Safety Rules

### Destructive Commands

> [!CAUTION]
> Never run destructive terminal commands without explicit user confirmation.

**Prohibited without confirmation:**
- `rm -rf` or any recursive deletion
- Deleting files outside the workspace
- `git reset --hard` or `git clean -fd`
- Dropping databases or collections
- Overwriting configuration files

**Always ask first:**
```
"I need to delete [X]. Should I proceed? (y/n)"
```

### Workspace Boundaries

> [!WARNING]
> All code and files must remain inside the "Speech App" workspace folder.

**Allowed paths:**
- `/Users/wreyn/Desktop/Speech App/**`

**Forbidden:**
- Writing to parent directories
- Modifying system files
- Creating files in `/tmp` for production code
- Accessing other projects or workspaces

---

## 📁 File Organization

### Required Structure

```
Speech App/
├── PRD.md                    # Product requirements
├── DESIGN_BRIEF.md           # Design specifications
├── AGENTS.md                 # This file
├── contract/
│   └── openapi.yaml          # API contract (source of truth)
├── src/                      # Application source code (later)
├── public/                   # Static assets (later)
└── tests/                    # Test files (later)
```

### Naming Conventions

- Use `kebab-case` for file names
- Use `PascalCase` for React components
- Use `camelCase` for functions and variables
- API request/response fields use `camelCase` exactly as defined in `contract/openapi.yaml`

---

## 🔄 Change Management

### Before Making Changes

1. Check if change affects API contract
2. If yes, update `openapi.yaml` first
3. Validate YAML syntax
4. Then proceed with implementation

### Commit Hygiene

- Keep commits focused on single concerns
- Reference spec documents when implementing features
- Update relevant documentation when changing behavior

---

## 🧪 Testing Requirements

### Unit Tests

- All API handlers must have tests
- Mock external AI services in tests
- Test error paths, not just happy paths

### Integration Tests

- Validate API responses against OpenAPI schemas
- Test full wizard → generate → refine flow

---

## 📝 Documentation Rules

1. Keep `PRD.md` updated when scope changes
2. Keep `DESIGN_BRIEF.md` updated when UI changes
3. Add inline comments for complex logic
4. Document environment variables in a `.env.example`

---

## ✅ Checklist Before Submitting Code

- [ ] Changes align with `PRD.md` requirements
- [ ] API changes reflected in `openapi.yaml`
- [ ] No files created outside workspace
- [ ] No destructive commands run without confirmation
- [ ] Tests pass locally
- [ ] Documentation updated if needed
