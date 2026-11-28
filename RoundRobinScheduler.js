class RoundRobinScheduler extends Scheduler {
  constructor(quantum = 3) {
    super();
    this.quantum = quantum;
    this.usedQuantum = 0;
    this.algorithm = "RR";
  }
  onDispatch() { this.usedQuantum = 0; }
  onRunUnit() { this.usedQuantum++; }
  shouldPreempt() { return this.usedQuantum >= this.quantum; }
}
