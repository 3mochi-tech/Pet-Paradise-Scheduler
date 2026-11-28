class Thread {
  constructor(tid, name, ownerPid = null) {
    this.tid = tid;
    this.name = name;
    this.ownerPid = ownerPid;
    this.pc = 0;
    this.registers = { AX: 0, BX: 0, CX: 0 };
    this.state = "Ready";
    this.sharedResources = ["Clinic database", "Printer"];
    this.privateResources = [`${tid} stack`, `${tid} registers`];
    this.joinWaiters = [];
  }
}
