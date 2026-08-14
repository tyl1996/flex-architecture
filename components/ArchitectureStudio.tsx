"use client";

import { ChangeEvent, FormEvent, useCallback, useMemo, useRef, useState } from "react";
import { Background, BackgroundVariant, Connection, Controls, Edge, MarkerType, MiniMap, Node, NodeChange, Panel, ReactFlow, ReactFlowProvider, useReactFlow } from "@xyflow/react";
import { Boxes, ChevronDown, ChevronRight, CircleHelp, Database, Download, ExternalLink, FileJson, Focus, Globe2, Layers3, Menu, Network, PanelRightClose, Plus, Search, Server, Trash2, Upload, Workflow, X } from "lucide-react";
import { ArchitectureNode } from "./ArchitectureNode";
import initialData from "@/data/sample-architecture.json";
import type { ArchitectureData, ArchitectureNode as ArchitectureNodeType, Layer, RelationType } from "@/lib/types";

const layerInfo: { id: Layer; label: string; icon: typeof Server; color: string }[] = [
  { id: "physical", label: "Physical", icon: Server, color: "#78859a" },
  { id: "network", label: "Network", icon: Network, color: "#2dd4bf" },
  { id: "platform", label: "Platform", icon: Workflow, color: "#f6ad55" },
  { id: "software", label: "Software", icon: Boxes, color: "#8b7cf6" },
  { id: "data", label: "Data", icon: Database, color: "#38bdf8" },
  { id: "external", label: "External", icon: Globe2, color: "#fb7185" },
];
const edgeColors: Record<RelationType, string> = { api: "#8b7cf6", database: "#38bdf8", message: "#f59e0b", file: "#94a3b8" };
const nodeTypes = { architecture: ArchitectureNode };
const nodeTypeOptions = ["service", "server", "router", "switch", "firewall", "load-balancer", "gateway", "database", "message-queue", "external", "api", "module"];
type NodeDraft = { name: string; type: string; layer: Layer; environment: string; owner: string; description: string };
const emptyDraft: NodeDraft = { name: "", type: "service", layer: "software", environment: "Production", owner: "", description: "" };

function Studio() {
  const [data, setData] = useState<ArchitectureData>(initialData as ArchitectureData);
  const [activeLayers, setActiveLayers] = useState<Set<Layer>>(new Set(layerInfo.map((l) => l.id)));
  const [focusedLayer, setFocusedLayer] = useState<Layer | null>(null);
  const [selected, setSelected] = useState<ArchitectureNodeType | null>(data.nodes.find((node) => node.id === "order-service") ?? data.nodes[0]);
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState(0.78);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [detailOpen, setDetailOpen] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [draft, setDraft] = useState<NodeDraft>(emptyDraft);
  const fileRef = useRef<HTMLInputElement>(null);
  const flow = useReactFlow();

  const visibleLevels = zoom < 0.85 ? [1, 2] : [1, 2, 3];
  const filteredNodes = data.nodes.filter((n) => activeLayers.has(n.layer) && visibleLevels.includes(n.level));
  const nodeIds = new Set(filteredNodes.map((n) => n.id));
  const nodes: Node[] = filteredNodes.map((n) => ({
    id: n.id, type: "architecture", position: n.position, data: { item: n }, parentId: n.parentId && nodeIds.has(n.parentId) ? n.parentId : undefined,
    extent: n.parentId && nodeIds.has(n.parentId) ? "parent" as const : undefined,
    style: { width: n.metadata.width, height: n.metadata.height, opacity: focusedLayer && n.layer !== focusedLayer ? 0.16 : 1, transition: "opacity .2s" },
  }));
  const edges: Edge[] = data.edges.filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target)).map((e) => ({
    id: e.id, source: e.source, target: e.target, label: e.metadata?.label,
    animated: e.relationType === "message",
    markerEnd: { type: MarkerType.ArrowClosed, color: edgeColors[e.relationType] },
    style: { stroke: edgeColors[e.relationType], strokeWidth: 1.8, strokeDasharray: e.relationType === "message" ? "6 5" : undefined },
    labelStyle: { fill: "#8490a6", fontSize: 10, fontWeight: 600 },
    labelBgStyle: { fill: "#121725", fillOpacity: 0.9 },
  }));
  const results = useMemo(() => query.trim() ? data.nodes.filter((n) => `${n.name} ${n.type} ${n.metadata.endpoint ?? ""}`.toLowerCase().includes(query.toLowerCase())).slice(0, 5) : [], [data.nodes, query]);

  const toggleLayer = (layer: Layer) => setActiveLayers((current) => {
    const next = new Set(current);
    if (next.has(layer)) next.delete(layer);
    else next.add(layer);
    return next;
  });
  const focusNode = useCallback((node: ArchitectureNodeType) => { setSelected(node); setDetailOpen(true); setQuery(""); flow.setCenter(node.position.x + 90, node.position.y + 45, { zoom: 1.15, duration: 600 }); }, [flow]);
  const exportData = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); a.download = "architecture.json"; a.click(); URL.revokeObjectURL(a.href); };
  const importData = (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { try { const parsed = JSON.parse(String(reader.result)) as ArchitectureData; if (!parsed.nodes || !parsed.edges) throw new Error(); setData(parsed); setSelected(null); } catch { window.alert("올바른 아키텍처 JSON 파일이 아닙니다."); } }; reader.readAsText(file); event.target.value = ""; };

  const connections = selected ? data.edges.filter((e) => e.source === selected.id || e.target === selected.id) : [];
  const createNode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const idBase = draft.name.trim().toLowerCase().replace(/[^a-z0-9가-힣]+/g, "-").replace(/^-|-$/g, "") || "node";
    let id = idBase;
    let suffix = 2;
    while (data.nodes.some((node) => node.id === id)) id = `${idBase}-${suffix++}`;
    const center = flow.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
    const node: ArchitectureNodeType = { id, name: draft.name.trim(), type: draft.type, layer: draft.layer, level: 1, position: { x: center.x - 87, y: center.y - 47 }, metadata: { status: "healthy", environment: draft.environment.trim() || "Production", owner: draft.owner.trim() || undefined, description: draft.description.trim() || undefined } };
    setData((current) => ({ ...current, nodes: [...current.nodes, node] }));
    setActiveLayers((current) => new Set(current).add(node.layer));
    setSelected(node); setDetailOpen(true); setCreateOpen(false); setDraft(emptyDraft);
    window.setTimeout(() => flow.setCenter(node.position.x + 87, node.position.y + 47, { zoom: 1, duration: 400 }), 0);
  };
  const deleteSelected = () => {
    if (!selected || !window.confirm(`“${selected.name}” 노드와 연결을 삭제할까요?`)) return;
    setData((current) => ({ ...current, nodes: current.nodes.filter((node) => node.id !== selected.id), edges: current.edges.filter((edge) => edge.source !== selected.id && edge.target !== selected.id) }));
    setSelected(null); setDetailOpen(false);
  };
  const onNodesChange = (changes: NodeChange[]) => {
    const positions = new Map<string, { x: number; y: number }>();
    changes.forEach((change) => { if (change.type === "position" && change.position) positions.set(change.id, change.position); });
    if (positions.size) setData((current) => ({ ...current, nodes: current.nodes.map((node) => positions.has(node.id) ? { ...node, position: positions.get(node.id)! } : node) }));
  };
  const onConnect = (connection: Connection) => {
    if (!connection.source || !connection.target || connection.source === connection.target) return;
    setData((current) => ({ ...current, edges: [...current.edges, { id: `edge-${Date.now()}`, source: connection.source!, target: connection.target!, relationType: "api", direction: "one-way", metadata: { label: "API" } }] }));
  };
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><button className="icon-button mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}><Menu size={19}/></button><div className="brand-mark"><Layers3 size={19}/></div><span>FLEX <b>ARCHITECTURE</b></span></div>
      <div className="workspace"><span className="workspace-dot" />Commerce Platform <ChevronDown size={14}/></div>
      <div className="top-actions"><span className="saved">Edited locally</span><button className="button create" onClick={() => setCreateOpen(true)}><Plus size={15}/> Add node</button><button className="button secondary" onClick={() => fileRef.current?.click()}><Upload size={15}/> Import</button><button className="button primary" onClick={exportData}><Download size={15}/> Export JSON</button><button className="avatar">MK</button></div>
      <input ref={fileRef} hidden type="file" accept="application/json" onChange={importData}/>
    </header>
    <main className="workspace-main">
      <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="search-wrap"><Search size={16}/><input aria-label="Search architecture" placeholder="Search architecture..." value={query} onChange={(e) => setQuery(e.target.value)}/><kbd>⌘ K</kbd>
          {results.length > 0 && <div className="search-results">{results.map((r) => <button key={r.id} onClick={() => focusNode(r)}><span className={`mini-icon layer-${r.layer}`}>{r.name[0]}</span><span><strong>{r.name}</strong><small>{r.type} · {r.layer}</small></span></button>)}</div>}
        </div>
        <section className="sidebar-section"><div className="section-title"><span>LAYERS</span><button onClick={() => setFocusedLayer(null)}>Clear focus</button></div>
          <div className="layer-list">{layerInfo.map(({ id, label, icon: Icon, color }) => <div className={`layer-row ${focusedLayer === id ? "focused" : ""}`} key={id}><button className={`check ${activeLayers.has(id) ? "on" : ""}`} style={{ "--layer-color": color } as React.CSSProperties} onClick={() => toggleLayer(id)}>{activeLayers.has(id) && "✓"}</button><button className="layer-name" onClick={() => setFocusedLayer(focusedLayer === id ? null : id)}><Icon size={16} style={{ color }}/>{label}</button><span>{data.nodes.filter((n) => n.layer === id).length}</span></div>)}</div>
        </section>
        <section className="sidebar-section explorer"><div className="section-title"><span>EXPLORER</span></div><div className="tree"><p><ChevronDown/> <Boxes/> <b>Commerce Platform</b></p><p><ChevronDown/> <Network/> Network Fabric</p><p className="indent"><span/> <Network/> Edge Router / Firewall</p><p className="indent"><span/> <Network/> Core &amp; ToR Switches</p><p><ChevronDown/> <Server/> Compute Servers</p><p className="indent active"><span/> <Boxes/> Production Host 01</p><p><ChevronRight/> <Database/> Data Stores</p><p><ChevronRight/> <Globe2/> External Systems</p></div></section>
        <div className="sidebar-footer"><button><CircleHelp size={16}/> Help & documentation</button><button><FileJson size={16}/> Data schema v1.0</button></div>
      </aside>
      <section className="canvas">
        <div className="canvas-heading"><div><span>ARCHITECTURE MAP</span><h1>Commerce Platform</h1></div><div className="environment"><span/> Production</div></div>
        <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onConnect={onConnect} onNodeClick={(_, node) => { setSelected(node.data.item as ArchitectureNodeType); setDetailOpen(true); }} onMove={(_, viewport) => setZoom(viewport.zoom)} fitView minZoom={.35} maxZoom={1.8} fitViewOptions={{ padding: .16, maxZoom: .78 }}>
          <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#263044"/><Controls position="bottom-left" showInteractive={false}/><MiniMap pannable zoomable nodeColor={(n) => layerInfo.find((l) => l.id === (n.data.item as ArchitectureNodeType).layer)?.color ?? "#888"}/>
          <Panel position="top-right" className="canvas-toolbar"><button title="Fit view" onClick={() => flow.fitView({ duration: 500, padding: .2 })}><Focus size={16}/></button><span>{Math.round(zoom * 100)}%</span><button title="Toggle details" onClick={() => setDetailOpen(!detailOpen)}><PanelRightClose size={16}/></button></Panel>
          <Panel position="bottom-center" className="zoom-hint"><span className={zoom < .85 ? "active" : ""}>TOPOLOGY</span><i/><span className={zoom >= .85 ? "active" : ""}>COMPONENTS</span><small>Zoom in to reveal server internals</small></Panel>
        </ReactFlow>
        <div className="legend"><span><i className="api"/> API</span><span><i className="db"/> Database</span><span><i className="mq"/> Message queue</span><span><i className="file"/> File</span></div>
      </section>
      <aside className={`detail-panel ${detailOpen && selected ? "open" : ""}`}>
        {selected && <><div className="detail-head"><div className={`detail-icon layer-${selected.layer}`}><Boxes/></div><button onClick={() => setDetailOpen(false)}><X/></button><span>{selected.type.toUpperCase()}</span><h2>{selected.name}</h2><p><span className={`status ${selected.metadata.status}`}/> {selected.metadata.status ?? "healthy"} · {selected.metadata.environment}</p></div>
        <div className="detail-body"><section><h3>OVERVIEW</h3><p className="description">{selected.metadata.description}</p><dl><div><dt>Owner</dt><dd>{selected.metadata.owner ?? "—"}</dd></div><div><dt>Version</dt><dd>{selected.metadata.version ?? "—"}</dd></div><div><dt>Layer</dt><dd className="capitalize">{selected.layer}</dd></div><div><dt>Node ID</dt><dd><code>{selected.id}</code></dd></div></dl></section>
        <section><h3>CONNECTIONS <span>{connections.length}</span></h3>{connections.map((c) => { const other = data.nodes.find((n) => n.id === (c.source === selected.id ? c.target : c.source)); return <button className="connection" key={c.id} onClick={() => other && focusNode(other)}><i style={{ background: edgeColors[c.relationType] }}/><span><strong>{other?.name}</strong><small>{c.relationType} · {c.metadata?.protocol ?? c.metadata?.label}</small></span><ChevronRight/></button>; })}</section>
        <section><h3>RELATED LINKS</h3><a href="#"><ExternalLink/> API documentation</a><a href="#"><ExternalLink/> Service dashboard</a></section><button className="delete-node" onClick={deleteSelected}><Trash2/> Delete node</button></div></>}
      </aside>
      {createOpen && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setCreateOpen(false)}><form className="create-modal" onSubmit={createNode}><div className="modal-head"><div><span>ARCHITECTURE EDITOR</span><h2>Add a node</h2><p>Create a component directly on the current canvas.</p></div><button type="button" onClick={() => setCreateOpen(false)} aria-label="Close"><X/></button></div><div className="form-grid"><label className="full">Name<input autoFocus required placeholder="e.g. Payment Service" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })}/></label><label>Type<select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })}>{nodeTypeOptions.map((type) => <option key={type}>{type}</option>)}</select></label><label>Layer<select value={draft.layer} onChange={(event) => setDraft({ ...draft, layer: event.target.value as Layer })}>{layerInfo.map((layer) => <option key={layer.id} value={layer.id}>{layer.label}</option>)}</select></label><label>Environment<input value={draft.environment} onChange={(event) => setDraft({ ...draft, environment: event.target.value })}/></label><label>Owner<input placeholder="Team or person" value={draft.owner} onChange={(event) => setDraft({ ...draft, owner: event.target.value })}/></label><label className="full">Description<textarea rows={3} placeholder="What does this component do?" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })}/></label></div><div className="modal-actions"><small>Drag a node handle to another node to connect them.</small><button type="button" className="button secondary" onClick={() => setCreateOpen(false)}>Cancel</button><button className="button primary"><Plus size={15}/> Create node</button></div></form></div>}
    </main>
  </div>;
}

export default function ArchitectureStudio() { return <ReactFlowProvider><Studio/></ReactFlowProvider>; }
