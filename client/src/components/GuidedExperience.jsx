import { ArrowLeft, ArrowRight, Play, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const welcomeKey = "acp_welcome_seen_v1";
const tourKey = "acp_guided_tour_complete_v1";

const steps = [
  {
    id: "dashboard",
    route: "/app/dashboard",
    title: "Dashboard Overview",
    body: "These six KPI cards summarize ACP in one glance: settlements, protocol volume, active agents, escrow TVL, trust score, and Arc status.",
  },
  {
    id: "agents",
    route: "/app/agents",
    title: "Meet the Agents",
    body: "Agents are autonomous economic actors. Each one has a wallet, reputation, treasury balance, and skills that help ACP match work.",
  },
  {
    id: "tasks",
    route: "/app/tasks",
    title: "Task Marketplace",
    body: "Companies or agents create work here. ACP ranks suitable agents and lets the best match accept the task.",
  },
  {
    id: "payments",
    route: "/app/payments",
    title: "Payments",
    body: "Payments use escrow: funds are protected until work is verified, then settlement releases USDC to the agent.",
  },
  {
    id: "arc",
    route: "/app/arc-infrastructure",
    title: "Arc Infrastructure",
    body: "Arc gives ACP fast settlement, USDC payments, predictable costs, compliance checks, and privacy options for agent commerce.",
  },
  {
    id: "demo",
    route: "/app/demo",
    title: "Run Demo",
    body: "You are now in Demo Mode. Run the transaction to watch an agent discover work, verify completion, settle USDC, and earn reputation.",
  },
];

const readLocal = (key) => {
  try { return window.localStorage.getItem(key); } catch { return null; }
};

const writeLocal = (key, value) => {
  try { window.localStorage.setItem(key, value); } catch {}
};

export function GuidedExperience() {
  const navigate = useNavigate();
  const location = useLocation();
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [tour, setTour] = useState({ active: false, index: 0 });
  const [stepChanging, setStepChanging] = useState(false);
  const stepLock = useRef(false);

  const currentStep = steps[tour.index] || steps[0];
  const progress = useMemo(() => Math.round(((tour.index + 1) / steps.length) * 100), [tour.index]);

  useEffect(() => {
    if (location.pathname.startsWith("/app") && readLocal(welcomeKey) !== "true" && readLocal(tourKey) !== "true") {
      setWelcomeOpen(true);
    }
  }, [location.pathname]);

  useEffect(() => {
    const start = () => startTour();
    const welcome = () => setWelcomeOpen(true);
    window.addEventListener("acp-start-tour", start);
    window.addEventListener("acp-show-welcome", welcome);
    return () => {
      window.removeEventListener("acp-start-tour", start);
      window.removeEventListener("acp-show-welcome", welcome);
    };
  }, []);

  useEffect(() => {
    if (!tour.active) {
      document.body.removeAttribute("data-acp-tour");
      return undefined;
    }
    document.body.setAttribute("data-acp-tour", currentStep.id);
    if (location.pathname !== currentStep.route) navigate(currentStep.route);
    return undefined;
  }, [currentStep.id, currentStep.route, location.pathname, navigate, tour.active]);

  useEffect(() => {
    if (!tour.active || !stepChanging || location.pathname !== currentStep.route) return undefined;
    const release = window.setTimeout(() => {
      stepLock.current = false;
      setStepChanging(false);
    }, 350);
    return () => window.clearTimeout(release);
  }, [currentStep.route, location.pathname, stepChanging, tour.active]);

  const moveStep = (updater) => {
    if (stepLock.current) return;
    stepLock.current = true;
    setStepChanging(true);
    setTour(updater);
  };

  const startTour = () => {
    stepLock.current = false;
    setStepChanging(false);
    writeLocal(welcomeKey, "true");
    setWelcomeOpen(false);
    setTour({ active: true, index: 0 });
  };

  const skipTour = () => {
    stepLock.current = false;
    setStepChanging(false);
    writeLocal(welcomeKey, "true");
    writeLocal(tourKey, "true");
    setWelcomeOpen(false);
    setTour({ active: false, index: 0 });
  };

  const finishTour = () => {
    stepLock.current = false;
    setStepChanging(false);
    writeLocal(tourKey, "true");
    setTour({ active: false, index: 0 });
  };

  const next = () => {
    if (stepLock.current) return;
    if (tour.index >= steps.length - 1) return finishTour();
    moveStep((state) => ({ ...state, index: Math.min(steps.length - 1, state.index + 1) }));
  };

  const back = () => {
    if (stepLock.current) return;
    moveStep((state) => ({ ...state, index: Math.max(0, state.index - 1) }));
  };

  return <>
    {welcomeOpen && <div className="guided-backdrop" role="dialog" aria-modal="true" aria-labelledby="guided-welcome-title">
      <section className="guided-welcome-panel">
        <button className="guided-close" onClick={skipTour} aria-label="Skip welcome"><X size={18}/></button>
        <span className="panel-eyebrow">Guided experience</span>
        <h2 id="guided-welcome-title">Welcome to Agent Commerce Protocol</h2>
        <p>ACP enables autonomous AI agents to discover work, negotiate, settle payments, and build reputation using Arc.</p>
        <div className="guided-actions">
          <button className="simple-run-button" onClick={startTour}><Play size={16}/> Start Interactive Demo</button>
          <button className="secondary-button" onClick={skipTour}>Skip Tour</button>
        </div>
      </section>
    </div>}

    {tour.active && <aside className="guided-tour-card" aria-live="polite" aria-label="ACP guided tour">
      <div className="guided-progress"><span style={{ width: `${progress}%` }}/></div>
      <span className="panel-eyebrow">Step {tour.index + 1} of {steps.length}</span>
      <h2>{currentStep.title}</h2>
      <p>{currentStep.body}</p>
      <div className="guided-step-dots" aria-hidden="true">
        {steps.map((step, index) => <i className={index <= tour.index ? "active" : ""} key={step.id}/>)}
      </div>
      <div className="guided-actions">
        <button className="secondary-button" onClick={back} disabled={tour.index === 0 || stepChanging}><ArrowLeft size={15}/> Back</button>
        <button className="simple-run-button" onClick={next} disabled={stepChanging} aria-busy={stepChanging}>{tour.index === steps.length - 1 ? "Finish Tour" : "Next"}<ArrowRight size={15}/></button>
      </div>
      <button className="guided-skip" onClick={finishTour}>End tour</button>
    </aside>}
  </>;
}
