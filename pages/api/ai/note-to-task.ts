import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const note = req.body?.note || '';
  res.status(200).json({
    classification: 'task',
    summary: note,
    tasks: [{ title: note.slice(0, 80), description: note, priority: 'medium' }],
  });
}
