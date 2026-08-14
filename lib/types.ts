export type Layer = "physical" | "network" | "platform" | "software" | "data" | "external";
export type RelationType = "api" | "database" | "message" | "file";

export interface ArchitectureNode {
  id: string;
  name: string;
  type: string;
  layer: Layer;
  level: number;
  parentId?: string;
  position: { x: number; y: number };
  metadata: {
    status?: "healthy" | "warning" | "error";
    environment?: string;
    owner?: string;
    description?: string;
    version?: string;
    endpoint?: string;
    width?: number;
    height?: number;
    deviceRole?: string;
    ipAddress?: string;
    subnet?: string;
    specs?: string;
    links?: { label: string; url: string }[];
    [key: string]: unknown;
  };
}

export interface ArchitectureEdge {
  id: string;
  source: string;
  target: string;
  relationType: RelationType;
  direction: "one-way" | "two-way";
  metadata?: { label?: string; protocol?: string };
}

export interface ViewRule {
  minZoom: number;
  maxZoom: number;
  visibleLevels: number[];
  unfocusedOpacity: number;
}

export interface ArchitectureData {
  version: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  viewRules: ViewRule[];
}
