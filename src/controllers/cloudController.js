const CloudConnection = require('../models/CloudConnection');

// GET /api/cloud
const getConnections = async (req, res) => {
  try {
    const connections = await CloudConnection.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(connections);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch cloud connections' });
  }
};

// POST /api/cloud
const addConnection = async (req, res) => {
  try {
    const { provider, label, region, accountId, accessKeyId } = req.body;

    // Mask the key
    const maskedKey = accessKeyId
      ? `${accessKeyId.slice(0, 4)}${'*'.repeat(8)}${accessKeyId.slice(-4)}`
      : '';

    const connection = await CloudConnection.create({
      userId: req.user._id,
      provider,
      label,
      region: region || '',
      accountId: accountId || '',
      maskedKey,
      status: 'active',
    });

    res.status(201).json(connection);
  } catch (err) {
    res.status(500).json({ message: 'Failed to add cloud connection' });
  }
};

// DELETE /api/cloud/:id
const removeConnection = async (req, res) => {
  try {
    const connection = await CloudConnection.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!connection) {
      return res.status(404).json({ message: 'Connection not found' });
    }

    await connection.deleteOne();
    res.json({ message: 'Cloud connection removed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove cloud connection' });
  }
};

// PATCH /api/cloud/:id/sync
const syncConnection = async (req, res) => {
  try {
    const connection = await CloudConnection.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { lastSynced: new Date(), status: 'active' },
      { new: true }
    );

    if (!connection) {
      return res.status(404).json({ message: 'Connection not found' });
    }

    res.json(connection);
  } catch (err) {
    res.status(500).json({ message: 'Failed to sync cloud connection' });
  }
};

module.exports = { getConnections, addConnection, removeConnection, syncConnection };