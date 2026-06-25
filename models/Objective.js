const mongoose = require('mongoose');

const ObjectiveSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'JournalUser', required: true, index: true },
  title: { type: String, required: true, trim: true },
  desiredState: { type: String, default: '', trim: true },
  why: { type: String, default: '', trim: true },
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'archived'],
    default: 'active',
    index: true,
  },
  tags: [{ type: String, trim: true }],
  targetDate: { type: Date, default: null },
}, { timestamps: true });

ObjectiveSchema.index({ userId: 1, status: 1, updatedAt: -1 });

module.exports = mongoose.model('Objective', ObjectiveSchema);
