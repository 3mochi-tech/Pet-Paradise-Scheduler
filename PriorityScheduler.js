class PriorityScheduler extends Scheduler {
  constructor() { super(); this.algorithm = "Priority"; }
  pickNext() {
    if (!this.readyQueue.length) return null;
    this.readyQueue.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival);
    return this.readyQueue.shift();
  }
  onDispatch() {} onRunUnit() {} shouldPreempt() { return false; }
}
