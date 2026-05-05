const neo4j = require('../services/neo4jService');

// GET /api/graph
const getGraph = async (req, res) => {
  const isLive = await neo4j.ping();

  if (isLive) {
    try {
      const [nodes, edges] = await Promise.all([
        neo4j.getLiveNodes(),
        neo4j.getLiveEdges(),
      ]);
      return res.json({
        nodes,
        edges,
        source: 'neo4j-live',
        total_nodes: nodes.length,
        total_edges: edges.length,
      });
    } catch (err) {
      console.warn('[Graph] Neo4j query failed, falling back to seed data:', err.message);
    }
  }

  res.json({
    nodes: neo4j.SEED_NODES,
    edges: neo4j.SEED_EDGES,
    source: 'seeded-fallback',
    total_nodes: neo4j.SEED_NODES.length,
    total_edges: neo4j.SEED_EDGES.length,
  });
};

// GET /api/graph/summary
const getGraphSummary = async (req, res) => {
  const isLive = await neo4j.ping();

  if (isLive) {
    try {
      const { nodeCounts, edgeCount, severityCounts } = await neo4j.getLiveSummary();
      return res.json({
        node_counts:        Object.fromEntries(nodeCounts.map((r) => [r.type, r.count])),
        edge_count:         edgeCount,
        severity_breakdown: Object.fromEntries(severityCounts.map((r) => [r.severity, r.count])),
        source: 'neo4j-live',
      });
    } catch (err) {
      console.warn('[Graph] Summary query failed:', err.message);
    }
  }

  res.json({
    node_counts:        { User: 9, VM: 10, IP: 4, CVE: 6, Role: 4, Container: 4 },
    edge_count:         205,
    severity_breakdown: { Critical: 1, High: 5, Medium: 8, Low: 23 },
    source: 'seeded-fallback',
  });
};

// GET /api/graph/nodes/:nodeId
const getNodeDetail = async (req, res) => {
  const { nodeId } = req.params;
  const isLive = await neo4j.ping();

  if (isLive) {
    try {
      const node = await neo4j.getLiveNodeDetail(nodeId);
      if (node) return res.json({ ...node, source: 'neo4j-live' });
    } catch (err) {
      console.warn('[Graph] Node detail query failed:', err.message);
    }
  }

  const seed = neo4j.SEED_NODES.find((n) => n.node_id === nodeId);
  if (!seed) return res.status(404).json({ message: `Node '${nodeId}' not found` });

  res.json({
    ...seed,
    edges: neo4j.SEED_EDGES.filter(
      (e) => e.source === nodeId || e.target === nodeId
    ),
    source: 'seeded-fallback',
  });
};

// GET /api/graph/status
const getStatus = async (req, res) => {
  const isLive = await neo4j.ping();
  res.json({
    neo4j_connected: isLive,
    source: isLive ? 'neo4j-live' : 'seeded-fallback',
    message: isLive
      ? 'Connected to Neo4j AuraDB — showing live pipeline data'
      : 'Neo4j unavailable — showing seeded demo data',
  });
};

module.exports = { getGraph, getGraphSummary, getNodeDetail, getStatus };