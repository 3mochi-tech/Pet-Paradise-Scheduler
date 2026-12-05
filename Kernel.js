class Kernel {
  constructor(algorithm = "RR") { this.algorithm = algorithm; this.reset(); }
  makeScheduler() {
    if (this.algorithm === "FCFS") return new FCFSScheduler();
    return new RoundRobinScheduler(3);
  }
  reset() {
  this.time = 0; this.running = null; this.lastRun = null; this.contextSwitches = 0;
  this.gantt = []; this.logs = []; this.finished = false; this.mode = "Kernel";

  this.nextPid = 4;
  this.nextThread = 1;

  this.processes = this.algorithm === "FCFS"
    ? [
        new Process("P1", "Ara (Dog)", null, 1, 0, [6], ["Weigh pet"]),
        new Process("P2", "Tai Lung (Cat)", null, 2, 1, [3], ["Examine ears"]),
        new Process("P3", "Grey (Rabbit)", "P1", 1, 2, [3], ["Grooming care"])
      ]
    : [
        new Process("P1", "Ara (Dog)", null, 1, 0, [4, 2, 2], ["Weigh pet", "Give vaccine"]),
        new Process("P2", "Tai Lung (Cat)", null, 2, 1, [3], ["Examine ears"]),
        new Process("P3", "Grey (Rabbit)", "P1", 1, 2, [2, 1, 1], ["Trim nails", "Check teeth"])
      ];

  this.processes[0].children.push("P3");
    this.scheduler = this.makeScheduler(); this.history = [];
    this.log(`Simulation initialized using ${this.algorithm === "RR" ? "Round Robin (quantum 3)" : this.algorithm}.`);
    this.snapshot();
  }
  log(message) { this.logs.push(`[t=${this.time}] ${message}`); }
  syscall(message, operation) {
    this.mode = "Kernel"; this.log(`User Mode → Kernel Mode: ${message}`);
    const result = operation();
    this.mode = this.running ? "User" : "Kernel"; this.log("Kernel Mode → User Mode: system call completed.");
    this.snapshot(); return result;
  }
  createProcess(name = "New patient", priority = 2, cpuBurst = 4, parentPid = null) {
    return this.syscall(`create_process(${name})`, () => {
      const pid = `P${this.nextPid++}`;
      const p = new Process(pid, name, parentPid, Number(priority), this.time, [Math.max(1, Number(cpuBurst))], ["Main thread"]);
      this.processes.push(p);
      if (parentPid) { const parent = this.processes.find(x => x.pid === parentPid); if (parent) parent.children.push(pid); else p.parent = null; }
      p.state = "Ready"; this.scheduler.add(p); this.log(`Process ${pid} created${p.parent ? ` as child of ${p.parent}` : ""} and added to Ready queue.`);
      this.finished = false; return p;
    });
  }
  terminateProcess(pid) {
    return this.syscall(`terminate_process(${pid})`, () => {
      const p = this.processes.find(x => x.pid === pid && x.state !== "Terminated");
      if (!p) { this.log(`Termination failed: ${pid} is not active.`); return false; }
      this.scheduler.remove(p); if (this.running === p) this.running = null;
      p.state = "Terminated"; p.finishTime = this.time; p.threads.forEach(t => t.state = "Terminated");
      this.wakeJoiners(p); this.log(`${pid} was explicitly terminated.`); return true;
    });
  }
  createThread(pid, name = "Worker thread") {
    return this.syscall(`thread_create(${pid})`, () => {
      const p = this.processes.find(x => x.pid === pid && x.state !== "Terminated");
      if (!p) return null;
      const t = new Thread(`${pid}-T${p.threads.length + 1}`, name, pid); p.threads.push(t);
      this.log(`Thread ${t.tid} created in ${pid}.`); return t;
    });
  }
  joinThread(pid, tid) {
    return this.syscall(`thread_join(${tid})`, () => {
      const p = this.processes.find(x => x.pid === pid && x.state !== "Terminated");
      const target = this.processes.flatMap(x => x.threads).find(t => t.tid === tid);
      if (!p || !target) return false;
      if (target.state === "Terminated") { this.log(`${tid} already finished; join returned immediately.`); return true; }
      p.waitingForThread = tid; p.state = "Waiting"; this.scheduler.remove(p);
      if (this.running === p) this.running = null;
      target.joinWaiters.push(p.pid); this.log(`${pid} is blocked in join(), waiting for ${tid}.`); return true;
    });
  }
  finishThread(tid) {
    return this.syscall(`thread_exit(${tid})`, () => {
      const t = this.processes.flatMap(p => p.threads).find(x => x.tid === tid);
      if (!t) return false; t.state = "Terminated"; this.log(`${tid} finished.`);
      this.wakeThreadJoiners(t); return true;
    });
  }
  wakeThreadJoiners(thread) {
    for (const pid of thread.joinWaiters || []) {
      const p = this.processes.find(x => x.pid === pid);
      if (p && p.state === "Waiting" && p.waitingForThread === thread.tid) {
        p.waitingForThread = null; p.state = "Ready"; this.scheduler.add(p); this.log(`${pid} resumed after ${thread.tid} finished.`);
      }
    }
    thread.joinWaiters = [];
  }
  wakeJoiners(process) {
    process.threads.forEach(t => this.wakeThreadJoiners(t));
  }
  requestIO(pid, duration = 2) {
    return this.syscall(`io_request(${pid})`, () => {
      const p = this.processes.find(x => x.pid === pid && x.state === "Running");
      if (!p) { this.log("I/O request requires the selected process to be Running."); return false; }
      p.ioRequested = true; p.ioLeft = Math.max(1, Number(duration)); p.state = "Waiting"; p.threads.forEach(t => { if (t.state === "Running") t.state = "Ready"; });
      this.log(`${pid} explicitly requested I/O and entered Waiting for ${p.ioLeft} ticks.`); this.running = null; return true;
    });
  }
  yieldCPU(pid) {
    return this.syscall(`yield(${pid})`, () => {
      const p = this.processes.find(x => x.pid === pid && x.state === "Running");
      if (!p) return false; p.state = "Ready"; p.threads.forEach(t => { if (t.state === "Running") t.state = "Ready"; }); this.scheduler.add(p); this.running = null;
      this.log(`${pid} voluntarily yielded the CPU.`); return true;
    });
  }
  tick() {
    if (this.finished) return;
    this.mode = "Kernel";
    for (const p of this.processes) if (p.state === "New" && p.arrival <= this.time) { p.state = "Ready"; this.scheduler.add(p); this.log(`${p.name} arrived and entered Ready.`); }
    for (const p of this.processes) if (p.state === "Waiting" && p.ioLeft > 0 && !p.waitingForThread) {
      p.ioLeft--; if (p.ioLeft <= 0) {
        if (p.ioRequested) { p.ioRequested = false; p.state = "Ready"; this.scheduler.add(p); this.log(`${p.pid} completed requested I/O and returned to Ready.`); }
        else { p.burstIndex++; if (!p.done) p.left = p.bursts[p.burstIndex]; p.state = "Ready"; this.scheduler.add(p); this.log(`${p.name} completed I/O and returned to Ready.`); }
      }
    }
    if (this.running && this.scheduler.shouldPreempt()) { const old = this.running; old.state = "Ready"; old.threads.forEach(t => { if (t.state === "Running") t.state = "Ready"; }); this.scheduler.add(old); this.log(`${old.name} used its time quantum and was preempted.`); this.running = null; }
    if (!this.running) {
      this.running = this.scheduler.pickNext();
      if (this.running) {
        this.scheduler.onDispatch?.(); this.running.state = "Running";
        if (this.running.startTime === null) { this.running.startTime = this.time; this.running.responseTime = this.time - this.running.arrival; }
        if (this.lastRun !== this.running) { if (this.lastRun) this.contextSwitches++; this.log(`Context switch: CPU assigned to ${this.running.name}.`); }
        this.lastRun = this.running;
      }
    }
    if (this.running) {
      const p = this.running; const thread = p.threads.find(t => t.state !== "Terminated") || p.threads[0];
      p.left--; p.remaining--; p.pc++; p.registers.AX = p.pc; p.registers.BX = p.remaining; p.registers.CX = this.time;
      if (thread) { thread.pc++; thread.state = "Running"; thread.registers.AX = thread.pc; }
      this.scheduler.onRunUnit?.(); this.gantt.push({ time: this.time, pid: p.pid, name: p.name, thread: thread?.name || "Worker", reason: `${p.name} executed one CPU unit.` });
      for (const other of this.processes) if (other.state === "Ready") other.waitTime++;
      if (p.left <= 0) {
        if (p.burstIndex === p.bursts.length - 1) { p.state = "Terminated"; p.finishTime = this.time + 1; p.threads.forEach(t => t.state = "Terminated"); this.wakeJoiners(p); this.log(`${p.name} terminated.`); }
        else if (p.currentIsCPU) { if (thread) thread.state = "Ready"; p.burstIndex++; p.ioLeft = p.bursts[p.burstIndex]; p.state = "Waiting"; this.log(`${p.name} requested its predefined I/O and entered Waiting.`); }
        this.running = null;
      }
    } else { this.gantt.push({ time: this.time, pid: null, name: "IDLE", thread: "", reason: "CPU was idle." }); for (const p of this.processes) if (p.state === "Ready") p.waitTime++; }
    this.time++; this.mode = this.running ? "User" : "Kernel"; this.finished = this.processes.every(p => p.state === "Terminated"); this.snapshot();
  }
  snapshot() {
    const state = JSON.parse(JSON.stringify({ time: this.time, processes: this.processes, gantt: this.gantt, logs: this.logs, contextSwitches: this.contextSwitches, finished: this.finished, ready: this.scheduler.readyQueue.map(p => p.pid), running: this.running?.pid || null, nextPid: this.nextPid }));
    this.history.push(state);
  }
  restore(index) {
    const s = this.history[index]; if (!s) return;
    this.time = s.time; this.gantt = structuredClone(s.gantt); this.logs = [...s.logs]; this.contextSwitches = s.contextSwitches; this.finished = s.finished; this.nextPid = s.nextPid || 4;
    this.processes = s.processes.map(raw => { const p = Object.assign(new Process(raw.pid, raw.name, raw.parent, raw.priority, raw.arrival, raw.bursts, []), raw); p.threads = raw.threads.map(t => Object.assign(new Thread(t.tid, t.name, t.ownerPid), t)); return p; });
    this.scheduler = this.makeScheduler(); for (const pid of s.ready) { const p = this.processes.find(x => x.pid === pid); if (p) this.scheduler.add(p); }
    this.running = s.running ? this.processes.find(p => p.pid === s.running) : null; this.lastRun = this.running; this.history = this.history.slice(0, index + 1);
  }
}
