import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { note } = req.body || {};
  return res.status(200).json({
    classification: "task",
    summary: note || "",
    tasks: [
      {
        title: "Follow up action",
        description: note || "",
        suggested_owner: "Harish",
        suggested_department: "Rays Sales",
        priority: "high",
        due_date_text: "Tomorrow",
        reminder_suggestion: "10:00 AM",
        follow_up_required: true
      }
    ]
  });
}
