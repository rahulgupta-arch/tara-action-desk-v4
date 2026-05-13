import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  res.status(200).json({
    meeting_title: req.body?.title || 'Meeting',
    meeting_objective: 'Review discussion and identify actions.',
    key_discussion_points: ['Transcript reviewed', 'Action items identified'],
    decisions_taken: [],
    action_items: [
      { action: 'Prepare follow-up summary', suggested_owner: 'Rahul', priority: 'medium' },
    ],
  });
}
