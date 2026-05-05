// Seeded threat intelligence data — reflects your actual Trinetra pipeline output (Works as a fallback)

const THREAT_NODES = [
  { node_id: 'user_eve',         node_type: 'User',      threat_score: 0.487, severity: 'High',     provider: 'AWS',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'user_alice',       node_type: 'User',      threat_score: 0.473, severity: 'Medium',   provider: 'AWS',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'vm_007',           node_type: 'VM',        threat_score: 0.469, severity: 'High',     provider: 'AWS',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'vm_021',           node_type: 'VM',        threat_score: 0.462, severity: 'Medium',   provider: 'GCP',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'role_admin',       node_type: 'Role',      threat_score: 0.458, severity: 'Critical', provider: 'Azure', risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'CVE-2024-5678',    node_type: 'CVE',       threat_score: 0.451, severity: 'High',     provider: 'AWS',   risk_score: 6.895, exploit_prob: 0.576 },
  { node_id: 'ip_185_220_101_1', node_type: 'IP',        threat_score: 0.446, severity: 'Medium',   provider: 'AWS',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'user_bob',         node_type: 'User',      threat_score: 0.441, severity: 'Medium',   provider: 'GCP',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'vm_015',           node_type: 'VM',        threat_score: 0.438, severity: 'Medium',   provider: 'Azure', risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'CVE-2024-1234',    node_type: 'CVE',       threat_score: 0.431, severity: 'Medium',   provider: 'GCP',   risk_score: 4.2,   exploit_prob: 0.41 },
  { node_id: 'role_owner',       node_type: 'Role',      threat_score: 0.428, severity: 'High',     provider: 'AWS',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'ip_91_108_4_1',   node_type: 'IP',        threat_score: 0.421, severity: 'Low',      provider: 'Azure', risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'vm_gcp_001',       node_type: 'VM',        threat_score: 0.418, severity: 'Low',      provider: 'GCP',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'CVE-2024-9999',    node_type: 'CVE',       threat_score: 0.414, severity: 'Medium',   provider: 'AWS',   risk_score: 3.8,   exploit_prob: 0.38 },
  { node_id: 'user_john',        node_type: 'User',      threat_score: 0.408, severity: 'Low',      provider: 'Azure', risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'vm_az_003',        node_type: 'VM',        threat_score: 0.401, severity: 'Low',      provider: 'Azure', risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'ctr_01',           node_type: 'Container', threat_score: 0.396, severity: 'Low',      provider: 'GCP',   risk_score: 0.0,   exploit_prob: 0.0  },
  { node_id: 'CVE-2024-7777',    node_type: 'CVE',       threat_score: 0.385, severity: 'Low',      provider: 'GCP',   risk_score: 2.9,   exploit_prob: 0.29 },
  { node_id: 'ip_45_95_168_10',  node_type: 'IP',        threat_score: 0.371, severity: 'Low',      provider: 'GCP',   risk_score: 0.0,   exploit_prob: 0.0  },
];

const ALERTS = [
  { id: 'ALT-001', node_id: 'role_admin',        severity: 'Critical', provider: 'Azure', message: 'Privilege escalation on role_admin — lateral movement via ASSUMES_ROLE from 3 user entities',          timestamp: new Date(Date.now() - 2   * 60 * 1000).toISOString() },
  { id: 'ALT-002', node_id: 'user_eve',           severity: 'High',     provider: 'AWS',   message: 'Anomalous API call pattern from user_eve — 47 INVOKE actions in a 90-second window',                   timestamp: new Date(Date.now() - 8   * 60 * 1000).toISOString() },
  { id: 'ALT-003', node_id: 'CVE-2024-5678',      severity: 'High',     provider: 'AWS',   message: 'Active exploitation attempt — CVE-2024-5678 (CVSS 6.9) linked to vm_007 and vm_021',                  timestamp: new Date(Date.now() - 15  * 60 * 1000).toISOString() },
  { id: 'ALT-004', node_id: 'vm_007',             severity: 'High',     provider: 'AWS',   message: 'Compromise path identified — vm_007 → ip_185_220_101_1 → user_eve chain detected by GNN',             timestamp: new Date(Date.now() - 22  * 60 * 1000).toISOString() },
  { id: 'ALT-005', node_id: 'role_owner',         severity: 'High',     provider: 'AWS',   message: 'role_owner assumed by non-baseline entity — 100% compromise probability across 1000 simulated scenarios', timestamp: new Date(Date.now() - 31  * 60 * 1000).toISOString() },
  { id: 'ALT-006', node_id: 'ip_185_220_101_1',   severity: 'Medium',   provider: 'AWS',   message: 'External IP flagged — 185.220.101.1 associated with Tor exit nodes in threat intelligence feeds',     timestamp: new Date(Date.now() - 45  * 60 * 1000).toISOString() },
  { id: 'ALT-007', node_id: 'vm_021',             severity: 'Medium',   provider: 'GCP',   message: 'Unusual cross-cloud traffic — vm_021 (GCP) establishing connections to Azure-hosted endpoints',       timestamp: new Date(Date.now() - 58  * 60 * 1000).toISOString() },
  { id: 'ALT-008', node_id: 'CVE-2024-1234',      severity: 'Medium',   provider: 'GCP',   message: 'CVE scan activity — ip_91_108_4_1 performing reconnaissance on CVE-2024-1234 targets',               timestamp: new Date(Date.now() - 72  * 60 * 1000).toISOString() },
];

// GET /api/dashboard/summary
const getSummary = async (req, res) => {
  res.json({
    node_counts:        { User: 9, VM: 10, IP: 4, CVE: 6, Role: 4, Container: 4 },
    total_nodes:        37,
    edge_count:         205,
    severity_breakdown: { Critical: 1, High: 5, Medium: 8, Low: 23 },
    cloud_breakdown:    { AWS: 14, Azure: 12, GCP: 11 },
    pipeline_status:    'scenario_00000 processed — 3 scenarios aggregated',
    last_run:           new Date(Date.now() - 3600000).toISOString(),
    model_metrics:      { f1: 0.42, auc: 0.61, threshold: 0.40 },
  });
};

// GET /api/dashboard/nodes?node_type=User&limit=20
const getNodes = async (req, res) => {
  const { node_type, limit = 20 } = req.query;
  let nodes = THREAT_NODES;
  if (node_type) nodes = nodes.filter((n) => n.node_type === node_type);
  res.json({ nodes: nodes.slice(0, parseInt(limit)), total: nodes.length });
};

// GET /api/dashboard/nodes/:nodeId
const getNode = async (req, res) => {
  const node = THREAT_NODES.find((n) => n.node_id === req.params.nodeId);
  if (!node) return res.status(404).json({ message: `Node '${req.params.nodeId}' not found` });

  res.json({
    ...node,
    shap_values: {
      z_log:        parseFloat((Math.random() * 0.30).toFixed(3)),
      z_cve:        parseFloat((Math.random() * 0.25).toFixed(3)),
      z_identity:   parseFloat((Math.random() * 0.20).toFixed(3)),
      risk_score:   parseFloat((Math.random() * 0.15).toFixed(3)),
      exploit_prob: parseFloat((Math.random() * 0.10).toFixed(3)),
    },
    attack_path:
      node.node_type === 'User'
        ? [`${node.node_id} → role_admin → vm_007 → ip_185_220_101_1`]
        : node.node_type === 'VM'
        ? [`ip_185_220_101_1 → ${node.node_id} → CVE-2024-5678`]
        : [],
    mitre_tactics:
      node.threat_score > 0.46
        ? ['Privilege Escalation', 'Lateral Movement', 'Defense Evasion']
        : node.threat_score > 0.43
        ? ['Initial Access', 'Credential Access']
        : ['Discovery'],
    summary:
      node.severity === 'Critical' || node.severity === 'High'
        ? `${node.severity} threat detected on ${node.node_id}. GNN score: ${node.threat_score.toFixed(3)}. Structural (RGCN) + temporal (GRU) anomaly confirmed.`
        : `Low risk entity. GNN score: ${node.threat_score.toFixed(3)}.`,
  });
};

// GET /api/dashboard/alerts?limit=10
const getAlerts = async (req, res) => {
  const { limit = 10, severity } = req.query;
  let alerts = ALERTS;
  if (severity) alerts = alerts.filter((a) => a.severity === severity);
  res.json({ alerts: alerts.slice(0, parseInt(limit)), total: alerts.length });
};

// GET /api/dashboard/metrics
const getMetrics = async (req, res) => {
  res.json({
    f1: 0.42,
    auc: 0.61,
    threshold: 0.40,
    critical: 1,
    high: 5,
    medium: 8,
    low: 23,
    total_evaluated: 37,
    scenarios_run: 3,
    pipeline_stages: {
      stage0b: 'Rule-based log generation (2000 logs)',
      stage1:  'Rule-based normalization',
      stage2:  'BGE-large embeddings (23/23 valid)',
      stage3a: 'Regex CVE extraction (6 CVEs found)',
      stage3b: 'e5-large CVE risk scoring',
      stage4:  'Identity embeddings (23 entities)',
      stage5:  'Heterogeneous graph (37 nodes, 205 edges)',
      stage6:  'RGCN structural scoring',
      stage7:  'GRU temporal scoring',
      stage8:  'FT-Transformer fusion scoring',
      stage9:  'SHAP explanations',
      stage10: 'Security report generation',
    },
  });
};

module.exports = { getSummary, getNodes, getNode, getAlerts, getMetrics };