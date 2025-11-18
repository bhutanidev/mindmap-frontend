import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import ForceGraph2D from "react-force-graph-2d";

export default function ConceptMap({ docId, onBack }) {
  const [graph, setGraph] = useState(null);
  const [loading, setLoading] = useState(true);
  const fgRef = useRef();

  useEffect(() => {
    async function fetchMap() {
      try {
        const res = await axios.get(`http://127.0.0.1:8000/map/${docId}`);
        const { nodes, edges } = res.data;

        const formatted = {
          nodes: nodes.map((n) => ({
            id: n.id,
            name: n.name,
            description: n.description || "No description",
            confidence: n.confidence?.toFixed(2) || "N/A",
          })),
          links: edges.map((e) => ({
            source: e.source,
            target: e.target,
            label: e.relation || "related",
            confidence: e.confidence?.toFixed(2) || "N/A",
          })),
        };

        setGraph(formatted);
      } catch (err) {
        console.error("Error fetching graph:", err);
        alert("Failed to fetch concept map.");
      } finally {
        setLoading(false);
      }
    }
    fetchMap();
  }, [docId]);

  useEffect(() => {
    if (fgRef.current) {
      const id = setTimeout(() => fgRef.current.zoomToFit(600, 150), 1000);
      return () => clearTimeout(id);
    }
  }, [graph]);

  if (loading)
    return <p className="text-center text-gray-600">Loading concept map...</p>;

  return (
    <div className="text-center">
      <button
        onClick={onBack}
        className="bg-gray-700 text-white px-4 py-2 rounded mb-4 hover:bg-gray-800"
      >
        ← Back
      </button>

      <div className="w-full h-[90vh] bg-white shadow rounded-xl overflow-hidden">
        {graph && (
          <ForceGraph2D
            ref={fgRef}
            graphData={graph}
            nodeRelSize={10}
            nodeAutoColorBy="group"
            linkDirectionalArrowLength={10}
            linkDirectionalArrowRelPos={1}
            linkCurvature={0.15}
            enableNodeDrag={true}
            warmupTicks={200}
            cooldownTicks={0}

            // ✅ Increased spacing forces
            d3Force={(name, force) => {
              if (name === "charge") {
                force.strength(-1600); // stronger repulsion
              }
              if (name === "link") {
                force.distance(350).strength(0.9); // longer edges
              }
              if (name === "center") {
                force.strength(0); // disable gravity centering
              }
              if (name === "collision") {
                force.radius(70); // spacing between nodes based on size
              }
              return force;
            }}

            // ✅ Thicker, darker edges
            linkWidth={() => 2.5}
            linkColor={() => "rgba(80, 80, 80, 0.85)"}

            // ✅ Edge labels
            linkCanvasObjectMode={() => "after"}
            linkCanvasObject={(link, ctx, globalScale) => {
              const label = link.label;
              if (!label) return;
              const start = link.source;
              const end = link.target;
              if (typeof start !== "object" || typeof end !== "object") return;

              const textPos = {
                x: (start.x + end.x) / 2,
                y: (start.y + end.y) / 2,
              };

              const fontSize = 11 / globalScale;
              ctx.font = `bold ${fontSize}px Sans-Serif`;
              ctx.fillStyle = "rgba(40,40,40,0.9)";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(label, textPos.x, textPos.y);
            }}

            // ✅ Larger, readable node labels inside circles
            nodeCanvasObjectMode={() => "replace"}
            nodeCanvasObject={(node, ctx, globalScale) => {
              const label = node.name;
              const fontSize = 12 / globalScale;
              const radius = 22;

              ctx.beginPath();
              ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
              ctx.fillStyle = node.color || "rgba(120, 180, 220, 0.9)";
              ctx.fill();

              ctx.lineWidth = 2;
              ctx.strokeStyle = "rgba(50, 50, 50, 0.3)";
              ctx.stroke();

              ctx.font = `bold ${fontSize}px Sans-Serif`;
              ctx.fillStyle = "black";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";

              const maxWidth = radius * 1.8;
              const words = label.split(" ");
              let line = "";
              const lines = [];
              for (const w of words) {
                const testLine = line + w + " ";
                if (ctx.measureText(testLine).width > maxWidth) {
                  lines.push(line.trim());
                  line = w + " ";
                } else line = testLine;
              }
              lines.push(line.trim());

              const lineHeight = fontSize * 1.2;
              const offsetY = -((lines.length - 1) * lineHeight) / 2;
              lines.forEach((l, i) => {
                ctx.fillText(l, node.x, node.y + offsetY + i * lineHeight);
              });
            }}
          />
        )}
      </div>
    </div>
  );
}
