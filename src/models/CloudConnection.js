const mongoose = require('mongoose');

const cloudConnectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ['aws', 'azure', 'gcp'],
      required: [true, 'Cloud provider is required'],
    },
    label: {
      type: String,
      required: [true, 'Connection label is required'],
      trim: true,
      maxlength: [60, 'Label cannot exceed 60 characters'],
    },
    region: {
      type: String,
      trim: true,
      default: '',
    },
    accountId: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'error'],
      default: 'active',
    },
    maskedKey: {
      type: String,
      default: '',
    },
    lastSynced: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CloudConnection', cloudConnectionSchema);