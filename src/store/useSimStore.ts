import { create } from 'zustand';
import type { Agent } from '../agents/agentTypes';
import type { Fire } from '../hazards/fireTypes';
import { createInitialAgents } from '../agents/AgentFactory';
import { findPath, findPathToNearestExit, findPathToSafeExit } from '../pathfinding/navmesh';
import { HOTEL } from '../constants/hotel.config';
import { queryGemini, generateReport } from '../ai/GeminiIntegration';

interface SimState {
  status: 'idle' | 'running' | 'completed';
  activeRole: 'commander' | 'guest' | 'firefighter';
  agents: Agent[];
  fires: Fire[];
  aiAssessment: string | null;
  isAiThinking: boolean;
  isAutoAIEnabled: boolean;
  aiTimer: number;
  evacuatedCount: number;
  casualtyCount: number;
  rescuedCount: number;
  firetrucksDispatched: number;
  firefightersSent: number;
  firesSuppressed: number;
  afterActionReport: string | null;
  isGeneratingReport: boolean;
  simStartTime: number;
  simEndTime: number;
  setActiveRole: (role: 'commander' | 'guest' | 'firefighter') => void;
  markInjured: () => void;
  toggleAutoAI: () => void;
  startSim: () => void;
  startFire: (position: { x: number; y: number; z: number }) => void;
  dispatchFireTruck: () => void;
  tickSim: (delta: number) => void;
  consultAI: () => Promise<void>;
  generateAfterActionReport: () => Promise<void>;
}

let firefighterIdCounter = 100;

export const useSimStore = create<SimState>((set) => ({
  status: 'idle',
  activeRole: 'commander',
  agents: createInitialAgents(),
  fires: [],
  aiAssessment: null,
  isAiThinking: false,
  isAutoAIEnabled: false,
  aiTimer: 0,
  evacuatedCount: 0,
  casualtyCount: 0,
  rescuedCount: 0,
  firetrucksDispatched: 0,
  firefightersSent: 0,
  firesSuppressed: 0,
  afterActionReport: null,
  isGeneratingReport: false,
  simStartTime: 0,
  simEndTime: 0,

  setActiveRole: (role) => set({ activeRole: role }),

  toggleAutoAI: () => set((state) => ({ isAutoAIEnabled: !state.isAutoAIEnabled })),

  markInjured: () => {
    set((state) => {
      const agents = [...state.agents];
      const healthyGuests = agents.filter(a => a.role === 'guest' && a.status === 'healthy');
      if (healthyGuests.length > 0) {
        const randomGuest = healthyGuests[Math.floor(Math.random() * healthyGuests.length)];
        const index = agents.findIndex(a => a.id === randomGuest.id);
        agents[index] = { ...agents[index], status: 'injured', moveStatus: 'idle', path: [] };
      }
      return { agents };
    });
  },

  dispatchFireTruck: () => {
    set((state) => {
      // Spawn 4 firefighters at exit_nw (NW corner)
      const newFirefighters: Agent[] = [];
      for (let i = 0; i < 4; i++) {
        newFirefighters.push({
          id: `ff_${firefighterIdCounter++}`,
          role: 'firefighter',
          status: 'healthy',
          position: { x: -28 + (Math.random()-0.5)*2, y: 0, z: -18 + (Math.random()-0.5)*2 },
          path: [],
          moveStatus: 'idle',
        });
      }
      return {
        agents: [...state.agents, ...newFirefighters],
        firetrucksDispatched: state.firetrucksDispatched + 1,
        firefightersSent: state.firefightersSent + 4,
      };
    });
  },

  consultAI: async () => {
    const state = useSimStore.getState();
    if (state.isAiThinking) return;

    set({ isAiThinking: true });
    try {
      const response = await queryGemini(state.agents, state.fires);
      
      set((draft) => {
        const updatedAgents = [...draft.agents];
        let trucksToDispatch = 0;
        
        response.commands.forEach(cmd => {
          // Handle fire truck dispatch command from AI
          if (cmd.action === 'DISPATCH_FIRETRUCK') {
            trucksToDispatch++;
            return;
          }

          const agentIndex = updatedAgents.findIndex(a => a.id === cmd.agent_id);
          if (agentIndex === -1) return;
          
          const agent = { ...updatedAgents[agentIndex] };
          
          if (cmd.target_location) {
            if (cmd.action === 'FIGHT_FIRE') {
              agent.moveStatus = 'firefighting';
              agent.targetFireId = cmd.target_fire_id;
            } else if (cmd.action === 'RESCUE') {
              agent.moveStatus = 'rescuing';
              agent.escortTargetId = cmd.rescue_target_id;
            } else {
              agent.moveStatus = 'evacuating';
            }
            agent.path = findPath(agent.position, { x: cmd.target_location.x, y: 0, z: cmd.target_location.z });
          }
          
          updatedAgents[agentIndex] = agent;
        });

        return { 
          aiAssessment: response.incident_assessment,
          agents: updatedAgents,
          isAiThinking: false 
        };
      });

      // Dispatch fire trucks if AI commanded it
      const postState = useSimStore.getState();
      // Re-parse for truck dispatches
      const response2 = await queryGemini(postState.agents, postState.fires).catch(() => null);
      if (response2) {
        const truckCmds = response2.commands.filter(c => c.action === 'DISPATCH_FIRETRUCK');
        for (const _cmd of truckCmds) {
          useSimStore.getState().dispatchFireTruck();
        }
      }

    } catch (e) {
      console.error(e);
      set({ isAiThinking: false });
    }
  },

  generateAfterActionReport: async () => {
    const state = useSimStore.getState();
    set({ isGeneratingReport: true });
    try {
      const report = await generateReport(state);
      set({ afterActionReport: report, isGeneratingReport: false });
    } catch (e) {
      console.error(e);
      set({ isGeneratingReport: false });
    }
  },

  startSim: () => {
    set({ status: 'running', simStartTime: Date.now() });
  },

  startFire: (position) => {
    set((state) => ({
      fires: [
        ...state.fires,
        {
          id: `fire_${Date.now()}`,
          position,
          intensity: 0.2,
          damageRadius: 2,
        }
      ]
    }));
  },

  tickSim: (delta) => {
    set((state) => {
      if (state.status !== 'running') return state;

      // ── Update fires ──
      const fires = state.fires.map((f) => {
        const newIntensity = Math.min(1.0, f.intensity + delta * 0.04);
        const newRadius = 2 + newIntensity * 6; 
        return { ...f, intensity: newIntensity, damageRadius: newRadius };
      });

      let newFiresSuppressed = state.firesSuppressed;

      // ── Build coordination sets: track which fires/guests are already claimed ──
      const claimedFireIds = new Set<string>();
      const claimedGuestIds = new Set<string>();
      state.agents.forEach(a => {
        if (a.role === 'firefighter') {
          if (a.targetFireId) claimedFireIds.add(a.targetFireId);
          if (a.escortTargetId) claimedGuestIds.add(a.escortTargetId);
        }
      });

      // ── Update agents ──
      const agents = state.agents.map((a) => {
        const agent = { ...a };
        
        // ── FIREFIGHTER behavior ──
        if (agent.role === 'firefighter' && agent.status === 'healthy') {
          if (agent.moveStatus === 'idle') {
            // 1) Look for injured guests NOT already claimed by another firefighter
            const injuredGuest = state.agents.find(
              g => g.role === 'guest' && g.status === 'injured' && !claimedGuestIds.has(g.id)
            );
            if (injuredGuest) {
              agent.moveStatus = 'rescuing';
              agent.escortTargetId = injuredGuest.id;
              agent.path = findPath(agent.position, injuredGuest.position);
              claimedGuestIds.add(injuredGuest.id); // Mark as claimed
            } else {
              // 2) Go fight the nearest fire NOT already claimed
              let bestFire: typeof fires[0] | null = null;
              let bestDist = Infinity;
              for (const f of fires) {
                if (claimedFireIds.has(f.id)) continue; // Skip already-assigned fires
                const d = Math.hypot(f.position.x - agent.position.x, f.position.z - agent.position.z);
                if (d < bestDist) { bestDist = d; bestFire = f; }
              }
              // If no unclaimed fire, allow sharing a fire
              if (!bestFire && fires.length > 0) {
                bestFire = fires.reduce((best, f) => {
                  const d = Math.hypot(f.position.x - agent.position.x, f.position.z - agent.position.z);
                  return d < Math.hypot(best.position.x - agent.position.x, best.position.z - agent.position.z) ? f : best;
                });
              }
              
              if (bestFire) {
                agent.moveStatus = 'firefighting';
                agent.targetFireId = bestFire.id;
                agent.path = findPath(agent.position, bestFire.position);
                claimedFireIds.add(bestFire.id);
              } else {
                // 3) No fires, no injured — head to exit and leave
                agent.moveStatus = 'evacuating';
                agent.path = findPathToNearestExit(agent.position);
              }
            }
          }

          // If firefighting and reached destination, suppress the fire
          if (agent.moveStatus === 'firefighting' && agent.path.length === 0) {
            const targetFire = fires.find(f => f.id === agent.targetFireId);
            if (targetFire) {
              const dist = Math.hypot(targetFire.position.x - agent.position.x, targetFire.position.z - agent.position.z);
              if (dist < targetFire.damageRadius + 3) {
                // Suppress slowly
                targetFire.intensity -= delta * 0.06;
                targetFire.damageRadius = Math.max(0.5, 2 + targetFire.intensity * 6);
                if (targetFire.intensity <= 0) {
                  targetFire.intensity = 0;
                  newFiresSuppressed++;
                  agent.moveStatus = 'idle';
                  agent.targetFireId = undefined;
                }
              }
            } else {
              // Fire was already extinguished — go find new work
              agent.moveStatus = 'idle';
              agent.targetFireId = undefined;
            }
          }

          // If rescuing and reached the injured guest — handled in linkage pass below
        }

        // ── GUEST / STAFF fire evasion ──
        if (agent.role !== 'firefighter') {
          const dangerousFire = fires.find(f => {
            const dx = f.position.x - agent.position.x;
            const dz = f.position.z - agent.position.z;
            return Math.sqrt(dx * dx + dz * dz) < f.damageRadius + 5;
          });

          if (dangerousFire && agent.status !== 'injured') {
            const isPathDangerous = agent.path.length > 0 && (() => {
              const dest = agent.path[agent.path.length - 1];
              return Math.hypot(dest.x - dangerousFire.position.x, dest.z - dangerousFire.position.z) < dangerousFire.damageRadius + 3;
            })();

            if (agent.moveStatus !== 'panicking' || isPathDangerous) {
              agent.moveStatus = 'panicking';
              agent.path = findPathToSafeExit(agent.position, dangerousFire.position);
            }
          } else if (agent.moveStatus === 'idle' && agent.status !== 'injured') {
            if (Math.random() < 0.008) {
              agent.moveStatus = 'evacuating';
              agent.path = findPathToNearestExit(agent.position);
            }
          }
        }

        // ── Move agent along path ──
        if (agent.path.length > 0) {
          const speed = agent.role === 'firefighter' ? 3 : (agent.moveStatus === 'panicking' ? 4 : 2);
          const moveDist = speed * delta;
          
          const target = agent.path[0];
          const dx = target.x - agent.position.x;
          const dz = target.z - agent.position.z;
          const distToTarget = Math.sqrt(dx * dx + dz * dz);
          
          if (distToTarget <= moveDist) {
            agent.position = { ...target };
            agent.path = agent.path.slice(1);
            if (agent.path.length === 0 && agent.moveStatus !== 'firefighting' && agent.moveStatus !== 'rescuing') {
              if (agent.role === 'firefighter' && agent.moveStatus === 'evacuating') {
                // Keep evacuating status so exit check removes them
              } else {
                agent.moveStatus = 'idle';
              }
            }
          } else {
            const ratio = moveDist / distToTarget;
            agent.position = {
              x: agent.position.x + dx * ratio,
              y: 0,
              z: agent.position.z + dz * ratio,
            };
          }
        }
        return agent;
      });

      // ── Firefighter rescue linkage: escort injured to exit ──
      agents.forEach(ff => {
        if (ff.role === 'firefighter' && ff.moveStatus === 'rescuing' && ff.escortTargetId && ff.path.length === 0) {
          const guest = agents.find(a => a.id === ff.escortTargetId);
          if (guest) {
            const dist = Math.hypot(ff.position.x - guest.position.x, ff.position.z - guest.position.z);
            if (dist < 3) {
              // "Pick up" the injured guest — tether them together to exit
              guest.status = 'rescued';
              guest.moveStatus = 'evacuating';
              const exitPath = findPathToNearestExit(ff.position);
              ff.path = exitPath;
              guest.path = exitPath.map(p => ({ ...p })); // Clone path for guest
              ff.moveStatus = 'evacuating';
            }
          } else {
            // Guest already gone — find new work
            ff.moveStatus = 'idle';
            ff.escortTargetId = undefined;
          }
        }
      });

      // ── Keep rescued guests synced with their firefighter escort ──
      agents.forEach(guest => {
        if (guest.status === 'rescued' && guest.moveStatus === 'evacuating') {
          const escort = agents.find(ff => ff.escortTargetId === guest.id && ff.role === 'firefighter');
          if (escort) {
            // Guest follows slightly behind the firefighter
            const dx = escort.position.x - guest.position.x;
            const dz = escort.position.z - guest.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 1.5) {
              const ratio = (dist - 1.2) / dist;
              guest.position = {
                x: guest.position.x + dx * ratio * delta * 3,
                y: 0,
                z: guest.position.z + dz * ratio * delta * 3,
              };
            }
          }
        }
      });

      // ── Remove suppressed fires ──
      const activeFires = fires.filter(f => f.intensity > 0);

      // ── Telemetry & removals ──
      let newEvacuatedCount = state.evacuatedCount;
      let newCasualtyCount = state.casualtyCount;
      let newRescuedCount = state.rescuedCount;
      
      const survivingAgents = agents.filter(agent => {
        const reachedExit = HOTEL.exits.some(exit => {
          const dx = exit.x - agent.position.x;
          const dz = exit.z - agent.position.z;
          return Math.sqrt(dx*dx + dz*dz) < 2.0;
        });

        if (reachedExit) {
          // Firefighters only leave when they're escorting someone out
          if (agent.role === 'firefighter') {
            if (agent.moveStatus === 'evacuating') return false; // Done escorting, leave
            return true; // Stay — they're working, not leaving
          }
          if (agent.status === 'rescued') { newRescuedCount++; newEvacuatedCount++; return false; }
          if (agent.moveStatus === 'evacuating' || agent.moveStatus === 'panicking') {
            newEvacuatedCount++;
            return false;
          }
          return true; // Idle agents near exit shouldn't auto-evacuate
        }

        const engulfed = activeFires.some(f => {
          const dx = f.position.x - agent.position.x;
          const dz = f.position.z - agent.position.z;
          return Math.sqrt(dx*dx + dz*dz) < (f.damageRadius * 0.4);
        });

        if (engulfed && agent.role !== 'firefighter') {
          newCasualtyCount++;
          return false;
        }

        return true;
      });

      // ── Auto-AI polling ──
      let newAiTimer = state.aiTimer;
      if (state.isAutoAIEnabled) {
        newAiTimer += delta;
        if (newAiTimer >= 5.0) {
          newAiTimer = 0;
          setTimeout(() => {
            useSimStore.getState().consultAI();
          }, 0);
        }
      }

      // ── Check simulation completion ──
      const guestsRemaining = survivingAgents.filter(a => a.role === 'guest').length;
      const isComplete = guestsRemaining === 0 && (state.fires.length > 0 || newEvacuatedCount > 0);

      return { 
        fires: activeFires, 
        agents: survivingAgents, 
        evacuatedCount: newEvacuatedCount, 
        casualtyCount: newCasualtyCount,
        rescuedCount: newRescuedCount,
        firesSuppressed: newFiresSuppressed,
        aiTimer: newAiTimer,
        status: isComplete ? 'completed' as const : 'running' as const,
        simEndTime: isComplete ? Date.now() : state.simEndTime,
      };
    });
  }
}));
