import React, { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

const TYPE_COLORS = {
  Patient: '#2F5D57',
  Doctor: '#1C3B37',
  Medication: '#8FB3AC',
  Condition: '#5B665F',
};

const TYPE_LABELS = {
  Patient: 'Patient',
  Doctor: 'Doctor',
  Medication: 'Medication',
  Condition: 'Condition',
};

const SEVERITY_EDGE_COLORS = {
  Critical: '#C23B22',
  High: '#C23B22',
  Moderate: '#B8792C',
  Low: '#D9DCD3',
};

const EDGE_LABEL_MAP = {
  TAKES: 'TAKES',
  PRESCRIBED: 'PRESCRIBED',
  INTERACTS_WITH: 'INTERACTS',
  VISITED: 'VISITED',
  TREATS: 'TREATS',
  HAS_CONDITION: 'HAS',
};

const GraphViewer = ({ network, viewMode }) => {
  const [hoverNode, setHoverNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const fgRef = useRef();
  const wrapRef = useRef(null);
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const hasZoomed = useRef(false);

  // Measure container so ForceGraph2D gets real pixel dimensions.
  useEffect(() => {
    if (!wrapRef.current) return;
    const el = wrapRef.current;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setDims({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Reset zoom flag whenever the underlying network changes so the next
  // simulation gets properly framed.
  useEffect(() => {
    hasZoomed.current = false;
  }, [network]);

  const graphData = useMemo(() => {
    if (!network?.nodes || !network?.edges) return { nodes: [], links: [] };

    const nodes = network.nodes.map((n) => ({
      ...n,
      val: n.type === 'Patient' ? 22 : n.type === 'Doctor' ? 14 : 10,
      color: TYPE_COLORS[n.type] || '#5B665F',
    }));

    let links = network.edges.map((e) => {
      const isInteraction = e.label === 'INTERACTS_WITH';
      const severity = e.severity || 'Low';
      return {
        ...e,
        color: isInteraction ? SEVERITY_EDGE_COLORS[severity] || '#D9DCD3' : '#B0B8B3',
        width: isInteraction ? 2.5 : 1.2,
        distance: isInteraction ? 100 : 70,
      };
    });

    // Filter out links that reference missing nodes
    const nodeIdSet = new Set(nodes.map((n) => n.id));
    const before = links.length;
    links = links.filter((l) => nodeIdSet.has(l.source) && nodeIdSet.has(l.target));
    const removed = before - links.length;
    if (removed > 0) {
      console.warn(`GraphViewer: removed ${removed} links referencing missing nodes`);
    }

    return { nodes, links };
  }, [network]);

  // Build adjacency map for tooltips
  const nodeAdjacency = useMemo(() => {
    const map = new Map();
    if (!graphData.nodes.length) return map;
    graphData.nodes.forEach((n) => map.set(n.id, { edges: [], neighbors: [] }));
    graphData.links.forEach((l) => {
      const src = typeof l.source === 'object' ? l.source.id : l.source;
      const tgt = typeof l.target === 'object' ? l.target.id : l.target;
      if (map.has(src)) {
        map.get(src).edges.push(l);
        map.get(src).neighbors.push(tgt);
      }
      if (map.has(tgt)) {
        map.get(tgt).edges.push(l);
        map.get(tgt).neighbors.push(src);
      }
    });
    return map;
  }, [graphData]);

  const getTooltipData = useCallback((node) => {
    const adj = nodeAdjacency.get(node.id);
    if (!adj) return null;
    const relatedNodes = adj.neighbors
      .map((nid) => graphData.nodes.find((n) => n.id === nid))
      .filter(Boolean);
    return { node, edges: adj.edges, relatedNodes };
  }, [nodeAdjacency, graphData]);

  const handleEngineStop = useCallback(() => {
    if (!fgRef.current || hasZoomed.current) return;
    try {
      fgRef.current.zoomToFit(400, 50);
      hasZoomed.current = true;
    } catch (err) {
      // ignore timing issues
    }
  }, []);

  const nodeLabel = useCallback((node) => `${node.label} (${TYPE_LABELS[node.type] || node.type})`, []);

  const nodeCanvasObject = useCallback((node, ctx, globalScale) => {
    const r = node.type === 'Patient' ? 12 : node.type === 'Doctor' ? 8 : 6;
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.fill();
    ctx.strokeStyle = node === selectedNode ? '#C23B22' : '#fff';
    ctx.lineWidth = node === selectedNode ? 3 / globalScale : 1.5 / globalScale;
    ctx.stroke();

    // Show labels for patients, doctors, medications by default, and for hovered/selected nodes
    if (node === hoverNode || node === selectedNode || node.type === 'Patient' || node.type === 'Doctor' || node.type === 'Medication') {
      const fontSize = 11 / globalScale;
      ctx.font = `${node.type === 'Patient' ? 'bold ' : ''}${fontSize}px 'IBM Plex Mono', monospace`;
      ctx.fillStyle = '#16221F';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.label, node.x, node.y + r + fontSize + 2);
    }
  }, [hoverNode, selectedNode]);

  // Draw edge labels on the canvas
  const linkCanvasObject = useCallback((link, ctx, globalScale) => {
    const label = EDGE_LABEL_MAP[link.label] || link.label;
    if (!label) return;

    const sx = typeof link.source === 'object' ? link.source.x : 0;
    const sy = typeof link.source === 'object' ? link.source.y : 0;
    const tx = typeof link.target === 'object' ? link.target.x : 0;
    const ty = typeof link.target === 'object' ? link.target.y : 0;
    if (!sx || !sy || !tx || !ty) return;

    const midX = (sx + tx) / 2;
    const midY = (sy + ty) / 2;

    const fontSize = 9 / globalScale;
    ctx.font = `${fontSize}px 'IBM Plex Mono', monospace`;
    const textWidth = ctx.measureText(label).width;
    const padding = 3 / globalScale;

    // Background pill for readability
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.roundRect(midX - textWidth / 2 - padding, midY - fontSize / 2 - padding, textWidth + padding * 2, fontSize + padding * 2, 2 / globalScale);
    ctx.fill();

    ctx.fillStyle = '#5B665F';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, midX, midY);
  }, []);

  const handleNodeClick = useCallback((node) => {
    setSelectedNode((prev) => (prev?.id === node.id ? null : node));
  }, []);

  if (!network || graphData.nodes.length === 0) return null;

  const tooltipData = selectedNode ? getTooltipData(selectedNode) : null;

  // Build richer tooltip content per node type
  const getRichTooltip = () => {
    if (!tooltipData) return null;
    const { node, edges, relatedNodes } = tooltipData;

    // Medication-specific info
    if (node.type === 'Medication') {
      const prescribingDoctors = relatedNodes.filter((n) => n.type === 'Doctor');
      const interactingMeds = relatedNodes.filter((n) => n.type === 'Medication' && n.id !== node.id);
      const treatedConditions = relatedNodes.filter((n) => n.type === 'Condition');
      const severities = edges.filter((e) => e.severity).map((e) => e.severity);
      return (
        <div className="space-y-2">
          <div className="font-semibold text-ink">{node.label}</div>
          <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate">Medication</div>
          {prescribingDoctors.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Prescribed by</div>
              <div className="space-y-0.5">
                {prescribingDoctors.map((d) => (
                  <div key={d.id} className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: TYPE_COLORS.Doctor }} />
                    <span className="text-ink truncate">{d.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {interactingMeds.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Interacts with</div>
              <div className="space-y-0.5">
                {interactingMeds.slice(0, 4).map((m) => (
                  <div key={m.id} className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: TYPE_COLORS.Medication }} />
                    <span className="text-ink truncate">{m.label}</span>
                  </div>
                ))}
                {interactingMeds.length > 4 && (
                  <div className="text-slate">+{interactingMeds.length - 4} more</div>
                )}
              </div>
            </div>
          )}
          {severities.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Severity</div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-0.5" style={{ background: SEVERITY_EDGE_COLORS[severities[0]] || '#D9DCD3' }} />
                <span className="text-ink">{severities[0]}</span>
              </div>
            </div>
          )}
          {treatedConditions.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Treats</div>
              <div className="space-y-0.5">
                {treatedConditions.slice(0, 3).map((c) => (
                  <div key={c.id} className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: TYPE_COLORS.Condition }} />
                    <span className="text-ink truncate">{c.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Doctor-specific info
    if (node.type === 'Doctor') {
      const patients = relatedNodes.filter((n) => n.type === 'Patient');
      const meds = relatedNodes.filter((n) => n.type === 'Medication');
      const conflicts = edges.filter((e) => e.label === 'INTERACTS_WITH');
      return (
        <div className="space-y-2">
          <div className="font-semibold text-ink">{node.label}</div>
          <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate">Doctor</div>
          {patients.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Patients treated</div>
              <div className="text-ink">{patients.length}</div>
            </div>
          )}
          {meds.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Prescriptions issued</div>
              <div className="text-ink">{meds.length}</div>
            </div>
          )}
          {conflicts.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Conflicting prescriptions</div>
              <div className="text-ink">{conflicts.length}</div>
            </div>
          )}
        </div>
      );
    }

    // Patient-specific info
    if (node.type === 'Patient') {
      const docs = relatedNodes.filter((n) => n.type === 'Doctor');
      const meds = relatedNodes.filter((n) => n.type === 'Medication');
      const conds = relatedNodes.filter((n) => n.type === 'Condition');
      const conflicts = edges.filter((e) => e.label === 'INTERACTS_WITH');
      const severities = conflicts.map((e) => e.severity);
      const highest = ['Critical', 'High', 'Moderate', 'Low'].find((s) => severities.includes(s));
      return (
        <div className="space-y-2">
          <div className="font-semibold text-ink">{node.label}</div>
          <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate">Patient</div>
          {meds.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Active medications</div>
              <div className="text-ink">{meds.length}</div>
            </div>
          )}
          {conds.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Conditions</div>
              <div className="text-ink">{conds.length}</div>
            </div>
          )}
          {docs.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Healthcare providers</div>
              <div className="text-ink">{docs.length}</div>
            </div>
          )}
          {conflicts.length > 0 && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Medication conflicts</div>
              <div className="text-ink">{conflicts.length}</div>
            </div>
          )}
          {highest && (
            <div className="mt-1">
              <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-0.5">Highest interaction severity</div>
              <div className={`font-medium ${highest === 'Critical' || highest === 'High' ? 'text-danger' : highest === 'Moderate' ? 'text-amber' : 'text-slate'}`}>
                {highest}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Default fallback
    return (
      <div className="space-y-1.5">
        <div className="font-semibold text-ink">{node.label}</div>
        <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate">{TYPE_LABELS[node.type] || node.type}</div>
        <div className="space-y-0.5">
          {relatedNodes.slice(0, 6).map((n) => (
            <div key={n.id} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: TYPE_COLORS[n.type] || '#5B665F' }} />
              <span className="text-ink truncate">{n.label}</span>
            </div>
          ))}
          {relatedNodes.length > 6 && (
            <div className="text-slate">+{relatedNodes.length - 6} more</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={wrapRef}
      className="w-full h-[400px] sm:h-[500px] lg:h-[600px] card relative overflow-hidden min-h-[300px]"
    >
      <div className="absolute top-3 left-3 z-10 bg-white/95 border border-line rounded-sm p-3 text-xs w-48 shadow-sm">
        <div className="font-mono uppercase tracking-[0.18em] text-slate mb-2">Nodes</div>
        <div className="space-y-1.5">
          {Object.entries(TYPE_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
              <span className="text-ink">{TYPE_LABELS[type]}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-line">
          <div className="font-mono uppercase tracking-[0.18em] text-slate mb-2">Relationships</div>
          <div className="space-y-1.5 text-[10px]">
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-slate" />
              <span className="text-ink">VISITED → Patient ↔ Doctor</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-slate" />
              <span className="text-ink">TAKES → Patient ↔ Medication</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-slate" />
              <span className="text-ink">PRESCRIBED → Doctor ↔ Medication</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-slate" />
              <span className="text-ink">TREATS → Medication ↔ Condition</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5" style={{ background: '#C23B22' }} />
              <span className="text-ink">INTERACTS → Medication ↔ Medication</span>
            </div>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-line space-y-1.5">
          <div className="font-mono uppercase tracking-[0.18em] text-slate">Severity</div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5" style={{ background: '#C23B22' }} />
            <span className="text-ink">Severe / High</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5" style={{ background: '#B8792C' }} />
            <span className="text-ink">Moderate</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5" style={{ background: '#D9DCD3' }} />
            <span className="text-ink">Structural / Low</span>
          </div>
        </div>
      </div>

      {/* Node click tooltip */}
      {tooltipData && (
        <div className="absolute top-3 right-3 z-10 bg-white/95 border border-line rounded-sm p-3 text-xs w-56 shadow-sm max-h-80 overflow-y-auto">
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold text-ink">{tooltipData.node.label}</div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-slate hover:text-danger">
              ✕
            </button>
          </div>
          {getRichTooltip()}
        </div>
      )}

      {dims.width > 0 && dims.height > 0 && (
        <ForceGraph2D
          ref={fgRef}
          width={dims.width}
          height={dims.height}
          graphData={graphData}
          nodeLabel={nodeLabel}
          nodeCanvasObject={nodeCanvasObject}
          nodeCanvasObjectMode={() => 'replace'}
          linkCanvasObject={linkCanvasObject}
          linkCanvasObjectMode={() => 'after'}
          linkDirectionalArrowLength={0}
          linkDirectionalArrowRelPos={1}
          linkCurvature={0.15}
          linkWidth={(link) => link.width}
          linkColor={(link) => link.color}
          linkLabel={(link) => link.label}
          backgroundColor="#FFFFFF"
          warmupTicks={40}
          cooldownTicks={60}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
          onNodeHover={setHoverNode}
          onNodeClick={handleNodeClick}
          onEngineStop={handleEngineStop}
        />
      )}
    </div>
  );
};

export default GraphViewer;
