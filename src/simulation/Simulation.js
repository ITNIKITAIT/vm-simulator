import { MMU } from "../memory/MMU.js";
import { Kernel } from "../memory/Kernel.js";
import { ProcessGenerator } from "./ProcessGenerator.js";

export class Simulation {
  constructor(algorithm = "random") {
    this.algorithm = algorithm;
    this.N = 50;
    this.maxProcesses = 5;
    this.kernel = new Kernel(this.N, algorithm);
    this.mmu = new MMU(this.kernel);
    this.currentProcessIndex = 0;
    this.totalAccesses = 0;
    this.statsInterval = 1000;
  }

  log(message) {
    const timestamp = `[${this.totalAccesses}]`;
    const logMessage = `${timestamp} ${message}`;
    console.log(logMessage);
    if (this.logToFile) {
      this.logBuffer.push(logMessage);
    }
  }

  createProcess() {
    if (this.kernel.processes.length >= this.maxProcesses) {
      return false;
    }

    const process = ProcessGenerator.generateProcess(
      this.kernel.nextProcessId++
    );
    this.kernel.addProcess(process);
    this.log(
      `✓ Created process #${process.id} (VAS: ${process.virtualAddressSpaceSize}, WS: ${process.workingSet.size}, Lifetime: ${process.lifetime})`
    );
    return true;
  }

  terminateProcess(process) {
    this.log(`✗ Terminated process #${process.id}`);
    this.kernel.removeProcess(process.id);
  }

  handleMemoryAccess(process) {
    const isWrite = Math.random() < 0.3;
    const result = this.mmu.handleAccess(process, isWrite);

    if (result.pageFault) {
      this.kernel.handlePageFault(
        process,
        result.virtualPageNum,
        result.isWrite
      );
    }

    if (process.shouldChangeWorkingSet()) {
      process.workingSet.generate();
    }

    process.decrementLifetime();
  }

  step() {
    if (this.algorithm === "nru") {
      this.kernel.checkRBitReset();
    }

    if (this.kernel.processes.length === 0) {
      this.createProcess();
      return;
    }

    const process = this.kernel.processes[this.currentProcessIndex];
    this.currentProcessIndex =
      (this.currentProcessIndex + 1) % this.kernel.processes.length;

    this.handleMemoryAccess(process);
    this.totalAccesses++;
    this.kernel.stats.totalAccesses++;

    if (!process.isAlive()) {
      this.terminateProcess(process);
      if (
        this.currentProcessIndex >= this.kernel.processes.length &&
        this.kernel.processes.length > 0
      ) {
        this.currentProcessIndex = 0;
      }
    }

    if (
      this.kernel.processes.length < this.maxProcesses &&
      Math.random() < 0.1
    ) {
      this.createProcess();
    }

    if (this.totalAccesses % this.statsInterval === 0) {
      this.printStats();
    }
  }

  printStats() {
    const stats = this.kernel.getStats();
    this.log(`Total accesses: ${stats.totalAccesses}`);
    this.log(`Page faults: ${stats.pageFaults}`);
    if (this.algorithm === "random") {
      this.log(`Page faults (Random): ${stats.randomPageFaults}`);
    } else {
      this.log(`Page faults (NRU): ${stats.nruPageFaults}`);
    }
    this.log(`Page fault rate: ${stats.pageFaultRate}%`);
    this.log(`Active processes: ${stats.activeProcesses}`);
    this.log(`Used physical pages: ${stats.usedPhysicalPages}/${this.N}`);
    this.log(`Memory usage: ${stats.memoryUsagePercent}%`);
    this.log("=".repeat(80) + "\n");
  }

  run(maxSteps = 10000) {
    this.log(
      `\n Starting simulation with algorithm: ${this.algorithm.toUpperCase()}`
    );
    this.log(`Parameters: N=${this.N}, Max processes=${this.maxProcesses}\n`);

    for (let i = 0; i < Math.min(3, this.maxProcesses); i++) {
      this.createProcess();
    }

    for (let i = 0; i < maxSteps; i++) {
      this.step();
    }

    this.log("\n" + "=".repeat(80));
    this.log("FINAL STATISTICS");
    this.log("=".repeat(80));
    this.printStats();
  }
}
