import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const directory = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.resolve(directory, "../../data/db.json");
const databasePath = process.env.ACP_DATABASE_PATH || path.resolve(directory, "../../data/acp.sqlite");

const clone = (value) => structuredClone(value);
const parse = (value) => JSON.parse(value);
const stringify = (value) => JSON.stringify(value);

const byCreatedDesc = (a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""));

const ensureStateShape = (state) => {
  state.agents ||= [];
  state.tasks ||= [];
  state.activity ||= [];
  state.transactions ||= deriveTransactions(state);
  state.settlements ||= deriveSettlements(state);
  state.privacy ||= { enabled: false, label: "Standard visibility", updatedAt: null };
  state.phase5 ||= null;
  return state;
};

function deriveTransactions(state) {
  return state.tasks
    .filter((task) => task.escrow?.txHash)
    .map((task) => ({
      id: `tx_${task.id}_${task.escrow.status.toLowerCase()}`,
      txHash: task.escrow.txHash,
      type: task.escrow.status === "RELEASED" ? "PAYMENT_RELEASED" : "ESCROW_LOCKED",
      status: task.escrow.status === "RELEASED" ? "CONFIRMED" : "LOCKED",
      timestamp: task.escrow.releasedAt || task.escrow.lockedAt || task.updatedAt,
      sender: task.clientAgentId,
      receiver: task.escrow.status === "RELEASED" ? task.providerAgentId : task.escrow.id,
      amount: task.budget,
      gasPaidUsdc: 0.0021,
      finalityMs: 720,
      complianceStatus: "PASSED",
      privacyStatus: "STANDARD_VISIBILITY",
      verificationStatus: task.status === "COMPLETED" ? "VERIFIED" : "PENDING",
      proofStatus: task.proof ? "SUBMITTED" : "PENDING",
      taskDescription: task.description,
      taskId: task.id,
      explorerLink: `https://testnet.arcscan.app/tx/${task.escrow.txHash}`,
    }))
    .filter((transaction) => transaction.timestamp)
    .sort(byCreatedDesc);
}

function deriveSettlements(state) {
  return state.tasks
    .filter((task) => task.status === "COMPLETED" && task.escrow?.status === "RELEASED")
    .map((task) => ({
      id: `set_${task.id}`,
      taskId: task.id,
      providerAgentId: task.providerAgentId,
      clientAgentId: task.clientAgentId,
      amount: task.budget,
      txHash: task.escrow.txHash,
      status: "COMPLETED",
      timestamp: task.escrow.releasedAt || task.updatedAt,
    }))
    .sort(byCreatedDesc);
}

class SqliteStore {
  constructor(filePath) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    this.db = new DatabaseSync(filePath);
    this.db.exec("PRAGMA journal_mode = WAL;");
    this.db.exec("PRAGMA foreign_keys = ON;");
    this.prepareSchema();
    this.statements = this.prepareStatements();
    this.state = this.hydrate();
  }

  prepareSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS agents (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        escrow_status TEXT NOT NULL,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS activity (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        created_at TEXT NOT NULL,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        tx_hash TEXT,
        type TEXT NOT NULL,
        status TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        sender TEXT,
        receiver TEXT,
        amount REAL NOT NULL DEFAULT 0,
        explorer_link TEXT,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS settlements (
        id TEXT PRIMARY KEY,
        task_id TEXT,
        provider_agent_id TEXT,
        client_agent_id TEXT,
        amount REAL NOT NULL DEFAULT 0,
        tx_hash TEXT,
        status TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS reputation (
        agent_id TEXT PRIMARY KEY,
        score REAL NOT NULL,
        completed_tasks INTEGER NOT NULL DEFAULT 0,
        success_rate REAL NOT NULL DEFAULT 0,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS treasury (
        agent_id TEXT PRIMARY KEY,
        wallet_balance REAL NOT NULL DEFAULT 0,
        earned REAL NOT NULL DEFAULT 0,
        locked_escrow REAL NOT NULL DEFAULT 0,
        available_funds REAL NOT NULL DEFAULT 0,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS escrow (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL,
        status TEXT NOT NULL,
        amount REAL NOT NULL DEFAULT 0,
        tx_hash TEXT,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        data TEXT NOT NULL
      );
    `);
  }

  prepareStatements() {
    return {
      hasAgents: this.db.prepare("SELECT COUNT(*) AS count FROM agents"),
      clearAgents: this.db.prepare("DELETE FROM agents"),
      clearTasks: this.db.prepare("DELETE FROM tasks"),
      clearActivity: this.db.prepare("DELETE FROM activity"),
      clearTransactions: this.db.prepare("DELETE FROM transactions"),
      clearSettlements: this.db.prepare("DELETE FROM settlements"),
      clearReputation: this.db.prepare("DELETE FROM reputation"),
      clearTreasury: this.db.prepare("DELETE FROM treasury"),
      clearEscrow: this.db.prepare("DELETE FROM escrow"),
      clearSettings: this.db.prepare("DELETE FROM settings"),
      insertAgent: this.db.prepare("INSERT INTO agents (id, data) VALUES (?, ?)"),
      insertTask: this.db.prepare("INSERT INTO tasks (id, status, escrow_status, data) VALUES (?, ?, ?, ?)"),
      insertActivity: this.db.prepare("INSERT INTO activity (id, type, created_at, data) VALUES (?, ?, ?, ?)"),
      insertTransaction: this.db.prepare("INSERT INTO transactions (id, tx_hash, type, status, timestamp, sender, receiver, amount, explorer_link, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"),
      insertSettlement: this.db.prepare("INSERT INTO settlements (id, task_id, provider_agent_id, client_agent_id, amount, tx_hash, status, timestamp, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"),
      insertReputation: this.db.prepare("INSERT INTO reputation (agent_id, score, completed_tasks, success_rate, data) VALUES (?, ?, ?, ?, ?)"),
      insertTreasury: this.db.prepare("INSERT INTO treasury (agent_id, wallet_balance, earned, locked_escrow, available_funds, data) VALUES (?, ?, ?, ?, ?, ?)"),
      insertEscrow: this.db.prepare("INSERT INTO escrow (id, task_id, status, amount, tx_hash, data) VALUES (?, ?, ?, ?, ?, ?)"),
      insertSetting: this.db.prepare("INSERT INTO settings (key, data) VALUES (?, ?)"),
      selectSetting: this.db.prepare("SELECT data FROM settings WHERE key = ?"),
      selectAgents: this.db.prepare("SELECT data FROM agents ORDER BY id"),
      selectTasks: this.db.prepare("SELECT data FROM tasks ORDER BY json_extract(data, '$.createdAt') DESC"),
      selectActivity: this.db.prepare("SELECT data FROM activity ORDER BY created_at DESC"),
      selectTransactions: this.db.prepare("SELECT data FROM transactions ORDER BY timestamp DESC"),
      selectSettlements: this.db.prepare("SELECT data FROM settlements ORDER BY timestamp DESC"),
    };
  }

  hydrate() {
    if (this.statements.hasAgents.get().count === 0) {
      const seed = ensureStateShape(JSON.parse(fs.readFileSync(seedPath, "utf8")));
      this.persist(seed);
      return seed;
    }

    return ensureStateShape({
      agents: this.statements.selectAgents.all().map((row) => parse(row.data)),
      tasks: this.statements.selectTasks.all().map((row) => parse(row.data)),
      activity: this.statements.selectActivity.all().map((row) => parse(row.data)),
      transactions: this.statements.selectTransactions.all().map((row) => parse(row.data)),
      settlements: this.statements.selectSettlements.all().map((row) => parse(row.data)),
      privacy: this.statements.selectSetting.get("privacy") ? parse(this.statements.selectSetting.get("privacy").data) : undefined,
      phase5: this.statements.selectSetting.get("phase5") ? parse(this.statements.selectSetting.get("phase5").data) : undefined,
    });
  }

  read() {
    return clone(this.state);
  }

  status() {
    return {
      connected: true,
      engine: "SQLite",
      path: databasePath,
      persistedCollections: ["agents", "tasks", "activity", "transactions", "settlements", "reputation", "treasury", "escrow", "settings"],
    };
  }

  async mutate(mutator) {
    const result = await mutator(this.state);
    ensureStateShape(this.state);
    this.persist(this.state);
    return clone(result);
  }

  persist(state) {
    ensureStateShape(state);
    this.db.exec("BEGIN IMMEDIATE TRANSACTION;");
    try {
      this.statements.clearAgents.run();
      this.statements.clearTasks.run();
      this.statements.clearActivity.run();
      this.statements.clearTransactions.run();
      this.statements.clearSettlements.run();
      this.statements.clearReputation.run();
      this.statements.clearTreasury.run();
      this.statements.clearEscrow.run();
      this.statements.clearSettings.run();

      for (const agent of state.agents) {
        this.statements.insertAgent.run(agent.id, stringify(agent));
        this.statements.insertReputation.run(agent.id, agent.reputation || 0, agent.completedTasks || 0, agent.successRate || 0, stringify({ reputation: agent.reputation, completedTasks: agent.completedTasks, successRate: agent.successRate }));
        const lockedEscrow = state.tasks.filter((task) => task.providerAgentId === agent.id && task.escrow?.status === "LOCKED").reduce((sum, task) => sum + task.budget, 0);
        this.statements.insertTreasury.run(agent.id, agent.treasury || 0, agent.earned || 0, lockedEscrow, Math.max(0, (agent.treasury || 0) - lockedEscrow), stringify({ wallet: agent.wallet, treasury: agent.treasury, earned: agent.earned, lockedEscrow }));
      }

      for (const task of state.tasks) {
        this.statements.insertTask.run(task.id, task.status, task.escrow?.status || "UNKNOWN", stringify(task));
        if (task.escrow) this.statements.insertEscrow.run(task.escrow.id, task.id, task.escrow.status, task.escrow.amount || task.budget, task.escrow.txHash || null, stringify(task.escrow));
      }

      for (const event of state.activity) {
        this.statements.insertActivity.run(event.id, event.type, event.createdAt, stringify(event));
      }

      for (const transaction of state.transactions) {
        this.statements.insertTransaction.run(transaction.id, transaction.txHash || null, transaction.type, transaction.status, transaction.timestamp, transaction.sender || null, transaction.receiver || null, transaction.amount || 0, transaction.explorerLink || null, stringify(transaction));
      }

      for (const settlement of state.settlements) {
        this.statements.insertSettlement.run(settlement.id, settlement.taskId || null, settlement.providerAgentId || null, settlement.clientAgentId || null, settlement.amount || 0, settlement.txHash || null, settlement.status, settlement.timestamp, stringify(settlement));
      }

      this.statements.insertSetting.run("privacy", stringify(state.privacy));
      if (state.phase5) this.statements.insertSetting.run("phase5", stringify(state.phase5));

      this.db.exec("COMMIT;");
    } catch (error) {
      this.db.exec("ROLLBACK;");
      throw error;
    }
  }
}

export const store = new SqliteStore(databasePath);
