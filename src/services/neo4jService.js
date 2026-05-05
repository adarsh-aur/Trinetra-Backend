const neo4j = require('neo4j-driver');
const threading = require('threading'); 

let _driver = null;

const getDriver = () => {
  if (!_driver) {
    try {
      _driver = neo4j.driver(
        process.env.NEO4J_URI,
        neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD),
        {
          maxConnectionLifetime: 3 * 60 * 60 * 1000, // 3 hours
          connectionTimeout: 5000,
          disableLosslessIntegers: true, // returns JS numbers instead of Neo4j Integer objects
        }
      );
    } catch (err) {
      console.warn('[Neo4j] Driver initialization failed:', err.message);
      return null;
    }
  }
  return _driver;
};

const runQuery = async (cypher, params = {}) => {
  const driver = getDriver();
  if (!driver) throw new Error('Neo4j driver unavailable');

  const session = driver.session();
  try {
    const result = await session.run(cypher, params);
    return result.records.map((record) => {
      const obj = {};
      record.keys.forEach((key) => {
        const val = record.get(key);
        // Convert any remaining Neo4j integers
        obj[key] = neo4j.isInt(val) ? val.toNumber() : val;
      });
      return obj;
    });
  } finally {
    await session.close();
  }
};

const ping = async () => {
  try {
    await runQuery('RETURN 1 AS ok');
    return true;
  } catch {
    return false;
  }
};

const getLiveNodes = async () =>
  runQuery(`
    MATCH (n)
    RETURN
      n.node_id                                    AS node_id,
      labels(n)[0]                                 AS node_type,
      coalesce(n.final_threat_score, 0.0)          AS threat_score,
      coalesce(n.severity,           'Low')         AS severity,
      coalesce(n.risk_score,         0.0)           AS risk_score,
      coalesce(n.exploit_prob,       0.0)           AS exploit_prob,
      coalesce(n.summary,            '')            AS summary
    ORDER BY threat_score DESC
    LIMIT 50
  `);

const getLiveEdges = async () =>
  runQuery(`
    MATCH (a)-[r]->(b)
    WHERE a.node_id IS NOT NULL AND b.node_id IS NOT NULL
    RETURN a.node_id AS source, type(r) AS relation, b.node_id AS target
    LIMIT 300
  `);

const getLiveSummary = async () => {
  const [nodeCounts, edgeResult, severityCounts] = await Promise.all([
    runQuery(`MATCH (n) RETURN labels(n)[0] AS type, count(n) AS count`),
    runQuery(`MATCH ()-[r]->() RETURN count(r) AS total`),
    runQuery(`
      MATCH (n) WHERE n.severity IS NOT NULL
      RETURN n.severity AS severity, count(n) AS count
    `),
  ]);
  return {
    nodeCounts,
    edgeCount: edgeResult[0]?.total ?? 0,
    severityCounts,
  };
};

const getLiveNodeDetail = async (nodeId) => {
  const results = await runQuery(
    `
    MATCH (n {node_id: $nid})
    RETURN
      n.node_id                           AS node_id,
      labels(n)[0]                        AS node_type,
      coalesce(n.final_threat_score, 0.0) AS threat_score,
      coalesce(n.severity,     'Low')     AS severity,
      coalesce(n.risk_score,   0.0)       AS risk_score,
      coalesce(n.exploit_prob, 0.0)       AS exploit_prob,
      coalesce(n.shap_phi_log,      0.0)  AS shap_log,
      coalesce(n.shap_phi_cve,      0.0)  AS shap_cve,
      coalesce(n.shap_phi_risk,     0.0)  AS shap_risk,
      coalesce(n.shap_phi_exploit,  0.0)  AS shap_exploit,
      coalesce(n.shap_phi_identity, 0.0)  AS shap_identity,
      coalesce(n.attack_path,  '')        AS attack_path,
      coalesce(n.summary,      '')        AS summary,
      coalesce(n.security_report, '{}')   AS security_report
  `,
    { nid: nodeId }
  );

  if (!results.length) return null;

  const edges = await runQuery(
    `
    MATCH (a {node_id: $nid})-[r]->(b)
    RETURN a.node_id AS src, type(r) AS rel, b.node_id AS dst
    LIMIT 20
  `,
    { nid: nodeId }
  );

  return { ...results[0], edges };
};

// ── Seeded fallback data (mirrors your actual Neo4j pipeline output) ─────────
const SEED_NODES = [
  { node_id: 'user_eve',          node_type: 'User',      threat_score: 0.487, severity: 'High',     risk_score: 0.0,   exploit_prob: 0.0,  summary: 'Anomalous API call pattern — 47 INVOKE actions in 90s window' },
  { node_id: 'user_alice',        node_type: 'User',      threat_score: 0.473, severity: 'Medium',   risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'vm_007',            node_type: 'VM',        threat_score: 0.469, severity: 'High',     risk_score: 0.0,   exploit_prob: 0.0,  summary: 'Vulnerable VM on confirmed attack path' },
  { node_id: 'vm_021',            node_type: 'VM',        threat_score: 0.462, severity: 'Medium',   risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'role_admin',        node_type: 'Role',      threat_score: 0.458, severity: 'Critical', risk_score: 0.0,   exploit_prob: 0.0,  summary: 'Privilege escalation via ASSUMES_ROLE from 3 user entities' },
  { node_id: 'CVE-2024-5678',     node_type: 'CVE',       threat_score: 0.451, severity: 'High',     risk_score: 6.895, exploit_prob: 0.576, summary: 'Active exploitation attempt detected' },
  { node_id: 'ip_185_220_101_1',  node_type: 'IP',        threat_score: 0.446, severity: 'Medium',   risk_score: 0.0,   exploit_prob: 0.0,  summary: 'Associated with Tor exit nodes in threat intelligence' },
  { node_id: 'user_bob',          node_type: 'User',      threat_score: 0.441, severity: 'Medium',   risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'vm_015',            node_type: 'VM',        threat_score: 0.438, severity: 'Medium',   risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'CVE-2024-1234',     node_type: 'CVE',       threat_score: 0.431, severity: 'Medium',   risk_score: 4.2,   exploit_prob: 0.41, summary: '' },
  { node_id: 'role_owner',        node_type: 'Role',      threat_score: 0.428, severity: 'High',     risk_score: 0.0,   exploit_prob: 0.0,  summary: '100% compromise rate across all 1000 simulated scenarios' },
  { node_id: 'ip_91_108_4_1',    node_type: 'IP',        threat_score: 0.421, severity: 'Low',      risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'vm_gcp_001',        node_type: 'VM',        threat_score: 0.418, severity: 'Low',      risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'CVE-2024-9999',     node_type: 'CVE',       threat_score: 0.414, severity: 'Medium',   risk_score: 3.8,   exploit_prob: 0.38, summary: '' },
  { node_id: 'user_john',         node_type: 'User',      threat_score: 0.408, severity: 'Low',      risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'vm_az_003',         node_type: 'VM',        threat_score: 0.401, severity: 'Low',      risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'ctr_01',            node_type: 'Container', threat_score: 0.396, severity: 'Low',      risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
  { node_id: 'CVE-2024-7777',     node_type: 'CVE',       threat_score: 0.385, severity: 'Low',      risk_score: 2.9,   exploit_prob: 0.29, summary: '' },
  { node_id: 'ip_45_95_168_10',   node_type: 'IP',        threat_score: 0.371, severity: 'Low',      risk_score: 0.0,   exploit_prob: 0.0,  summary: '' },
];

const SEED_EDGES = [
  { source: 'user_eve',          relation: 'ASSUMES_ROLE',  target: 'role_admin'    },
  { source: 'user_alice',        relation: 'ASSUMES_ROLE',  target: 'role_owner'    },
  { source: 'user_eve',          relation: 'ACCESSED',      target: 'vm_007'        },
  { source: 'vm_007',            relation: 'VULNERABLE_TO', target: 'CVE-2024-5678' },
  { source: 'vm_021',            relation: 'VULNERABLE_TO', target: 'CVE-2024-1234' },
  { source: 'ip_185_220_101_1',  relation: 'SOURCE_OF',     target: 'user_eve'      },
  { source: 'user_bob',          relation: 'ACCESSED',      target: 'vm_015'        },
  { source: 'role_admin',        relation: 'HAS_ACCESS_TO', target: 'vm_007'        },
  { source: 'user_john',         relation: 'ACCESSED',      target: 'vm_az_003'     },
  { source: 'vm_gcp_001',        relation: 'VULNERABLE_TO', target: 'CVE-2024-9999' },
  { source: 'ctr_01',            relation: 'DEPLOYED_ON',   target: 'vm_gcp_001'    },
  { source: 'ip_91_108_4_1',    relation: 'SCANNED',       target: 'CVE-2024-1234' },
  { source: 'role_owner',        relation: 'HAS_ACCESS_TO', target: 'vm_007'        },
  { source: 'role_owner',        relation: 'HAS_ACCESS_TO', target: 'vm_021'        },
];

module.exports = {
  ping,
  getLiveNodes,
  getLiveEdges,
  getLiveSummary,
  getLiveNodeDetail,
  SEED_NODES,
  SEED_EDGES,
};