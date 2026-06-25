const mongoose = require('mongoose');

const QuestStepSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  done: { type: Boolean, default: false },
}, { _id: true, timestamps: false });

const QuestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'JournalUser', required: true, index: true },
  objectiveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Objective', required: true, index: true },
  title: { type: String, required: true, trim: true },
  body: { type: String, default: '', trim: true },
  type: {
    type: String,
    enum: ['note', 'todo', 'mission', 'reflection', 'plan'],
    default: 'mission',
    index: true,
  },
  status: {
    type: String,
    enum: ['open', 'doing', 'done', 'blocked', 'archived'],
    default: 'open',
    index: true,
  },
  dueDate: { type: Date, default: null },
  steps: [QuestStepSchema],
  aiMeta: {
    generated: { type: Boolean, default: false },
    model: { type: String, default: '' },
  },
}, { timestamps: true });

QuestSchema.index({ userId: 1, objectiveId: 1, updatedAt: -1 });

module.exports = mongoose.model('Quest', QuestSchema);
