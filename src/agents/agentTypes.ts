export type AgentRole = 'guest' | 'staff' | 'firefighter';
export type AgentStatus = 'healthy' | 'injured' | 'trapped' | 'rescued';

export interface Agent {
  id: string;
  role: AgentRole;
  status: AgentStatus;
  position: { x: number; y: number; z: number };
  path: { x: number; y: number; z: number }[];
  moveStatus: 'idle' | 'evacuating' | 'panicking' | 'firefighting' | 'rescuing';
  targetFireId?: string;       // For firefighters: which fire they're suppressing
  escortTargetId?: string;     // For firefighters: which injured guest they're escorting
}
