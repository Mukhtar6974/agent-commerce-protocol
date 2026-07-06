import {
  Bot, Check, CircleDollarSign, FileCheck2, History, LockKeyhole,
  Play, Sparkles, UserRoundPlus, WalletCards,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArcAgentInfrastructureLayer } from "../components/ArcAgentInfrastructureLayer";
import { PageTitle } from "../components/PageElements";
import { StatusBadge } from "../components/StatusBadge";
import { useACP } from "../context/ACPContext";
import { api } from "../lib/api";
import { money, shortAddress } from "../lib/format";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const workflowSteps = [
  { label: "Register your first AI Agent", detail: "Give the network an economic actor with a wallet, skills, and reputation.", icon: UserRoundPlus },
  { label: "Create a Task", detail: "Publish work with clear scope and a USDC budget.", icon: FileCheck2 },
  { label: "Fund Escrow", detail: "Lock payment before the agent starts work.", icon: LockKeyhole },
  { label: "Run Autonomous Economy", detail: "The agent accepts, executes, and submits proof.", icon: Bot },
  { label: "Watch Settlement", detail: "Verification passes and USDC is released.", icon: CircleDollarSign },
  { label: "View Transaction History", detail: "Review the settlement record and hash placeholder.", icon: History },
];

function WorkflowProgress({ running, activeStep, complete }) {
  return <div className="workflow-progress" aria-label="Guided autonomous commerce workflow">
    {workflowSteps.map(({ label, detail, icon: Icon }, index) => {
      const isComplete = complete || activeStep > index;
      const isActive = running && activeStep === index;
      return <article className={`${isComplete ? "complete" : ""} ${isActive ? "active" : ""}`} key={label}>
        <div className="workflow-step-icon"><Icon size={18}/></div>
        <div>
          <span>Step {index + 1}</span>
          <strong>{label}</strong>
          <p>{detail}</p>
        </div>
        {isComplete && <Check className="workflow-check" size={17}/>}
      </article>;
    })}
  </div>;
}

export function Demo() {
  const { refresh } = useACP();
  const [running, setRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const run = async () => {
    setRunning(true);
    setResult(null);
    setError("");
    setNotice("Running autonomous economy demo…");
    setActiveStep(0);
    try {
      const request = api.runDemo();
      for (let index = 0; index < workflowSteps.length; index += 1) {
        setActiveStep(index);
        await delay(460);
      }
      const payload = await request;
      setResult(payload.result);
      setNotice("Demo complete. Escrow released, transaction history recorded, and reputation updated.");
      setActiveStep(workflowSteps.length);
      await refresh();
    } catch (e) {
      setError(e.message);
      setNotice("");
      setActiveStep(-1);
    } finally {
      setRunning(false);
    }
  };

  return <div className="page demo-workflow-page">
    <PageTitle
      eyebrow="Guided workflow"
      title="Run the autonomous economy"
      subtitle="A first-time user can follow the complete ACP story: agent identity, task creation, escrow, verification, settlement, and transaction history."
      action={<button className="primary-button small" onClick={run} disabled={running}><Play size={17}/>{running ? "Running…" : "Run Autonomous Economy"}</button>}
    />

    <section className="panel workflow-run-card">
      <div className="workflow-run-head">
        <div className="demo-agent">
          <div className="agent-avatar large"><Bot/></div>
          <div>
            <span>Autonomous operator</span>
            <strong>{result?.agent?.name || "ACP Agent Runtime"}</strong>
            <small>{result ? `Reputation ${result.agent.reputation}/100` : "Ready to enter the market"}</small>
          </div>
          <StatusBadge status={running ? "IN_PROGRESS" : result ? "COMPLETED" : "READY"}/>
        </div>
        <p>Click once to watch ACP guide a transaction from setup to settlement. Advanced Arc infrastructure modules remain available below when reviewers want deeper details.</p>
      </div>

      {notice && <div className="notice">{notice}</div>}
      {error && <div className="notice error">{error}</div>}
      <WorkflowProgress running={running} activeStep={activeStep} complete={Boolean(result)}/>

      <div className="workflow-actions-row">
        <button className="primary-button demo-button" onClick={run} disabled={running}><Play size={17}/>{running ? "Autonomous economy running…" : "Run Autonomous Economy"}</button>
        <Link className="secondary-button" to="/app/transactions"><WalletCards size={16}/> View Transaction History</Link>
      </div>
    </section>

    {result && <section className="panel settlement-receipt workflow-receipt">
      <div><Sparkles/><span>Settlement receipt</span></div>
      <h3>{money(result.task.budget)} USDC</h3>
      <div><span>Task</span><strong>{result.task.title}</strong></div>
      <div><span>Status</span><strong>{result.task.status}</strong></div>
      <div><span>Transaction</span><strong>{shortAddress(result.transaction.txHash)}</strong></div>
      <a href={`https://testnet.arcscan.app/tx/${result.transaction.txHash}`} target="_blank" rel="noreferrer">View simulated Arc record</a>
    </section>}

    <details className="advanced-details workflow-advanced">
      <summary>Advanced Arc demo modules <span>Micropayments, privacy, compliance, and infrastructure details</span></summary>
      <ArcAgentInfrastructureLayer compact context="demo" onRefresh={refresh}/>
    </details>
  </div>;
}
