class FCFSScheduler extends Scheduler {
  constructor() {
    super();
    this.algorithm = "FCFS";
  }
  onDispatch() {}
  onRunUnit() {}
  shouldPreempt() { return false; }
}
