const express = require('express');
const Objective = require('../models/Objective');
const Quest = require('../models/Quest');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

function parsePagination(req) {
  const page = Math.max(1, parseInt(req.query.page || '1', 10));
  const limit = Math.min(75, Math.max(1, parseInt(req.query.limit || '30', 10)));
  return { page, limit, skip: (page - 1) * limit };
}

async function assertObjective(userId, objectiveId) {
  const objective = await Objective.findOne({ _id: objectiveId, userId });
  return objective;
}

router.get('/', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req);
    const filter = { userId: req.userId };
    if (req.query.objectiveId) filter.objectiveId = req.query.objectiveId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.type) filter.type = req.query.type;

    const [items, total] = await Promise.all([
      Quest.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Quest.countDocuments(filter),
    ]);
    res.json({ items, page, limit, total, hasMore: skip + items.length < total });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    const objectiveId = req.body.objectiveId;
    if (!title || !objectiveId) return res.status(400).json({ error: 'Title and objectiveId are required' });
    const objective = await assertObjective(req.userId, objectiveId);
    if (!objective) return res.status(404).json({ error: 'Objective not found' });

    const quest = await Quest.create({
      userId: req.userId,
      objectiveId,
      title,
      body: req.body.body || '',
      type: req.body.type || 'mission',
      status: req.body.status || 'open',
      dueDate: req.body.dueDate || null,
      steps: Array.isArray(req.body.steps) ? req.body.steps : [],
      aiMeta: req.body.aiMeta || undefined,
    });
    res.status(201).json({ quest });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const quest = await Quest.findOne({ _id: req.params.id, userId: req.userId }).lean();
    if (!quest) return res.status(404).json({ error: 'Quest not found' });
    res.json({ quest });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const allowed = ['title', 'body', 'type', 'status', 'dueDate', 'steps'];
    const patch = {};
    for (const key of allowed) if (key in req.body) patch[key] = req.body[key];
    const quest = await Quest.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: patch },
      { new: true, runValidators: true },
    );
    if (!quest) return res.status(404).json({ error: 'Quest not found' });
    res.json({ quest });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const quest = await Quest.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!quest) return res.status(404).json({ error: 'Quest not found' });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
