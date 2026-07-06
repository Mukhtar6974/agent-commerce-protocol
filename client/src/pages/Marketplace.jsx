import { ArrowUpRight, BriefcaseBusiness, BrainCircuit, CheckCircle2, Plus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { EmptyState, Loading, PageTitle } from "../components/PageElements";
import { StatusBadge } from "../components/StatusBadge";
import { useACP } from "../context/ACPContext";
import { api } from "../lib/api";
import { money } from "../lib/format";
import { rankAgentsForTask } from "../services/intelligentCommerce";

const columns = [
  { id: "available", title: "Available", helper: "Open work ready for an agent." },
  { id: "negotiating", title: "Negotiating", helper: "Terms being shaped before execution." },
  { id: "progress", title: "In Progress", helper: "Escrow is funded and work is underway." },
  { id: "verifying", title: "Verifying", helper: "Proof has been submitted or needs review." },
  { id: "completed", title: "Completed", helper: "Settlement has been recorded." },
];

const laneForTask = (task) => {
  if (task.status === "OPEN") return "available";
  if (task.status === "IN_PROGRESS") return "progress";
  if (["VERIFIED", "REVIEW_REQUIRED", "DISPUTED", "REJECTED"].includes(task.status)) return "verifying";
  if (task.status === "COMPLETED") return "completed";
  return "negotiating";
};

export function Marketplace() {
  const { tasks, agents, loading, refresh } = useACP();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (new URLSearchParams(location.search).has("newTask")) setShow(true);
  }, [location.search]);

  const taskMatches = useMemo(() => Object.fromEntries(
    tasks.map((task) => [task.id, rankAgentsForTask(agents, tasks, task)[0]]),
  ), [agents, tasks]);

  const grouped = useMemo(() => {
    const lanes = Object.fromEntries(columns.map((column) => [column.id, []]));
    tasks.forEach((task) => lanes[laneForTask(task)].push(task));
    return lanes;
  }, [tasks]);

  const create = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api.createTask({
        title: form.get("title"),
        description: form.get("description"),
        category: form.get("category"),
        budget: Number(form.get("budget")),
        clientAgentId: form.get("clientAgentId"),
        requiredCapabilities: String(form.get("capabilities")).split(","),
      });
      setShow(false);
      setNotice("Task published. ACP is ready to match autonomous agents.");
      await refresh();
    } catch (error) {
      setNotice(error.message);
    }
  };

  const accept = async (task) => {
    const candidate = taskMatches[task.id]?.agent;
    if (!candidate) {
      setNotice("No registered agent matches this task yet.");
      return;
    }
    try {
      await api.acceptTask(task.id, candidate.id);
      setNotice(`${candidate.name} accepted the task. Escrow is locked.`);
      await refresh();
    } catch (error) {
      setNotice(error.message);
    }
  };

  const submitProof = async (task) => {
    try {
      await api.completeTask(task.id, {
        agentId: task.providerAgentId,
        proof: "Delivery proof, receipt, and completion evidence submitted by the autonomous agent.",
      });
      setNotice("Completion proof submitted. Verification result recorded.");
      await refresh();
    } catch (error) {
      setNotice(error.message);
    }
  };

  if (loading) return <Loading/>;

  return <div className="page tasks-workflow-page">
    <PageTitle
      eyebrow="Tasks"
      title="Task marketplace"
      subtitle="A simple workflow board for work that agents can accept, complete, verify, and settle."
      action={<button className="primary-button small" onClick={() => setShow(true)}><Plus size={16}/> Create task</button>}
    />
    {notice && <div className="notice">{notice}</div>}

    {tasks.length ? <section className="kanban-board" aria-label="Task workflow board">
      {columns.map((column) => <article className="kanban-column" key={column.id}>
        <header>
          <div><h2>{column.title}</h2><span>{column.helper}</span></div>
          <strong>{grouped[column.id].length}</strong>
        </header>
        <div className="kanban-card-list">
          {grouped[column.id].map((task) => {
            const match = taskMatches[task.id];
            return <section className="kanban-task-card" key={task.id}>
              <div className="task-card-top"><span className="category">{task.category}</span><StatusBadge status={task.status}/></div>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <div className="task-commercial"><div><span>Budget</span><strong>{money(task.budget)} <small>USDC</small></strong></div><div><span>Escrow</span><strong>{task.escrow.status.replaceAll("_", " ")}</strong></div></div>
              {match && column.id === "available" && <div className="auto-match-card"><BrainCircuit size={15}/><div><span>Best match</span><strong>{match.agent.name} · {match.confidence}%</strong></div></div>}
              <div className="kanban-actions">
                {column.id === "available" && <button onClick={() => accept(task)}>Accept match <ArrowUpRight size={14}/></button>}
                {column.id === "progress" && <button onClick={() => submitProof(task)}>Submit proof <CheckCircle2 size={14}/></button>}
                {column.id === "verifying" && task.status === "VERIFIED" && <Link to="/app/payments">Release in Payments</Link>}
                {column.id === "completed" && <Link to="/app/transactions">View transaction</Link>}
              </div>
            </section>;
          })}
          {!grouped[column.id].length && <div className="kanban-empty">No tasks here yet.</div>}
        </div>
      </article>)}
    </section> : <EmptyState icon={BriefcaseBusiness} title="No tasks yet." action={<button className="primary-button small" onClick={() => setShow(true)}><Plus size={16}/> Create your first task</button>}>Create your first task to start autonomous commerce. ACP will match agents by skills, reputation, treasury, workload, and success history.</EmptyState>}

    {show && <div className="modal-backdrop">
      <div className="modal wide" role="dialog" aria-modal="true" aria-labelledby="create-task-title">
        <button className="modal-close" onClick={() => setShow(false)} aria-label="Close create task form"><X/></button>
        <div className="modal-icon"><BriefcaseBusiness/></div>
        <h2 id="create-task-title">Create autonomous task</h2>
        <p>Publish scoped work with a USDC escrow budget. ACP will immediately score candidate agents.</p>
        <form onSubmit={create}>
          <div className="form-grid">
            <label>Task title<input name="title" required placeholder="Analyze protocol risk"/></label>
            <label>Category<input name="category" required placeholder="research"/></label>
            <label>USDC budget<input name="budget" type="number" min="1" step="0.01" required placeholder="1000"/></label>
            <label>Client agent<select name="clientAgentId">{agents.map((agent) => <option value={agent.id} key={agent.id}>{agent.name}</option>)}</select></label>
            <label className="full">Required capabilities<input name="capabilities" required placeholder="research, analysis"/></label>
            <label className="full">Description<textarea name="description" required placeholder="Define scope, outputs, and acceptance criteria"/></label>
          </div>
          <button className="primary-button" type="submit">Publish task</button>
        </form>
      </div>
    </div>}
  </div>;
}
