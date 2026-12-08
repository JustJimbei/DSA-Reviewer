export interface MemoryVariable {
  name: string;
  value: string;
  changed?: boolean;
  note?: string;
}

export interface ExecutionStep<TState = unknown> {
  line: number;
  description: string;
  memory: MemoryVariable[];
  state: TState;
  activeNodes?: string[];
  mutatedNodes?: string[];
  activeEdges?: string[];
  output?: string;
}

export interface CodeTokenCallout {
  token: string;
  title: string;
  explanation: string;
}

export interface ChallengeOption {
  id: string;
  label: string;
}

export interface ChallengePuzzle {
  id: string;
  title: string;
  prompt: string;
  codeLines: string[];
  highlightLine?: number;
  options: ChallengeOption[];
  correctId: string;
  lineFeedback: Record<string, string>;
}

export interface PlaygroundConfig {
  title: string;
  instructions: string;
  starterCode: string;
  hint: string;
  testHarness: string;
}

export interface ModuleMetadata {
  id: string; // '01'..'08'
  slug: string;
  codeName: string;
  title: string;
  subtitle: string;
  emblemStage: number;
  summary: string;
  keyRules: { tag: string; rule: string }[];
  complexityRows: { operation: string; time: string; space: string; note: string }[];
  tokenCallouts: CodeTokenCallout[];
  playground: PlaygroundConfig;
  challenges: ChallengePuzzle[];
}
