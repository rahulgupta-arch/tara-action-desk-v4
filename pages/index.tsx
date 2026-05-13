import { useEffect, useMemo, useState } from 'react';

type Person = { id: string; name: string; role: string; department: string };
type Department = { id: string; name: string; defaultOwner: string };
type Project = { id: string; name: string; department: string; owner: string };
type Task = {
  id: string;
  title: string;
  description: string;
  owner: string;
  department: string;
  project: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Waiting Update' | 'Completed' | 'Closed';
  due: string;
  source: string;
  createdAt: string;
};
type InboxItem = { id: string; text: string; suggestion: string; source: string };
type Meeting = { id: string; title: string; transcript: string; mom: string; actions: string[] };

type AppData = {
  people: Person[];
  departments: Department[];
  projects: Project[];
  tasks: Task[];
  inbox: InboxItem[];
  meetings: Meeting[];
};

const uid = () => Math.random().toString(36).slice(2, 10);

const initialPeople: Person[] = [
  { id: uid(), name: 'Rahul', role: 'Admin', department: 'Personal' },
  { id: uid(), name: 'Harish', role: 'Personal Assistant', department: 'Personal / IPO' },
  { id: uid(), name: 'Prachi', role: 'Operations Follow-up', department: 'Noor Ride' },
  { id: uid(), name: 'Babulal', role: 'Company Secretary', department: 'Legal / CS / IPO' },
  { id: uid(), name: 'Stephen', role: 'CEO, Arin Power', department: 'Arin Power' },
  { id: uid(), name: 'Faizan', role: 'Dubai Operations', department: 'Noor Ride' },
  { id: uid(), name: 'Finance Team', role: 'Team', department: 'Rays Finance' },
  { id: uid(), name: 'Sales Team', role: 'Team', department: 'Rays Sales' },
  { id: uid(), name: 'O&M Team', role: 'Team', department: 'TARA O&M' },
  { id: uid(), name: 'Legal Team', role: 'Team', department: 'Legal / CS / IPO' },
];

const initialDepartments: Department[] = [
  { id: uid(), name: 'Personal', defaultOwner: 'Rahul' },
  { id: uid(), name: 'Rays Experts', defaultOwner: 'Rahul' },
  { id: uid(), name: 'Rays Sales', defaultOwner: 'Sales Team' },
  { id: uid(), name: 'Rays Projects / Execution', defaultOwner: 'Rahul' },
  { id: uid(), name: 'Rays Finance', defaultOwner: 'Finance Team' },
  { id: uid(), name: 'Legal / CS / IPO', defaultOwner: 'Babulal' },
  { id: uid(), name: 'Regulatory / RERC / GOAR', defaultOwner: 'Legal Team' },
  { id: uid(), name: 'TARA Product', defaultOwner: 'Rahul' },
  { id: uid(), name: 'TARA Sales', defaultOwner: 'Sales Team' },
  { id: uid(), name: 'TARA O&M', defaultOwner: 'O&M Team' },
  { id: uid(), name: 'Noor Ride', defaultOwner: 'Prachi' },
  { id: uid(), name: 'Arin Power', defaultOwner: 'Stephen' },
  { id: uid(), name: 'BESS Factory', defaultOwner: 'Rahul' },
  { id: uid(), name: 'HR / Recruitment', defaultOwner: 'Harish' },
  { id: uid(), name: 'Family / Personal', defaultOwner: 'Rahul' },
];

const initialProjects: Project[] = [
  { id: uid(), name: 'Borosil', department: 'Rays Sales', owner: 'Sales Team' },
  { id: uid(), name: 'DCM', department: 'Rays Sales', owner: 'Sales Team' },
  { id: uid(), name: 'INOX', department: 'Rays Sales', owner: 'Sales Team' },
  { id: uid(), name: 'Panchu Park', department: 'Rays Projects / Execution', owner: 'Rahul' },
  { id: uid(), name: 'Noor Ride Dubai Ops', department: 'Noor Ride', owner: 'Prachi' },
  { id: uid(), name: 'TARA Sales', department: 'TARA Sales', owner: 'Rahul' },
  { id: uid(), name: 'TARA O&M', department: 'TARA O&M', owner: 'O&M Team' },
  { id: uid(), name: 'BESS Factory', department: 'BESS Factory', owner: 'Rahul' },
  { id: uid(), name: 'Arin Power', department: 'Arin Power', owner: 'Stephen' },
];

const cleanData: AppData = {
  people: initialPeople,
  departments: initialDepartments,
  projects: initialProjects,
  tasks: [],
  inbox: [],
  meetings: [],
};

const menu = [
  ['today', 'Today'],
  ['capture', 'Quick Capture'],
  ['inbox', 'Inbox'],
  ['tasks', 'Tasks'],
  ['meetings', 'Meetings'],
  ['people', 'People'],
  ['departments', 'Departments'],
  ['assistant', 'AI Assistant'],
  ['settings', 'Settings'],
];

function guessFromText(text: string, data: AppData) {
  const lower = text.toLowerCase();
  let department = 'Personal';
  let owner = 'Rahul';
  let project = '';
  let priority: 'High' | 'Medium' | 'Low' = 'Medium';

  for (const p of data.projects) {
    if (lower.includes(p.name.toLowerCase())) {
      project = p.name;
      department = p.department;
      owner = p.owner;
      priority = 'High';
    }
  }
  for (const d of data.departments) {
    if (lower.includes(d.name.toLowerCase()) || lower.includes(d.name.split(' ')[0].toLowerCase())) {
      department = d.name;
      owner = d.defaultOwner;
    }
  }
  for (const p of data.people) {
    if (lower.includes(p.name.toLowerCase())) owner = p.name;
  }
  if (lower.includes('ipo') || lower.includes('legal') || lower.includes('urgent') || lower.includes('payment') || lower.includes('proposal')) priority = 'High';
  if (lower.includes('noor')) { department = 'Noor Ride'; owner = 'Prachi'; }
  if (lower.includes('stephen') || lower.includes('arin')) { department = 'Arin Power'; owner = 'Stephen'; project = 'Arin Power'; }
  if (lower.includes('babulal') || lower.includes('cs')) { department = 'Legal / CS / IPO'; owner = 'Babulal'; }
  if (lower.includes('harish')) owner = 'Harish';

  return { department, owner, project, priority };
}

function Button({ children, onClick, variant = 'dark', className = '', type = 'button' }: any) {
  const base = 'rounded-xl px-3 py-2 text-sm font-medium transition disabled:opacity-50';
  const styles = variant === 'outline' ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50' : variant === 'ghost' ? 'text-slate-600 hover:bg-slate-100' : 'bg-slate-950 text-white hover:bg-slate-800';
  return <button type={type} onClick={onClick} className={`${base} ${styles} ${className}`}>{children}</button>;
}

function Card({ children, className = '' }: any) { return <div className={`rounded-3xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>; }
function Field({ label, children }: any) { return <label className="block"><span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>{children}</label>; }

export default function Home() {
  const [active, setActive] = useState('today');
  const [data, setData] = useState<AppData>(cleanData);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [note, setNote] = useState('');
  const [preview, setPreview] = useState<Task | null>(null);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [transcript, setTranscript] = useState('');
  const [momPreview, setMomPreview] = useState<Meeting | null>(null);
  const [newPerson, setNewPerson] = useState({ name: '', role: '', department: 'Personal' });
  const [newDept, setNewDept] = useState({ name: '', defaultOwner: 'Rahul' });
  const [newProject, setNewProject] = useState({ name: '', department: 'Rays Sales', owner: 'Sales Team' });

  useEffect(() => {
    const saved = localStorage.getItem('tara-action-desk-v5');
    if (saved) setData(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('tara-action-desk-v5', JSON.stringify(data));
  }, [data]);

  const openTasks = data.tasks.filter(t => t.status !== 'Completed' && t.status !== 'Closed');
  const closedTasks = data.tasks.filter(t => t.status === 'Completed' || t.status === 'Closed');

  function refresh() { setLastUpdated(new Date()); }

  function resetWorkspace() {
    if (confirm('This will clear tasks, inbox and meetings but keep pre-fed people, departments and projects. Continue?')) {
      setData({ ...cleanData, people: data.people, departments: data.departments, projects: data.projects });
      setPreview(null);
      setNote('');
      refresh();
    }
  }

  function processNote() {
    if (!note.trim()) return alert('Please type a note first.');
    const guess = guessFromText(note, data);
    setPreview({
      id: uid(),
      title: note.length > 72 ? `${note.slice(0, 72)}...` : note,
      description: note,
      owner: guess.owner,
      department: guess.department,
      project: guess.project,
      priority: guess.priority,
      status: 'Open',
      due: note.toLowerCase().includes('tomorrow') ? 'Tomorrow' : 'Not set',
      source: 'Quick Capture',
      createdAt: new Date().toISOString(),
    });
  }

  function saveRawNote() {
    if (!note.trim()) return alert('Please type a note first.');
    setData(d => ({ ...d, inbox: [{ id: uid(), text: note, source: 'Raw Note', suggestion: 'Review and convert into task if needed.' }, ...d.inbox] }));
    setNote('');
    setActive('inbox');
    refresh();
  }

  function approveTask(task = preview) {
    if (!task) return;
    setData(d => ({ ...d, tasks: [task, ...d.tasks] }));
    setPreview(null);
    setNote('');
    setActive('today');
    refresh();
  }

  function closeTask(id: string) {
    setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === id ? { ...t, status: 'Closed' } : t) }));
    refresh();
  }

  function assignDepartment(id: string, department: string) {
    const dept = data.departments.find(d => d.name === department);
    setData(d => ({ ...d, tasks: d.tasks.map(t => t.id === id ? { ...t, department, owner: dept?.defaultOwner || t.owner } : t) }));
    refresh();
  }

  function approveInbox(item: InboxItem) {
    const guess = guessFromText(item.text, data);
    const task: Task = { id: uid(), title: item.text.length > 72 ? `${item.text.slice(0, 72)}...` : item.text, description: item.text, owner: guess.owner, department: guess.department, project: guess.project, priority: guess.priority, status: 'Open', due: 'Not set', source: item.source, createdAt: new Date().toISOString() };
    setData(d => ({ ...d, tasks: [task, ...d.tasks], inbox: d.inbox.filter(i => i.id !== item.id) }));
    refresh();
  }

  function archiveInbox(id: string) { setData(d => ({ ...d, inbox: d.inbox.filter(i => i.id !== id) })); refresh(); }

  function runMailSummary() {
    const items: InboxItem[] = [
      { id: uid(), text: 'Email action: Review client proposal pending in inbox.', source: 'Daily Mail Summary', suggestion: 'Create task for Rahul or Sales Team.' },
      { id: uid(), text: 'Email action: Follow up on payment confirmation with finance.', source: 'Daily Mail Summary', suggestion: 'Assign to Rays Finance.' },
      { id: uid(), text: 'Email action: Reply to pending meeting request.', source: 'Daily Mail Summary', suggestion: 'Create reminder for today.' },
    ];
    setData(d => ({ ...d, inbox: [...items, ...d.inbox] }));
    refresh();
  }

  function generateMom() {
    const base = transcript.trim() || meetingLink.trim();
    if (!base) return alert('Please paste a transcript, Read.ai link, Gemini link or notes.');
    const actions = ['Prepare follow-up summary', 'Assign pending action owners', 'Review next steps and deadlines'];
    const meeting: Meeting = {
      id: uid(),
      title: meetingTitle || 'Untitled Meeting',
      transcript: base,
      mom: `Minutes of Meeting\n\nObjective: Understand discussion, decisions and action items.\n\nKey points:\n- Meeting source reviewed.\n- Important items captured for follow-up.\n- Actions should be assigned and tracked.\n\nDecisions:\n- MOM should be saved.\n- Action items should be converted into tasks after approval.`,
      actions,
    };
    setMomPreview(meeting);
  }

  function saveMeeting() {
    if (!momPreview) return;
    setData(d => ({ ...d, meetings: [momPreview, ...d.meetings] }));
    refresh();
  }

  function createTasksFromMeeting() {
    if (!momPreview) return;
    const newTasks: Task[] = momPreview.actions.map(action => {
      const guess = guessFromText(action + ' ' + momPreview.title, data);
      return { id: uid(), title: action, description: `${action}\n\nFrom meeting: ${momPreview.title}`, owner: guess.owner, department: guess.department, project: guess.project, priority: 'Medium', status: 'Open', due: 'Not set', source: 'Meeting', createdAt: new Date().toISOString() };
    });
    setData(d => ({ ...d, tasks: [...newTasks, ...d.tasks], meetings: [momPreview, ...d.meetings] }));
    setActive('tasks');
    refresh();
  }

  function downloadMom() {
    if (!momPreview) return;
    const blob = new Blob([momPreview.mom], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${momPreview.title.replace(/[^a-z0-9]/gi, '_') || 'meeting'}_MOM.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function addPerson() {
    if (!newPerson.name.trim()) return;
    setData(d => ({ ...d, people: [...d.people, { id: uid(), ...newPerson }] }));
    setNewPerson({ name: '', role: '', department: 'Personal' });
  }
  function addDepartment() {
    if (!newDept.name.trim()) return;
    setData(d => ({ ...d, departments: [...d.departments, { id: uid(), ...newDept }] }));
    setNewDept({ name: '', defaultOwner: 'Rahul' });
  }
  function addProject() {
    if (!newProject.name.trim()) return;
    setData(d => ({ ...d, projects: [...d.projects, { id: uid(), ...newProject }] }));
    setNewProject({ name: '', department: 'Rays Sales', owner: 'Sales Team' });
  }

  function Header({ title, subtitle }: any) {
    return <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div><h1 className="text-2xl font-semibold text-slate-950">{title}</h1><p className="text-sm text-slate-500">{subtitle}</p></div><div className="flex gap-2"><Button onClick={() => setActive('capture')}>+ Add Note</Button><Button variant="outline" onClick={refresh}>Refresh</Button></div></div>;
  }

  function TaskLine({ task }: { task: Task }) {
    return <div className="rounded-2xl border border-slate-100 bg-white p-3"><div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between"><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-950">{task.title}</p><p className="mt-0.5 text-xs text-slate-500">{task.owner} • {task.department} • {task.priority}</p></div><div className="flex flex-wrap gap-1.5"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{task.status}</span><Button variant="outline" className="py-1 text-xs" onClick={() => alert(task.description)}>View</Button><Button className="py-1 text-xs" onClick={() => closeTask(task.id)}>Close</Button></div></div>{task.status !== 'Closed' && task.status !== 'Completed' && <div className="mt-2 flex flex-col gap-1.5 border-t border-slate-100 pt-2 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-slate-500">Assign to department</p><div className="flex gap-1.5"><select className="h-8 rounded-lg border border-slate-200 px-2 text-xs" defaultValue={task.department} onChange={e => assignDepartment(task.id, e.target.value)}>{data.departments.map(d => <option key={d.id}>{d.name}</option>)}</select></div></div>}</div>;
  }

  const screen = useMemo(() => {
    if (active === 'today') return <div className="space-y-6"><Header title="Today Dashboard" subtitle="Clean workspace. Start adding your own notes from scratch." /><div className="grid gap-4 md:grid-cols-4"><Card className="p-5"><p className="text-sm text-slate-500">Open</p><p className="text-2xl font-semibold">{openTasks.length}</p></Card><Card className="p-5"><p className="text-sm text-slate-500">Inbox</p><p className="text-2xl font-semibold">{data.inbox.length}</p></Card><Card className="p-5"><p className="text-sm text-slate-500">Meetings</p><p className="text-2xl font-semibold">{data.meetings.length}</p></Card><Card className="p-5"><p className="text-sm text-slate-500">Closed</p><p className="text-2xl font-semibold">{closedTasks.length}</p></Card></div><div className="grid gap-5 lg:grid-cols-3"><Card className="p-5 lg:col-span-2"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Today's Focus</h2><Button variant="outline" onClick={() => alert(openTasks.length ? 'Suggested focus: close high priority tasks first, then clear Inbox.' : 'No active tasks yet. Add your first note from Quick Capture.')}>Generate Plan</Button></div><div className="space-y-3">{openTasks.length ? openTasks.map(t => <TaskLine key={t.id} task={t} />) : <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">No tasks yet. Start from Quick Capture or Inbox.</div>}</div></Card><Card className="p-5"><h2 className="text-lg font-semibold">AI Suggestion</h2><p className="mt-3 text-sm leading-6 text-slate-600">Your dashboard is clean. Add notes, run mail summary, or paste meeting transcript. TARA will convert them into actions for approval.</p><Button className="mt-4 w-full" onClick={() => setActive('capture')}>Add First Note</Button></Card></div></div>;
    if (active === 'capture') return <div className="space-y-6"><Header title="Quick Capture" subtitle="Type a note and convert it into a task. Data is saved in this browser for demo." /><div className="grid gap-5 lg:grid-cols-2"><Card className="space-y-4 p-5"><h2 className="text-lg font-semibold">Add Note</h2><textarea className="min-h-44 w-full rounded-2xl border border-slate-200 p-3 text-sm" value={note} onChange={e => setNote(e.target.value)} placeholder="Example: Ask Harish to follow up with Borosil tomorrow and remind me at 10 AM." /><div className="flex flex-wrap gap-2"><Button onClick={processNote}>Process with AI</Button><Button variant="outline" onClick={saveRawNote}>Save Raw Note</Button><Button variant="outline" onClick={() => alert('Voice recording will be connected in backend sprint.')}>Record Voice</Button></div></Card><Card className="space-y-4 p-5"><h2 className="text-lg font-semibold">AI Preview</h2>{preview ? <div className="rounded-2xl bg-slate-50 p-4 text-sm"><p className="font-semibold">{preview.title}</p><p className="mt-2">Owner: {preview.owner}</p><p>Department: {preview.department}</p><p>Project: {preview.project || 'Not set'}</p><p>Priority: {preview.priority}</p><p>Due: {preview.due}</p></div> : <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">AI preview will appear here.</div>}<div className="flex gap-2"><Button onClick={() => approveTask()} disabled={!preview}>Approve Task</Button><Button variant="outline" onClick={() => setPreview(null)}>Clear</Button></div></Card></div></div>;
    if (active === 'inbox') return <div className="space-y-6"><Header title="Inbox" subtitle="Email summary and raw notes appear here first. Approve only what should become a task." /><div className="grid gap-5 lg:grid-cols-3"><Card className="p-5 lg:col-span-2"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Action Inbox</h2><Button onClick={() => data.inbox.forEach(approveInbox)}>Approve All</Button></div><div className="space-y-3">{data.inbox.length ? data.inbox.map(item => <div key={item.id} className="rounded-2xl border border-slate-100 p-4"><p className="text-sm font-medium">{item.text}</p><p className="mt-1 text-xs text-slate-500">{item.source}: {item.suggestion}</p><div className="mt-3 flex gap-2"><Button onClick={() => approveInbox(item)}>Approve</Button><Button variant="outline" onClick={() => archiveInbox(item.id)}>Archive</Button></div></div>) : <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">Inbox is empty.</div>}</div></Card><Card className="space-y-4 p-5"><h2 className="text-lg font-semibold">Daily Mail Summary</h2><p className="text-sm text-slate-600">For now this creates sample email actions. Later it will connect to Gmail and run automatically.</p><Button className="w-full" onClick={runMailSummary}>Run Mail Summary Now</Button><Button variant="outline" className="w-full" onClick={() => alert('Daily email automation will be added after Gmail integration.')}>Set Daily Email Scan</Button></Card></div></div>;
    if (active === 'tasks') return <div className="space-y-6"><Header title="Task Board" subtitle="Track open, closed and department-wise tasks." /><div className="grid gap-4 lg:grid-cols-2"><Card className="p-5"><h2 className="mb-4 text-lg font-semibold">Open Tasks</h2><div className="space-y-3">{openTasks.length ? openTasks.map(t => <TaskLine key={t.id} task={t} />) : <p className="text-sm text-slate-500">No open tasks.</p>}</div></Card><Card className="p-5"><h2 className="mb-4 text-lg font-semibold">Closed Tasks</h2><div className="space-y-3">{closedTasks.length ? closedTasks.map(t => <TaskLine key={t.id} task={t} />) : <p className="text-sm text-slate-500">No closed tasks yet.</p>}</div></Card></div></div>;
    if (active === 'meetings') return <div className="space-y-6"><Header title="Meeting Intelligence" subtitle="Paste Read.ai/Gemini link or transcript, generate MOM and create tasks." /><div className="grid gap-5 lg:grid-cols-2"><Card className="space-y-4 p-5"><input className="w-full rounded-2xl border border-slate-200 p-3 text-sm" value={meetingTitle} onChange={e => setMeetingTitle(e.target.value)} placeholder="Meeting title" /><input className="w-full rounded-2xl border border-slate-200 p-3 text-sm" value={meetingLink} onChange={e => setMeetingLink(e.target.value)} placeholder="Paste Read.ai or Gemini transcript link" /><textarea className="min-h-52 w-full rounded-2xl border border-slate-200 p-3 text-sm" value={transcript} onChange={e => setTranscript(e.target.value)} placeholder="Or paste meeting transcript here..." /><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => alert('Paste Read.ai link above. Direct import will need API access.')}>Import Read.ai</Button><Button variant="outline" onClick={() => alert('Paste Gemini notes link above. Direct import will need Google access.')}>Import Gemini</Button><Button onClick={generateMom}>Generate MOM</Button></div></Card><Card className="space-y-4 p-5"><h2 className="text-lg font-semibold">MOM Preview</h2>{momPreview ? <div className="whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm leading-6">{momPreview.mom}</div> : <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">MOM preview will appear here.</div>}<div className="flex flex-wrap gap-2"><Button onClick={createTasksFromMeeting} disabled={!momPreview}>Create Tasks</Button><Button variant="outline" onClick={saveMeeting} disabled={!momPreview}>Save MOM</Button><Button variant="outline" onClick={downloadMom} disabled={!momPreview}>Download MOM</Button></div></Card></div></div>;
    if (active === 'people') return <div className="space-y-6"><Header title="People" subtitle="Pre-fed people for assignment. You can add more from Settings." /><div className="grid gap-4 md:grid-cols-3">{data.people.map(p => <Card key={p.id} className="p-5"><p className="font-semibold">{p.name}</p><p className="text-sm text-slate-500">{p.role}</p><p className="mt-2 text-xs text-slate-500">{p.department}</p></Card>)}</div></div>;
    if (active === 'departments') return <div className="space-y-6"><Header title="Departments" subtitle="Pre-fed department buckets used by task assignment." /><div className="grid gap-4 md:grid-cols-3">{data.departments.map(d => <Card key={d.id} className="p-5"><p className="font-semibold">{d.name}</p><p className="mt-2 text-sm text-slate-500">Default owner: {d.defaultOwner}</p></Card>)}</div></div>;
    if (active === 'assistant') return <div className="space-y-6"><Header title="AI Assistant" subtitle="Demo assistant. Backend AI will be connected in next sprint." /><Card className="p-5"><div className="rounded-2xl bg-slate-50 p-4"><p className="text-sm font-semibold">TARA Assistant</p><p className="mt-1 text-sm text-slate-600">You currently have {openTasks.length} open tasks, {data.inbox.length} inbox items and {data.meetings.length} saved meetings.</p></div><input className="mt-4 w-full rounded-2xl border border-slate-200 p-3 text-sm" placeholder="Ask TARA Action Desk..." /><Button className="mt-3" onClick={() => alert('Full AI chat will connect after OpenAI API setup.')}>Ask</Button></Card></div>;
    return <div className="space-y-6"><Header title="Settings and Master Data" subtitle="People, departments and projects are editable. These are not hardcoded." /><div className="grid gap-5 lg:grid-cols-3"><Card className="space-y-3 p-5"><h2 className="text-lg font-semibold">Add Person</h2><input className="w-full rounded-xl border p-2 text-sm" placeholder="Name" value={newPerson.name} onChange={e => setNewPerson({ ...newPerson, name: e.target.value })} /><input className="w-full rounded-xl border p-2 text-sm" placeholder="Role" value={newPerson.role} onChange={e => setNewPerson({ ...newPerson, role: e.target.value })} /><select className="w-full rounded-xl border p-2 text-sm" value={newPerson.department} onChange={e => setNewPerson({ ...newPerson, department: e.target.value })}>{data.departments.map(d => <option key={d.id}>{d.name}</option>)}</select><Button onClick={addPerson}>Add Person</Button></Card><Card className="space-y-3 p-5"><h2 className="text-lg font-semibold">Add Department</h2><input className="w-full rounded-xl border p-2 text-sm" placeholder="Department name" value={newDept.name} onChange={e => setNewDept({ ...newDept, name: e.target.value })} /><select className="w-full rounded-xl border p-2 text-sm" value={newDept.defaultOwner} onChange={e => setNewDept({ ...newDept, defaultOwner: e.target.value })}>{data.people.map(p => <option key={p.id}>{p.name}</option>)}</select><Button onClick={addDepartment}>Add Department</Button></Card><Card className="space-y-3 p-5"><h2 className="text-lg font-semibold">Add Project / Client</h2><input className="w-full rounded-xl border p-2 text-sm" placeholder="Project name" value={newProject.name} onChange={e => setNewProject({ ...newProject, name: e.target.value })} /><select className="w-full rounded-xl border p-2 text-sm" value={newProject.department} onChange={e => setNewProject({ ...newProject, department: e.target.value })}>{data.departments.map(d => <option key={d.id}>{d.name}</option>)}</select><select className="w-full rounded-xl border p-2 text-sm" value={newProject.owner} onChange={e => setNewProject({ ...newProject, owner: e.target.value })}>{data.people.map(p => <option key={p.id}>{p.name}</option>)}</select><Button onClick={addProject}>Add Project</Button></Card></div><Card className="p-5"><h2 className="text-lg font-semibold">Workspace Controls</h2><p className="mt-2 text-sm text-slate-600">Use this if you want to clear test tasks and start clean. Master data is preserved.</p><Button variant="outline" className="mt-3" onClick={resetWorkspace}>Clear Tasks, Inbox and Meetings</Button></Card></div>;
  }, [active, data, note, preview, meetingTitle, meetingLink, transcript, momPreview, lastUpdated, newPerson, newDept, newProject]);

  return <main className="min-h-screen bg-slate-100 text-slate-900"><div className="flex min-h-screen"><aside className="hidden w-72 border-r border-slate-200 bg-white p-5 lg:block"><div className="mb-8"><p className="text-xl font-semibold">TARA</p><p className="text-xs text-slate-500">Action Desk</p></div><nav className="space-y-2">{menu.map(([key, label]) => <button key={key} onClick={() => setActive(key)} className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-medium ${active === key ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{label}</button>)}</nav></aside><section className="flex-1 p-4 md:p-8"><div className="mb-5 flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between"><div><p className="text-sm font-medium">Dashboard status</p><p className="text-xs text-slate-500">Last updated: {lastUpdated.toLocaleString('en-IN')} • Browser demo data</p></div><div className="flex gap-2"><span className="rounded-full bg-green-50 px-3 py-2 text-xs font-medium text-green-700">Clean functional demo</span><Button variant="outline" onClick={refresh}>Refresh</Button></div></div><div className="mb-4 flex gap-2 overflow-x-auto lg:hidden">{menu.map(([key, label]) => <Button key={key} variant={active === key ? 'dark' : 'outline'} onClick={() => setActive(key)}>{label}</Button>)}</div>{screen}</section></div></main>;
}
