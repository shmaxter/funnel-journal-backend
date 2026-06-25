const express = require('express');
const Objective = require('../models/Objective');
const Quest = require('../models/Quest');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

function parsePagination(req) {
  const page = Math.max(1, parseInt(req.query.page || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));
  return { page, limit, skip: (page - 1) * limit };
}

router.get('/', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req);
    const filter = { userId: req.userId };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) filter.title = { $regex: String(req.query.q), $options: 'i' };

    const [items, total] = await Promise.all([
      Objective.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Objective.countDocuments(filter),
    ]);
    res.json({ items, page, limit, total, hasMore: skip + items.length < total });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const objective = await Objective.create({
      userId: req.userId,
      title,
      desiredState: req.body.desiredState || '',
      why: req.body.why || '',
      status: req.body.status || 'active',
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
      targetDate: req.body.targetDate || null,
    });
    res.status(201).json({ objective });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [objective, quests] = await Promise.all([
      Objective.findOne({ _id: req.params.id, userId: req.userId }).lean(),
      Quest.find({ objectiveId: req.params.id, userId: req.userId }).sort({ updatedAt: -1 }).limit(20).lean(),
    ]);
    if (!objective) return res.status(404).json({ error: 'Objective not found' });
    res.json({ objective, quests });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const allowed = ['title', 'desiredState', 'why', 'status', 'tags', 'targetDate'];
    const patch = {};
    for (const key of allowed) if (key in req.body) patch[key] = req.body[key];
    const objective = await Objective.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: patch },
      { new: true, runValidators: true },
    );
    if (!objective) return res.status(404).json({ error: 'Objective not found' });
    res.json({ objective });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const objective = await Objective.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!objective) return res.status(404).json({ error: 'Objective not found' });
    await Quest.deleteMany({ objectiveId: req.params.id, userId: req.userId });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
