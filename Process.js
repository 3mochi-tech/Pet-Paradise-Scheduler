class Process {
  constructor(pid, name, parent, priority, arrival, bursts, threadNames = ["Main thread"]) {
    this.pid = pid; this.name = name; this.parent = parent; this.children = [];
    this.priority = priority; this.arrival = arrival; this.bursts = [...bursts];
    this.burstIndex = 0; this.left = this.bursts[0] || 0;
    this.cpuBurstTotal = this.bursts.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0);
    this.remaining = this.cpuBurstTotal; this.state = "New";
    this.pc = 0; this.registers = { AX: 0, BX: 0, CX: 0, DX: 0 };
    this.threads = threadNames.map((name, i) => new Thread(`${pid}-T${i + 1}`, name, pid));
    this.waitTime = 0; this.startTime = null; this.finishTime = null;
    this.responseTime = null; this.ioLeft = 0; this.waitingForThread = null;
    this.ioRequested = false; this.yieldRequested = false;
  }
  get currentIsCPU() { return this.burstIndex % 2 === 0; }
  get done() { return this.burstIndex >= this.bursts.length; }
}
