# Synvoraith AI Agents Hub preview deployment

This preview is intentionally isolated from the production API and production MongoDB database.

## 1. Render preview Blueprint

Open the planned sync and review the proposed free-tier service:

https://dashboard.render.com/blueprint/exs-dcpf6tt9fdbs73bklkpg/sync/exe-dcpf7kjtqb8s73aliv0g

The Blueprint reads `render.preview.yaml` from `feature/ai-agents-hub-integration` and creates a separate API service. It does not update the existing `synvoraith-workflow-api` production service.

Before applying the plan, prepare a dedicated MongoDB database and the following private values in Render:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | URI for a separate preview database; never use production DB |
| `DEMO_USERNAME` | Reserved username for the guest demo identity |
| `DEMO_EMAIL` | Email reserved for that demo identity |
| `DEMO_PASSWORD` | Strong password of at least 12 characters |
| `OPENAI_API_KEY` | Enables live AI assistant chat in the demo |

The Blueprint generates a new preview-only `ACCESS_TOKEN_SECRET`. It also sets `DEMO_ACCESS_ENABLED=true`, `NODE_ENV=production`, and `FRONTEND_URL` to the Netlify deploy-preview origin.

Keep the manual values inside Render's Environment settings. Do not commit secrets to GitHub or send them in chat.

## 2. Netlify deploy-preview configuration

In the Netlify site settings, add or override this variable for the Deploy Previews context:

- `NEXT_PUBLIC_BACKEND_URL`: the new Render preview API origin, with no trailing slash.

The preview origin is:

`https://deploy-preview-1--synvoraith-workflow-automation-v1-0-0.netlify.app`

Do not point this preview at the production backend.

## 3. Verification checklist

After the preview API is live and Netlify has rebuilt the deploy preview:

1. Open `/demo` in a private/incognito browser session.
2. Confirm the guest session starts without a sign-in form.
3. Confirm the Synvoraith Demo Assistant is visible.
4. Send a prompt and confirm an AI response is returned.
5. Refresh the page and confirm no shared guest conversation history is exposed.
6. Confirm workflow, credential, and agent mutations are rejected for demo sessions.
7. Confirm manual, public webhook, and Telegram workflow execution are rejected for the demo identity.
8. Confirm a normal signed-in test account can still use its own agents and existing workflow features.

## 4. Demo abuse and cost controls

The backend enforces shared MongoDB-backed fixed-window limits:

- Public demo session creation: 10 requests per client IP per hour.
- Demo chat: 20 requests per client IP per 10 minutes.
- Demo chat: 20 requests per demo account/client IP pair per 10 minutes.

The counters use atomic MongoDB updates, a unique compound index, and a TTL index for cleanup. The backend creates the indexes before it starts listening. If the rate-limit store is unavailable, demo entry and demo chat fail closed with HTTP 503. Requests over the limit receive HTTP 429 and a `Retry-After` header.

Set an independent spending limit/budget alert for the OpenAI project used by the preview. Provider-side limits are an additional safeguard and do not replace the application limits.

## 5. Production safety

The existing production API remains on `main`. Keep this integration pull request unmerged until the preview checks above pass and the production rollout is explicitly approved.
