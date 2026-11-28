class Scheduler {
  constructor() { this.readyQueue = []; }
  add(process) {
    if (!this.readyQueue.includes(process)) this.readyQueue.push(process);
  }
  pickNext() { return this.readyQueue.shift() || null; }
  remove(process) { this.readyQueue = this.readyQueue.filter(p => p !== process); }
  getNames() { return this.readyQueue.map(p => `${p.pid} ${p.name}`); }
}
