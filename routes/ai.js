const express = require('express');
const OpenAI = require('openai');
const Objective = require('../models/Objective');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

function fallbackPlan(objective) {
  const title = objective?.title || 'Objective';
  const desired = objective?.desiredState || 'the desired state';
  return [
    {
      title: `Define the win condition for ${title}`,
      body: `Write the visible proof that ${desired} has become real. Keep it concrete enough that a stranger could verify it.`,
      type: 'reflection',
      steps: [
        { title: 'Write the current state in one paragraph', done: false },
        { title: 'Write the desired state in one paragraph', done: false },
        { title: 'List three proof signals', done: false },
      ],
    },
    {
      title: `Create the first visible action`,
      body: `Pick one action that moves the objective from idea to evidence today.`,
      type: 'mission',
      steps: [
        { title: 'Choose the smallest public or personal action', done: false },
        { title: 'Do it or schedule it', done: false },
        { title: 'Record what changed after', done: false },
      ],
    },
    {
      title: `Review the loop`,
      body: `Assess what worked, what leaked attention, and what the next quest should be.`,
      type: 'plan',
      steps: [
        { title: 'Mark completed steps', done: false },
        { title: 'Write one lesson', done: false },
        { title: 'Create the next quest', done: false },
      ],
    },
  ];
}

function parseJsonArray(text) {
  const raw = String(text || '').trim();
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(raw.slice(start, end + 1));
    return Array.isArray(parsed) ? parsed : null;
  } catch (_error) {
    return null;
  }
}

router.post('/quest-plan', async (req, res, next) => {
  try {
    const objective = await Objective.findOne({ _id: req.body.objectiveId, userId: req.userId }).lean();
    if (!objective) return res.status(404).json({ error: 'Objective not found' });

    const providers=[];
    if(process.env.OPENAI_API_KEY)providers.push(['openai',process.env.OPENAI_API_KEY,process.env.OPENAI_MODEL||'gpt-4.1-mini']);
    if(process.env.AI_DEEPSEEK_FALLBACK_ENABLED==='true'&&process.env.DEEPSEEK_API_KEY)
      providers.push(['deepseek',process.env.DEEPSEEK_API_KEY,process.env.DEEPSEEK_MODEL||'deepseek-flash']);
    for(const [source,apiKey,model] of providers){
      try{
        const client=new OpenAI({apiKey,maxRetries:0,timeout:10000,baseURL:source==='deepseek'?'https://api.deepseek.com':'https://api.openai.com/v1'});
        const response = await client.chat.completions.create({
      model,...(source==='deepseek'?{thinking:{type:'disabled'}}:{}),
      temperature: 0.4,
      messages: [
        {
          role: 'system',
          content: 'You convert objectives into concrete quests. Return only valid JSON array. Each item must have title, body, type, and steps. type is note, todo, mission, reflection, or plan. steps is an array of {title, done:false}. No markdown.',
        },
        {
          role: 'user',
          content: JSON.stringify({
            objective: {
              title: objective.title,
              desiredState: objective.desiredState,
              why: objective.why,
              tags: objective.tags || [],
              targetDate: objective.targetDate,
            },
            request: req.body.prompt || 'Create three useful quests for this objective.',
          }),
        },
      ],
    });

        const choice=response.choices?.[0];
        if(choice?.message?.refusal||choice?.finish_reason==='content_filter')return res.status(422).json({error:'Unsupported request'});
        const quests=choice?.finish_reason==='stop'&&parseJsonArray(choice.message.content);
        const usable=s=>typeof s==='string'&&s.trim().length>0;
        if(quests?.length&&quests.length<=12&&quests.every(q=>usable(q?.title)&&usable(q.body)&&
          ['note','todo','mission','reflection','plan'].includes(q.type)&&Array.isArray(q.steps)&&q.steps.length&&
          q.steps.every(s=>usable(s?.title)&&s.done===false)))return res.json({source,quests});
      }catch(e){
        if(e.status===400||e.status===403||e.status===422)throw e;
      }
    }
    res.json({source:'fallback',quests:fallbackPlan(objective)});
  } catch (error) {
    next(error);
  }
});

module.exports = router;
