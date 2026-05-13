"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Task = {
  id: string;
  title: string;
  owner: string;
  dept: string;
  priority: "High" | "Medium" | "Low";
  status: string;
  due?: string;
  source?: string;
};

type Person = { id: string; name: string; role: string; department: string; active: boolean };
type Department = { id: string; name: string; defaultOwner: string; active: boolean };
type Project = { id: string; name: string; company: string; department: string; defaultOwner: string };

type AiTask = {
  title: string;
  description?: string;
  suggested_owner?: string;
  suggested_department?: string;
  suggested_project?: string;
  priority?: string;
  due_date_text?: string;
  reminder_suggestion?: string;
  follow_up_required?: boolean;
};

function IconBox({ label, className = "" }: { label: string; className?: string }) {
  return <span className={`inline-flex h-5 w-5 items-center justify-center text-sm ${className}`}>{label}</span>;
}

const menu = [
  { key: "today", label: "Today", icon: "⌂" },
  { key: "capture", label: "Quick Capture", icon: "🎙" },
  { key: "inbox", label: "Inbox", icon: "□" },
  { key: "tasks", label: "Tasks", icon: "✓" },
  { key: "meetings", label: "Meetings", icon: "☰" },
  { key: "people", label: "People", icon: "👥" },
  { key: "departments", label: "Departments", icon: "▣" },
  { key: "assistant", label: "AI Assistant", icon: "AI" },
  { key: "settings", label: "Settings", icon: "⚙" },
];

const initialPeople: Person[] = [
  { id: "p1", name: "Rahul", role: "Admin", department: "Personal", active: true },
  { id: "p2", name: "Harish", role: "PA", department: "Legal / CS / IPO", active: true },
  { id: "p3", name: "Prachi", role: "Operations", department: "Noor Ride", active: true },
  { id: "p4", name: "Babulal", role: "Company Secretary", department: "Legal / CS / IPO", active: true },
  { id: "p5", name: "Stephen", role: "CEO", department: "Arin Power", active: true },
  { id: "p6", name: "Finance Team", role: "Team", department: "Rays Finance", active: true },
  { id: "p7", name: "Sales Team", role: "Team", department: "Rays Sales", active: true },
];

const initialDepartments: Department[] = [
  { id: "d1", name: "Rays Sales", defaultOwner: "Harish", active: true },
  { id: "d2", name: "Legal / CS / IPO", defaultOwner: "Babulal", active: true },
  { id: "d3", name: "Noor Ride", defaultOwner: "Prachi", active: true },
  { id: "d4", name: "Arin Power", defaultOwner: "Stephen", active: true },
  { id: "d5", name: "TARA Product", defaultOwner: "Rahul", active: true },
  { id: "d6", name: "TARA O&M", defaultOwner: "O&M Team", active: true },
  { id: "d7", name: "BESS Factory", defaultOwner: "Rahul", active: true },
];

const initialProjects: Project[] = [
  { id: "pr1", name: "Borosil", company: "Rays Experts", department: "Rays Sales", defaultOwner: "Harish" },
  { id: "pr2", name: "Panchu Park", company: "Rays Experts", department: "Rays Projects / Execution", defaultOwner: "Rahul" },
  { id: "pr3", name: "Noor Ride Dubai Ops", company: "Noor Ride", department: "Noor Ride", defaultOwner: "Prachi" },
  { id: "pr4", name: "TARA Sales", company: "TARA", department: "TARA Product", defaultOwner: "Rahul" },
];

const initialTasks: Task[] = [
  { id: "t1", title: "Review Borosil revised GOER proposal", owner: "Rahul", dept: "Rays Sales", priority: "High", status: "Due Today", due: "Today", source: "manual" },
  { id: "t2", title: "Follow up on IPO due diligence documents", owner: "Harish", dept: "Legal / CS / IPO", priority: "High", status: "Overdue", due: "Yesterday", source: "manual" },
  { id: "t3", title: "Share Noor Ride complaint report", owner: "Prachi", dept: "Noor Ride", priority: "Medium", status: "Waiting Update", due: "Today", source: "manual" },
  { id: "t4", title: "Discuss Arin Power website flow with Stephen", owner: "Rahul", dept: "Arin Power", priority: "Medium", status: "Today", due: "Today", source: "manual" },
];

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h1>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative hidden md:block">
          <span className="absolute left-3 top-2.5 text-sm text-slate-400">⌕</span>
          <Input className="w-64 rounded-2xl pl-9" placeholder="Search tasks, meetings, people" />
        </div>
        <Button className="rounded-2xl"><span className="mr-2">+</span> Add</Button>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <Card className="rounded-3xl shadow-sm">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-950">{value}</p>
        </div>
        <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
          <IconBox label={icon} />
        </div>
      </CardContent>
    </Card>
  );
}

function TaskRow({ task, departments, onAssign }: { task: Task; departments: Department[]; onAssign: (taskId: string, dept: string) => void }) {
  const [selectedDept, setSelectedDept] = useState(task.dept);
  const badge = task.status === "Overdue" ? "bg-red-50 text-red-700" : task.status === "Waiting Update" ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700";
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-3">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-950">{task.title}</p>
          <p className="mt-0.5 text-xs text-slate-500">{task.owner} • {task.dept} • {task.priority}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${badge}`}>{task.status}</span>
          <Button variant="outline" className="h-7 rounded-lg px-2 text-xs">View</Button>
        </div>
      </div>
      <div className="mt-2 flex flex-col gap-1.5 border-t border-slate-100 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-slate-500">Assign to department</p>
        <div className="flex gap-1.5">
          <select className="h-7 max-w-40 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700" value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
            {departments.map((department) => <option key={department.id}>{department.name}</option>)}
          </select>
          <Button className="h-7 rounded-lg px-2 text-xs" onClick={() => onAssign(task.id, selectedDept)}>Assign</Button>
        </div>
      </div>
    </div>
  );
}

function TodayScreen({ tasks, departments, onAssignDepartment }: { tasks: Task[]; departments: Department[]; onAssignDepartment: (taskId: string, dept: string) => void }) {
  const overdue = tasks.filter((task) => task.status === "Overdue").length;
  const waiting = tasks.filter((task) => task.status === "Waiting Update").length;
  return (
    <div className="space-y-6">
      <Header title="Today Dashboard" subtitle="Rahul's command center for tasks, reminders and follow-ups." />
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Due Today" value={tasks.length} icon="◷" />
        <StatCard label="Overdue" value={overdue} icon="!" />
        <StatCard label="Waiting Update" value={waiting} icon="⏱" />
        <StatCard label="Meeting Actions" value="5" icon="☰" />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="rounded-3xl shadow-sm lg:col-span-2">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Today's Focus</h2>
              <Button variant="outline" className="rounded-xl">Generate Plan</Button>
            </div>
            <div className="space-y-3">
              {tasks.map((task) => <TaskRow key={task.id} task={task} departments={departments} onAssign={onAssignDepartment} />)}
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <IconBox label="AI" />
              <h2 className="text-lg font-semibold">AI Suggestion</h2>
            </div>
            <p className="text-sm leading-6 text-slate-600">Start with Borosil proposal, then push Harish for IPO documents. Noor complaint report can be followed up after lunch. Stephen call can be done in the evening.</p>
            <Button className="mt-5 w-full rounded-2xl">Create Follow-up Messages</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function QuickCaptureScreen({ onCreateTask, people, departments, projects }: { onCreateTask: (task: Task) => void; people: Person[]; departments: Department[]; projects: Project[] }) {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiTask, setAiTask] = useState<AiTask | null>(null);
  const [message, setMessage] = useState("");

  async function processNote() {
    if (!note.trim()) return;
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/ai/note-to-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note, people, departments, projects }),
      });
      const data = await response.json();
      const firstTask = data.tasks?.[0] || data.task || null;
      setAiTask(firstTask || {
        title: note.slice(0, 80),
        suggested_owner: "Rahul",
        suggested_department: "Personal",
        priority: "medium",
        due_date_text: "Not specified",
        reminder_suggestion: "Ask Rahul",
      });
    } catch (error) {
      setMessage("AI processing failed. A draft task has been prepared from the note.");
      setAiTask({ title: note.slice(0, 80), suggested_owner: "Rahul", suggested_department: "Personal", priority: "medium" });
    } finally {
      setLoading(false);
    }
  }

  function approveTask() {
    if (!aiTask) return;
    onCreateTask({
      id: `t${Date.now()}`,
      title: aiTask.title || "Untitled task",
      owner: aiTask.suggested_owner || "Rahul",
      dept: aiTask.suggested_department || "Personal",
      priority: (String(aiTask.priority || "Medium").toLowerCase() === "high" ? "High" : String(aiTask.priority || "Medium").toLowerCase() === "low" ? "Low" : "Medium") as Task["priority"],
      status: "Due Today",
      due: aiTask.due_date_text || "Not specified",
      source: "quick-capture",
    });
    setMessage("Task approved and added to Today Dashboard.");
    setNote("");
    setAiTask(null);
  }

  return (
    <div className="space-y-6">
      <Header title="Quick Capture" subtitle="Type, speak or paste anything. AI converts it into actions." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center gap-2"><IconBox label="🎙" /><h2 className="text-lg font-semibold">Add Note</h2></div>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} className="min-h-44 rounded-2xl" placeholder="Example: Ask Harish to follow up with Borosil tomorrow and remind me at 10 AM." />
            <div className="flex flex-wrap gap-2">
              <Button className="rounded-2xl" onClick={processNote} disabled={loading}><span className="mr-2">✦</span>{loading ? "Processing..." : "Process with AI"}</Button>
              <Button variant="outline" className="rounded-2xl"><span className="mr-2">🎙</span> Record Voice</Button>
              <Button variant="outline" className="rounded-2xl">Save Raw Note</Button>
            </div>
            {message && <p className="text-sm text-green-700">{message}</p>}
          </CardContent>
        </Card>
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center gap-2"><IconBox label="AI" /><h2 className="text-lg font-semibold">AI Preview</h2></div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-500">Suggested Task</p>
              <p className="mt-2 font-semibold text-slate-950">{aiTask?.title || "Process a note to see AI suggestion"}</p>
              <p className="mt-2 text-sm text-slate-600">Owner: {aiTask?.suggested_owner || "-"}</p>
              <p className="text-sm text-slate-600">Department: {aiTask?.suggested_department || "-"}</p>
              <p className="text-sm text-slate-600">Due: {aiTask?.due_date_text || "-"}</p>
              <p className="text-sm text-slate-600">Reminder: {aiTask?.reminder_suggestion || "-"}</p>
            </div>
            <div className="flex gap-2">
              <Button className="rounded-2xl" onClick={approveTask} disabled={!aiTask}>Approve Task</Button>
              <Button variant="outline" className="rounded-2xl">Edit</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InboxScreen() {
  return (
    <div className="space-y-6">
      <Header title="Inbox" subtitle="Review notes, email summaries and AI suggestions before creating final tasks." />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="rounded-3xl shadow-sm lg:col-span-2">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Action Inbox</h2>
                <p className="text-sm text-slate-500">Notes, voice inputs, meeting actions and email-derived tasks come here first.</p>
              </div>
              <Button className="rounded-2xl">Approve All Clear Items</Button>
            </div>
            <div className="grid gap-4">
              {["Ask finance to check Panchu Park invoices", "Need to review TARA Sales roadmap", "Prachi should send Noor complaint update"].map((note) => (
                <Card key={note} className="rounded-3xl shadow-sm">
                  <CardContent className="grid gap-4 p-5 md:grid-cols-3">
                    <div>
                      <p className="text-sm text-slate-500">Original Input</p>
                      <p className="mt-2 font-medium">{note}</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">AI Suggestion</p>
                      <p className="mt-2 text-sm text-slate-700">Create task, assign relevant department, set reminder for follow-up.</p>
                    </div>
                    <div className="flex items-center gap-2 md:justify-end">
                      <Button className="rounded-xl">Approve</Button>
                      <Button variant="outline" className="rounded-xl">Edit</Button>
                      <Button variant="ghost" className="rounded-xl">Archive</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-4 p-5">
            <div className="flex items-center gap-2"><IconBox label="✉" /><h2 className="text-lg font-semibold">Daily Mail Summary</h2></div>
            <p className="text-sm leading-6 text-slate-600">Connect Gmail later and run a daily AI prompt to summarize important emails, identify action items, and push them into this Inbox.</p>
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-950">Suggested automation</p>
              <p className="mt-2">Every morning at 8:30 AM: scan unread and important emails, summarize them, extract tasks, suggest owner, department and reminder.</p>
            </div>
            <Button className="w-full rounded-2xl">Set Daily Email Scan</Button>
            <Button variant="outline" className="w-full rounded-2xl">Run Mail Summary Now</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function TasksScreen({ tasks }: { tasks: Task[] }) {
  const columns = ["Open", "In Progress", "Waiting Update", "Completed"];
  return (
    <div className="space-y-6">
      <Header title="Task Board" subtitle="Track tasks by status, owner, department and due date." />
      <div className="grid gap-4 lg:grid-cols-4">
        {columns.map((col) => (
          <Card key={col} className="rounded-3xl shadow-sm">
            <CardContent className="p-4">
              <h2 className="mb-3 font-semibold">{col}</h2>
              <div className="space-y-3">
                {tasks.slice(0, col === "Completed" ? 1 : 3).map((task) => (
                  <div key={task.id + col} className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="mt-2 text-xs text-slate-500">{task.owner} • {task.dept}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MeetingsScreen({ onCreateTask }: { onCreateTask: (task: Task) => void }) {
  const [title, setTitle] = useState("");
  const [transcript, setTranscript] = useState("");
  const [link, setLink] = useState("");
  const [mom, setMom] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function generateMom() {
    setLoading(true);
    try {
      const response = await fetch("/api/ai/meeting-to-mom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, transcript, link }),
      });
      const data = await response.json();
      setMom(data);
    } catch (error) {
      setMom({
        meeting_title: title || "Meeting MOM",
        meeting_objective: "Review discussion and identify actions.",
        action_items: [{ action: "Review transcript and confirm action items", suggested_owner: "Rahul", suggested_department: "TARA Product", priority: "medium", suggested_deadline: "Today" }],
      });
    } finally {
      setLoading(false);
    }
  }

  function createTasksFromMom() {
    const items = mom?.action_items || [];
    items.forEach((item: any) => onCreateTask({
      id: `m${Date.now()}${Math.random()}`,
      title: item.action || "Meeting action",
      owner: item.suggested_owner || "Rahul",
      dept: item.suggested_department || "TARA Product",
      priority: String(item.priority || "medium").toLowerCase() === "high" ? "High" : "Medium",
      status: "Due Today",
      due: item.suggested_deadline || "Not specified",
      source: "meeting",
    }));
  }

  return (
    <div className="space-y-6">
      <Header title="Meeting Intelligence" subtitle="Import transcript links, paste transcript, generate English MOM, extract actions and assignments." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-4 p-5">
            <div>
              <h2 className="text-lg font-semibold">Add Meeting Source</h2>
              <p className="text-sm text-slate-500">Paste Read.ai, Gemini, Google Meet notes or transcript text.</p>
            </div>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-2xl" placeholder="Meeting title, example: Borosil GOER Review" />
            <Input value={link} onChange={(e) => setLink(e.target.value)} className="rounded-2xl" placeholder="Paste Read.ai or Gemini transcript link here" />
            <div className="grid gap-2 md:grid-cols-3">
              <Button variant="outline" className="rounded-2xl">Import Read.ai</Button>
              <Button variant="outline" className="rounded-2xl">Import Gemini</Button>
              <Button variant="outline" className="rounded-2xl">Upload File</Button>
            </div>
            <Textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} className="min-h-56 rounded-2xl" placeholder="Or paste meeting transcript here..." />
            <Button className="rounded-2xl" onClick={generateMom} disabled={loading}><span className="mr-2">☰</span>{loading ? "Generating..." : "Generate MOM"}</Button>
          </CardContent>
        </Card>
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-4 p-5">
            <h2 className="text-lg font-semibold">MOM Preview</h2>
            <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
              <p className="font-semibold text-slate-950">Meeting Objective</p>
              <p>{mom?.meeting_objective || "Generate MOM to see meeting objective."}</p>
              <p className="mt-3 font-semibold text-slate-950">Action Items</p>
              <ul className="mt-1 list-inside list-disc">
                {(mom?.action_items || []).map((item: any, index: number) => <li key={index}>{item.action} - {item.suggested_owner}</li>)}
                {!mom?.action_items && <li>No actions generated yet.</li>}
              </ul>
              <p className="mt-3 font-semibold text-slate-950">Source</p>
              <p>{link ? "Read.ai / Gemini link" : "Pasted transcript / uploaded file"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button className="rounded-2xl" onClick={createTasksFromMom} disabled={!mom}>Create Tasks</Button>
              <Button variant="outline" className="rounded-2xl">Edit MOM</Button>
              <Button variant="outline" className="rounded-2xl">Download MOM</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PeopleScreen({ people }: { people: Person[] }) {
  return (
    <div className="space-y-6">
      <Header title="People" subtitle="Manage team members for future task assignment." />
      <div className="grid gap-4 md:grid-cols-3">
        {people.map((p) => (
          <Card key={p.id} className="rounded-3xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-slate-100 p-3"><IconBox label="👤" /></div>
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-sm text-slate-500">{p.role} • {p.active ? "Active" : "Inactive"}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-xl bg-slate-50 p-2"><p className="font-semibold">8</p><p className="text-xs text-slate-500">Open</p></div>
                <div className="rounded-xl bg-slate-50 p-2"><p className="font-semibold">2</p><p className="text-xs text-slate-500">Overdue</p></div>
                <div className="rounded-xl bg-slate-50 p-2"><p className="font-semibold">4</p><p className="text-xs text-slate-500">Done</p></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function DepartmentsScreen({ departments }: { departments: Department[] }) {
  return (
    <div className="space-y-6">
      <Header title="Departments" subtitle="Manage department buckets used by AI and task assignment." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {departments.map((d) => (
          <Card key={d.id} className="rounded-3xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-slate-100 p-3"><IconBox label="▣" /></div>
                <div>
                  <p className="font-semibold">{d.name}</p>
                  <p className="text-sm text-slate-500">Default owner: {d.defaultOwner}</p>
                </div>
              </div>
              <Button variant="outline" className="mt-4 w-full rounded-2xl">Edit Department</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AssistantScreen({ tasks }: { tasks: Task[] }) {
  return (
    <div className="space-y-6">
      <Header title="AI Assistant" subtitle="Ask about tasks, meetings, pending work and follow-ups." />
      <Card className="rounded-3xl shadow-sm">
        <CardContent className="space-y-4 p-5">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold">Rahul</p>
            <p className="mt-1 text-sm text-slate-600">What should I focus on today?</p>
          </div>
          <div className="rounded-2xl bg-slate-950 p-4 text-white">
            <p className="text-sm font-semibold">TARA Assistant</p>
            <p className="mt-1 text-sm leading-6 text-slate-100">You have {tasks.length} focus items. First review Borosil, then follow up with Harish on IPO documents. After that, ask Prachi for Noor complaint update. I can draft all three messages.</p>
          </div>
          <div className="flex gap-2">
            <Input className="rounded-2xl" placeholder="Ask TARA Action Desk..." />
            <Button className="rounded-2xl"><span className="mr-2">💬</span> Ask</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsScreen({ people, departments, projects, onAddPerson, onAddDepartment, onAddProject }: { people: Person[]; departments: Department[]; projects: Project[]; onAddPerson: (name: string) => void; onAddDepartment: (name: string) => void; onAddProject: (name: string) => void }) {
  const [personName, setPersonName] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [projectName, setProjectName] = useState("");
  return (
    <div className="space-y-6">
      <Header title="Settings and Master Data" subtitle="Nothing should be hardcoded. Admin can add people, departments, projects and rules." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-3 p-5">
            <h2 className="font-semibold">People</h2>
            <div className="flex gap-2"><Input className="rounded-2xl" value={personName} onChange={(e) => setPersonName(e.target.value)} placeholder="Add person" /><Button className="rounded-2xl" onClick={() => { onAddPerson(personName); setPersonName(""); }}>Add</Button></div>
            <div className="space-y-2">{people.map((person) => <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm" key={person.id}>{person.name}</p>)}</div>
          </CardContent>
        </Card>
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-3 p-5">
            <h2 className="font-semibold">Departments</h2>
            <div className="flex gap-2"><Input className="rounded-2xl" value={departmentName} onChange={(e) => setDepartmentName(e.target.value)} placeholder="Add department" /><Button className="rounded-2xl" onClick={() => { onAddDepartment(departmentName); setDepartmentName(""); }}>Add</Button></div>
            <div className="space-y-2">{departments.map((department) => <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm" key={department.id}>{department.name}</p>)}</div>
          </CardContent>
        </Card>
        <Card className="rounded-3xl shadow-sm">
          <CardContent className="space-y-3 p-5">
            <h2 className="font-semibold">Projects / Clients</h2>
            <div className="flex gap-2"><Input className="rounded-2xl" value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Add project" /><Button className="rounded-2xl" onClick={() => { onAddProject(projectName); setProjectName(""); }}>Add</Button></div>
            <div className="space-y-2">{projects.map((project) => <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm" key={project.id}>{project.name}</p>)}</div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {["Assignment Rules", "Reminder Rules", "TARA Mapping"].map((label) => (
          <Card key={label} className="rounded-3xl shadow-sm">
            <CardContent className="p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-2xl bg-slate-100 p-3"><IconBox label="▦" /></div>
                <h2 className="font-semibold">{label}</h2>
              </div>
              <p className="text-sm leading-6 text-slate-600">Manage rules in next sprint. Data model is already included in Supabase schema.</p>
              <Button className="mt-4 w-full rounded-2xl">Manage</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function TaraActionDeskApp() {
  const [active, setActive] = useState("today");
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshCount, setRefreshCount] = useState(0);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [people, setPeople] = useState<Person[]>(initialPeople);
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  const [projects, setProjects] = useState<Project[]>(initialProjects);

  function refreshDashboard() {
    setLastUpdated(new Date());
    setRefreshCount((count) => count + 1);
  }

  function addTask(task: Task) {
    setTasks((current) => [task, ...current]);
    setLastUpdated(new Date());
  }

  function assignDepartment(taskId: string, dept: string) {
    setTasks((current) => current.map((task) => task.id === taskId ? { ...task, dept } : task));
    setLastUpdated(new Date());
  }

  function addPerson(name: string) {
    if (!name.trim()) return;
    setPeople((current) => [...current, { id: `p${Date.now()}`, name, role: "Team Member", department: "", active: true }]);
  }

  function addDepartment(name: string) {
    if (!name.trim()) return;
    setDepartments((current) => [...current, { id: `d${Date.now()}`, name, defaultOwner: "Rahul", active: true }]);
  }

  function addProject(name: string) {
    if (!name.trim()) return;
    setProjects((current) => [...current, { id: `pr${Date.now()}`, name, company: "", department: "", defaultOwner: "Rahul" }]);
  }

  const formattedLastUpdated = useMemo(() => lastUpdated.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }), [lastUpdated]);

  const screens: Record<string, React.ReactNode> = {
    today: <TodayScreen tasks={tasks} departments={departments} onAssignDepartment={assignDepartment} />,
    capture: <QuickCaptureScreen onCreateTask={addTask} people={people} departments={departments} projects={projects} />,
    inbox: <InboxScreen />,
    tasks: <TasksScreen tasks={tasks} />,
    meetings: <MeetingsScreen onCreateTask={addTask} />,
    people: <PeopleScreen people={people} />,
    departments: <DepartmentsScreen departments={departments} />,
    assistant: <AssistantScreen tasks={tasks} />,
    settings: <SettingsScreen people={people} departments={departments} projects={projects} onAddPerson={addPerson} onAddDepartment={addDepartment} onAddProject={addProject} />,
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 border-r border-slate-200 bg-white p-5 lg:block">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-950 p-3 text-white"><span className="text-lg">✓</span></div>
              <div>
                <p className="text-lg font-semibold">TARA</p>
                <p className="text-xs text-slate-500">Action Desk</p>
              </div>
            </div>
          </div>
          <nav className="space-y-2">
            {menu.map((item) => {
              const selected = active === item.key;
              return (
                <button key={item.key} onClick={() => setActive(item.key)} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${selected ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                  <IconBox label={item.icon} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>
        <main className="flex-1 p-4 md:p-8">
          <div className="mb-5 flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-950">Dashboard status</p>
              <p className="text-xs text-slate-500">Last updated: {formattedLastUpdated} • Manual refreshes: {refreshCount}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">MVP preview</span>
              <Button variant="outline" className="rounded-2xl" onClick={refreshDashboard}><span className="mr-2">↻</span> Refresh</Button>
            </div>
          </div>
          <div className="mb-4 flex gap-2 overflow-x-auto lg:hidden">
            {menu.map((item) => (
              <Button key={item.key} variant={active === item.key ? "default" : "outline"} className="rounded-2xl whitespace-nowrap" onClick={() => setActive(item.key)}>{item.label}</Button>
            ))}
          </div>
          <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            {screens[active]}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
