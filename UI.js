class UI {
  constructor(kernel) { this.kernel = kernel; this.view = "OS"; this.bind(); this.render(); }
  el(id) { return document.getElementById(id); }
  esc(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  bind() {
    this.el("step").addEventListener("click", () => { this.pause(); this.kernel.tick(); this.render(); });
    this.el("start").addEventListener("click", () => this.start()); this.el("pause").addEventListener("click", () => this.pause());
    this.el("reset").addEventListener("click", () => { this.pause(); this.kernel = new Kernel(this.el("algorithm").value); this.render(); });
    this.el("algorithm").addEventListener("change", () => { this.pause(); this.kernel = new Kernel(this.el("algorithm").value); this.render(); });
    this.el("toggle").addEventListener("click", () => { this.view = this.view === "OS" ? "Story" : "OS"; this.el("toggle").textContent = `View: ${this.view}`; this.render(); });
    this.el("slider").addEventListener("input", e => { this.pause(); this.kernel.restore(Number(e.target.value)); this.render(false); });
    this.el("create-process").addEventListener("click", () => { this.kernel.createProcess(this.el("new-name").value || "New patient", this.el("new-priority").value, this.el("new-burst").value, this.el("parent-process").value || null); this.render(); });
    this.el("terminate-process").addEventListener("click", () => { this.kernel.terminateProcess(this.el("process-select").value); this.render(); });
    this.el("create-thread").addEventListener("click", () => { this.kernel.createThread(this.el("process-select").value, this.el("thread-name").value || "Worker thread"); this.render(); });
    this.el("join-thread").addEventListener("click", () => { this.kernel.joinThread(this.el("process-select").value, this.el("thread-select").value); this.render(); });
    this.el("finish-thread").addEventListener("click", () => { this.kernel.finishThread(this.el("thread-select").value); this.render(); });
    this.el("request-io").addEventListener("click", () => { this.kernel.requestIO(this.el("process-select").value, this.el("io-duration").value); this.render(); });
    this.el("yield-cpu").addEventListener("click", () => { this.kernel.yieldCPU(this.el("process-select").value); this.render(); });
  }
  start() { this.pause(); this.timer = setInterval(() => { this.kernel.tick(); this.render(); if (this.kernel.finished) this.pause(); }, 700); }
  pause() { if (this.timer) clearInterval(this.timer); this.timer = null; }
  groupGantt(gantt) {
    const groups = [];

    for (const cell of gantt) {
      const last = groups[groups.length - 1];

      if (
        last &&
        last.pid === cell.pid &&
        last.end === cell.time
      ) {
        last.end = cell.time + 1;
        last.cells.push(cell);
      } else {
        groups.push({
          pid: cell.pid,
          name: cell.name,
          start: cell.time,
          end: cell.time + 1,
          cells: [cell]
        });
      }
    }

    return groups;
  }
  render(updateSlider = true) {
    const k = this.kernel, active = k.processes.filter(p => p.state !== "Terminated");
    this.el("mode-indicator").textContent = `${k.mode} Mode · ${k.mode === "Kernel" ? "OS managing / system call" : "User process execution"}`;
    this.el("ready-queue").innerHTML = k.scheduler.getNames().map(x => `<span class="chip">${this.esc(x)}</span>`).join("") || '<span class="muted">Empty</span>';
    this.el("pcb-body").innerHTML = k.processes.map(p => `<tr><td>${this.esc(p.pid)}</td><td>${this.esc(p.name)}</td><td>${this.esc(p.state)}</td><td>${p.priority}</td><td>${p.arrival}</td><td>${p.cpuBurstTotal}</td><td>${p.remaining}</td><td><small>${this.esc(JSON.stringify(p.registers))}</small></td><td>${this.esc(p.parent || "—")}</td><td>${this.esc(p.children.join(", ") || "—")}</td></tr>`).join("");
    this.el("threads").innerHTML = k.processes.map(p => `<div class="thread-card"><strong>${this.esc(p.pid)} · ${this.esc(p.name)}</strong>${p.threads.map(t => `<div class="tcb"><b>${this.esc(t.tid)}</b> — ${this.esc(t.name)} · State: ${this.esc(t.state)} · PC: ${t.pc}<br><small>Registers: ${this.esc(JSON.stringify(t.registers))}</small><br><small>Shared: ${this.esc(t.sharedResources.join(", "))}</small><br><small>Private: ${this.esc(t.privateResources.join(", "))}</small></div>`).join("")}</div>`).join("");
    const completed = k.processes.filter(p => p.finishTime !== null);
    const avg = fn => completed.length ? (completed.reduce((sum, p) => sum + fn(p), 0) / completed.length).toFixed(2) : "—";
    this.el("metrics").innerHTML = `<div class="metric-grid"><div class="metric">Average waiting<strong>${avg(p => p.waitTime)}</strong></div><div class="metric">Average turnaround<strong>${avg(p => p.finishTime - p.arrival)}</strong></div><div class="metric">Average response<strong>${avg(p => p.responseTime ?? 0)}</strong></div></div><p>Context switches: <strong>${k.contextSwitches}</strong></p>`;
    this.el("kernel-log").innerHTML = k.logs.slice().reverse().map(line => `<div>${this.esc(line)}</div>`).join("");

    const isFCFS = k.algorithm === "FCFS";

    const ganttGroups = this.groupGantt(k.gantt);
    const ganttElement = this.el("gantt");

    ganttElement.classList.add("grouped-gantt");

    ganttElement.innerHTML = ganttGroups.map((group, i) => `
  <div
    class="gantt-cell ${group.pid ? "" : "idle"}"
    data-index="${i}"
    style="--duration: ${group.end - group.start}"
    title="${this.esc(group.cells.map(c => c.reason).join(" "))}"
  >
    <strong>${this.esc(group.pid || "IDLE")}</strong>
    <small>${group.start} – ${group.end}</small>
  </div>
`).join("");

    ganttElement.querySelectorAll(".gantt-cell").forEach(el => {
      el.addEventListener("click", () => {
        const group = ganttGroups[Number(el.dataset.index)];

        this.el("explanation").textContent =
          this.view === "OS"
            ? group.cells.map(c => c.reason).join(" ")
            : group.pid
              ? `${group.name}: clinic work was performed from time ${group.start} to ${group.end}.`
              : `The clinic CPU was idle from time ${group.start} to ${group.end}.`;
      });
    });

    const schedulingTable = this.el("scheduling-table-wrap");

    schedulingTable.hidden = false;

    this.el("scheduling-table-body").innerHTML =
      k.processes.map(p => {
        const completed = p.finishTime !== null;

        const ct = completed ? p.finishTime : "—";
        const tat = completed
          ? p.finishTime - p.arrival
          : "—";

        return `
      <tr>
        <td>${this.esc(p.pid)} – ${this.esc(p.name)}</td>
        <td>${p.arrival}</td>
        <td>${p.cpuBurstTotal}</td>
        <td>${ct}</td>
        <td>${tat}</td>
        <td>${p.waitTime}</td>
      </tr>
    `;
      }).join("");

    const processOptions = k.processes.map(p => `<option value="${this.esc(p.pid)}">${this.esc(p.pid)} — ${this.esc(p.name)} (${this.esc(p.state)})</option>`).join("");
    ["process-select", "parent-process"].forEach(id => { const node = this.el(id), old = node.value; node.innerHTML = (id === "parent-process" ? '<option value="">No parent (independent)</option>' : "") + processOptions; if ([...node.options].some(o => o.value === old)) node.value = old; });
    const threads = k.processes.flatMap(p => p.threads.map(t => ({ ...t, label: `${t.tid} — ${t.name} (${t.state})` })));
    const threadSelect = this.el("thread-select"), oldThread = threadSelect.value; threadSelect.innerHTML = threads.map(t => `<option value="${this.esc(t.tid)}">${this.esc(t.label)}</option>`).join(""); if (threads.some(t => t.tid === oldThread)) threadSelect.value = oldThread;
    if (updateSlider) { const slider = this.el("slider"); slider.max = Math.max(0, k.history.length - 1); slider.value = slider.max; }
    this.el("time-label").textContent = `Time ${k.time}`;
    this.el("explanation").textContent = k.finished ? "All processes have completed." : "Select a Gantt chart block to inspect what happened.";
  }
}
