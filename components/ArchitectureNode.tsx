import { Handle, NodeProps, Position } from "@xyflow/react";
import { Boxes, Cloud, Database, Globe2, Network, Router, Server, ShieldCheck, Workflow } from "lucide-react";
import type { ArchitectureNode as ArchitectureNodeType } from "@/lib/types";

const icons = { gateway: Network, service: Boxes, server: Server, router: Router, switch: Network, firewall: ShieldCheck, "load-balancer": Workflow, database: Database, "message-queue": Workflow, external: Globe2, api: Cloud, module: Server };

export function ArchitectureNode({ data, selected }: NodeProps) {
  const item = data.item as ArchitectureNodeType;
  const Icon = icons[item.type as keyof typeof icons] ?? Server;
  const isServer = item.type === "server";
  return (
    <div className={`architecture-node ${isServer ? "server-node" : ""} layer-${item.layer} ${selected ? "selected" : ""}`}>
      <Handle type="target" position={Position.Left} />
      <div className="node-topline">
        <span className="node-icon"><Icon size={17} strokeWidth={1.8} /></span>
        <span className={`status ${item.metadata.status ?? "healthy"}`} />
      </div>
      <strong>{item.name}</strong>
      <span className="node-type">{item.type.replace("-", " ")}</span>
      {isServer && <div className="server-badge">PHYSICAL COMPUTE · {String(item.metadata.ipAddress ?? "")}</div>}
      <div className="node-meta"><span>{item.metadata.specs ?? item.metadata.environment ?? "Production"}</span><span>{item.metadata.version ?? "Active"}</span></div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
