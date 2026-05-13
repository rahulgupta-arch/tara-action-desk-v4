import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  return res.status(200).json({
    meeting_title: "Meeting Summary",
    meeting_objective: "Review discussion and identify actions.",
    participants: [],
    key_discussion_points: [],
    decisions_taken: [],
    risks_and_concerns: [],
    open_points: [],
    action_items: [],
    suggested_next_steps: []
  });
}
