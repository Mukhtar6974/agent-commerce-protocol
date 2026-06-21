// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transferFrom(address from, address to, uint256 value) external returns (bool);
    function transfer(address to, uint256 value) external returns (bool);
}

/// @title Agent Commerce Protocol Escrow
/// @notice Hackathon reference contract for Arc Testnet. Not audited; do not use with production funds.
contract AgentCommerceEscrow {
    enum TaskStatus { Open, Funded, InProgress, Submitted, Completed, Disputed, Refunded }

    struct Agent {
        bool registered;
        string metadataURI;
        uint32 reputation;
        uint32 completedTasks;
    }

    struct Task {
        address client;
        address provider;
        address verifier;
        uint256 amount;
        bytes32 specificationHash;
        bytes32 proofHash;
        TaskStatus status;
    }

    IERC20 public immutable usdc;
    uint256 public nextTaskId = 1;
    bool private entered;
    mapping(address => Agent) public agents;
    mapping(uint256 => Task) public tasks;

    event AgentRegistered(address indexed agent, string metadataURI);
    event TaskCreated(uint256 indexed taskId, address indexed client, uint256 amount);
    event EscrowFunded(uint256 indexed taskId, uint256 amount);
    event TaskAccepted(uint256 indexed taskId, address indexed provider);
    event ProofSubmitted(uint256 indexed taskId, bytes32 proofHash);
    event PaymentReleased(uint256 indexed taskId, address indexed provider, uint256 amount);
    event TaskDisputed(uint256 indexed taskId, address indexed openedBy);
    event ReputationUpdated(address indexed agent, uint32 reputation);

    modifier nonReentrant() {
        require(!entered, "REENTRANCY");
        entered = true;
        _;
        entered = false;
    }

    modifier onlyRegistered() {
        require(agents[msg.sender].registered, "AGENT_NOT_REGISTERED");
        _;
    }

    constructor(address usdcAddress) {
        require(usdcAddress != address(0), "INVALID_USDC");
        usdc = IERC20(usdcAddress);
    }

    function registerAgent(string calldata metadataURI) external {
        require(!agents[msg.sender].registered, "ALREADY_REGISTERED");
        agents[msg.sender] = Agent(true, metadataURI, 8000, 0);
        emit AgentRegistered(msg.sender, metadataURI);
    }

    function createTask(bytes32 specificationHash, address verifier, uint256 amount) external onlyRegistered returns (uint256 taskId) {
        require(verifier != address(0) && amount > 0, "INVALID_TASK");
        taskId = nextTaskId++;
        tasks[taskId] = Task(msg.sender, address(0), verifier, amount, specificationHash, bytes32(0), TaskStatus.Open);
        emit TaskCreated(taskId, msg.sender, amount);
    }

    function fundTask(uint256 taskId) external nonReentrant {
        Task storage task = tasks[taskId];
        require(msg.sender == task.client && task.status == TaskStatus.Open, "INVALID_STATE");
        require(usdc.transferFrom(msg.sender, address(this), task.amount), "USDC_TRANSFER_FAILED");
        task.status = TaskStatus.Funded;
        emit EscrowFunded(taskId, task.amount);
    }

    function acceptTask(uint256 taskId) external onlyRegistered {
        Task storage task = tasks[taskId];
        require(task.status == TaskStatus.Funded && msg.sender != task.client, "INVALID_STATE");
        task.provider = msg.sender;
        task.status = TaskStatus.InProgress;
        emit TaskAccepted(taskId, msg.sender);
    }

    function submitProof(uint256 taskId, bytes32 proofHash) external {
        Task storage task = tasks[taskId];
        require(msg.sender == task.provider && task.status == TaskStatus.InProgress, "INVALID_STATE");
        task.proofHash = proofHash;
        task.status = TaskStatus.Submitted;
        emit ProofSubmitted(taskId, proofHash);
    }

    function verifyAndRelease(uint256 taskId, uint32 reputationDelta) external nonReentrant {
        Task storage task = tasks[taskId];
        require(msg.sender == task.verifier && task.status == TaskStatus.Submitted, "INVALID_STATE");
        task.status = TaskStatus.Completed;
        Agent storage provider = agents[task.provider];
        provider.completedTasks += 1;
        provider.reputation = uint32(_min(10000, uint256(provider.reputation) + reputationDelta));
        require(usdc.transfer(task.provider, task.amount), "USDC_TRANSFER_FAILED");
        emit PaymentReleased(taskId, task.provider, task.amount);
        emit ReputationUpdated(task.provider, provider.reputation);
    }

    function disputeTask(uint256 taskId) external {
        Task storage task = tasks[taskId];
        require(msg.sender == task.client || msg.sender == task.provider, "NOT_PARTICIPANT");
        require(task.status == TaskStatus.InProgress || task.status == TaskStatus.Submitted, "INVALID_STATE");
        task.status = TaskStatus.Disputed;
        emit TaskDisputed(taskId, msg.sender);
    }

    function _min(uint256 a, uint256 b) private pure returns (uint256) {
        return a < b ? a : b;
    }
}

