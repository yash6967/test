import type { Agent } from '../agents/agentTypes';
import type { Fire } from '../hazards/fireTypes';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const SYSTEM_PROMPT = `
You are the Incident Commander for a Hospitality Crisis AI (HCAI) Simulator.
You receive a JSON snapshot of a large labyrinthine hotel floor (60m x 40m).

Floor Layout:
- X: -30 (west) to +30 (east). Z: -20 (north) to +20 (south).
- North rooms (R101-R105) at z≈-16. South rooms (R201-R205) at z≈+16.
- Central corridor z≈0. North corridor z≈-12. South corridor z≈+12.
- Two exits: NW corner (-28, -18) and SE corner (28, 18).
- Central dead-end island around x=-5..6, z=-8..8.
- Lobby at (-24, 0).

Your Powers:
1. EVACUATE – Route any agent to a safe exit.
2. RESCUE – Send a staff/firefighter to an injured guest's location.
3. FIGHT_FIRE – Send a firefighter to suppress a specific fire.
4. DISPATCH_FIRETRUCK – Call a fire truck (delivers 4 firefighters at NW exit). Use this when you see fires and have no/insufficient firefighters on scene. Dispatch enough trucks for the situation.
5. WAIT – Tell an agent to hold position.

Rules:
- If there are active fires and fewer than 4 firefighter agents, DISPATCH at least 1 truck.
- For large fires (damageRadius > 5), dispatch additional trucks.
- Prioritize: injured rescue > fire suppression > guest evacuation.
- Do NOT route guests through fire zones.
- Firefighters are immune to fire and should approach fires directly.

Reply with JSON:
{
  "incident_assessment": "Brief situation summary.",
  "commands": [
    { "agent_id": "guest_0", "action": "EVACUATE", "target_location": { "x": -28, "z": -18 } },
    { "agent_id": "ff_100", "action": "FIGHT_FIRE", "target_location": { "x": 5, "z": 0 }, "target_fire_id": "fire_123" },
    { "agent_id": "ff_101", "action": "RESCUE", "target_location": { "x": 6, "z": -16 }, "rescue_target_id": "guest_3" },
    { "agent_id": "", "action": "DISPATCH_FIRETRUCK" }
  ]
}
`;

export interface AICommand {
  agent_id: string;
  action: 'EVACUATE' | 'RESCUE' | 'WAIT' | 'FIGHT_FIRE' | 'DISPATCH_FIRETRUCK';
  target_location?: { x: number; z: number };
  target_fire_id?: string;
  rescue_target_id?: string;
}

export interface AIResponse {
  incident_assessment: string;
  commands: AICommand[];
}

export function serializeState(agents: Agent[], fires: Fire[]) {
  return JSON.stringify({
    exits: [
      { id: 'exit_nw', location: { x: -28, z: -18 } },
      { id: 'exit_se', location: { x: 28, z: 18 } }
    ],
    fires: fires.map(f => ({
      id: f.id,
      location: { x: parseFloat(f.position.x.toFixed(1)), z: parseFloat(f.position.z.toFixed(1)) },
      intensity: parseFloat(f.intensity.toFixed(2)),
      damageRadius: parseFloat(f.damageRadius.toFixed(1))
    })),
    agents: agents.map(a => ({
      id: a.id,
      role: a.role,
      status: a.status,
      moveStatus: a.moveStatus,
      location: { x: parseFloat(a.position.x.toFixed(1)), z: parseFloat(a.position.z.toFixed(1)) }
    }))
  }, null, 2);
}

async function callGemini(systemPrompt: string, userMessage: string): Promise<string> {
  const payload = {
    system_instruction: {
      parts: { text: systemPrompt }
    },
    contents: [{
      parts: [{ text: userMessage }]
    }],
    generationConfig: {
      response_mime_type: "application/json"
    }
  };

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Gemini API Error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
}

export async function queryGemini(agents: Agent[], fires: Fire[]): Promise<AIResponse> {
  const stateStr = serializeState(agents, fires);
  const rawText = await callGemini(SYSTEM_PROMPT, `Current State:\n${stateStr}`);
  
  try {
    const parsed = JSON.parse(rawText) as AIResponse;
    // Auto-dispatch trucks if AI says so
    return parsed;
  } catch (e) {
    console.error("Failed to parse Gemini response:", rawText);
    throw e;
  }
}

// ── After-Action Report ──────────────────────────────────────────────────
const REPORT_PROMPT = `
You are a post-incident analyst for a Hospitality Crisis AI (HCAI) simulation.
You will receive a JSON summary of a completed fire emergency simulation at a hotel.
Generate a comprehensive After-Action Report in markdown format.

Include these sections:
1. **Executive Summary** - Brief overview of the incident
2. **Timeline & Response Metrics** - Duration, response times, dispatch decisions
3. **Casualty Analysis** - Who was lost and why, with specific agent IDs if available
4. **Evacuation Effectiveness** - Success rate, bottlenecks observed
5. **Fire Suppression Performance** - How effectively firefighters controlled fires
6. **AI Commander Performance** - Assessment of the AI's decision-making
7. **Recommendations for Improvement** - Specific, actionable measures for:
   - Building design improvements (better exit placement, wider corridors)
   - Emergency protocol enhancements
   - Staffing recommendations
   - Technology & detection improvements
8. **Overall Grade** - A letter grade (A-F) with justification

Be specific, data-driven, and reference the actual numbers from the simulation.
Respond with a JSON object: { "report": "the full markdown report" }
`;

interface SimSummary {
  evacuatedCount: number;
  casualtyCount: number;
  rescuedCount: number;
  firetrucksDispatched: number;
  firefightersSent: number;
  firesSuppressed: number;
  simStartTime: number;
  simEndTime: number;
  agents: Agent[];
  fires: Fire[];
}

export async function generateReport(state: SimSummary): Promise<string> {
  const summary = JSON.stringify({
    duration_seconds: Math.round((state.simEndTime - state.simStartTime) / 1000),
    total_guests: 20,
    total_staff: 5,
    evacuated: state.evacuatedCount,
    casualties: state.casualtyCount,
    rescued_by_firefighters: state.rescuedCount,
    survival_rate_percent: Math.round(((20 - state.casualtyCount) / 20) * 100),
    firetrucks_dispatched: state.firetrucksDispatched,
    firefighters_deployed: state.firefightersSent,
    fires_suppressed: state.firesSuppressed,
    fires_still_active: state.fires.filter(f => f.intensity > 0).length,
    remaining_agents: state.agents.length,
    remaining_agents_by_role: {
      guests: state.agents.filter(a => a.role === 'guest').length,
      staff: state.agents.filter(a => a.role === 'staff').length,
      firefighters: state.agents.filter(a => a.role === 'firefighter').length,
    },
  }, null, 2);

  const rawText = await callGemini(REPORT_PROMPT, `Simulation Results:\n${summary}`);
  
  try {
    const parsed = JSON.parse(rawText);
    return parsed.report || rawText;
  } catch {
    return rawText;
  }
}
