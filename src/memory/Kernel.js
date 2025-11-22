import { PhysicalPage } from "../models/PhysicalPage.js";

export class Kernel {
  constructor(physicalMemorySize, algorithm) {
    this.physicalMemorySize = physicalMemorySize;
    this.physicalPages = [];
    this.algorithm = algorithm;
    this.processes = [];
    this.nextProcessId = 1;
    this.stats = {
      totalAccesses: 0,
      pageFaults: 0,
      randomPageFaults: 0,
      nruPageFaults: 0,
    };
    this.rBitResetCounter = 0;
    this.rBitResetInterval = 100 + Math.floor(Math.random() * 100);

    for (let i = 0; i < physicalMemorySize; i++) {
      this.physicalPages.push(new PhysicalPage(i));
    }
  }

  findFreePage() {
    return this.physicalPages.find((page) => page.isFree);
  }

  getOccupiedPages() {
    return this.physicalPages.filter((page) => !page.isFree);
  }

  handlePageFault(process, virtualPageNum, isWrite) {
    this.stats.pageFaults++;
    if (this.algorithm === "random") {
      this.stats.randomPageFaults++;
    } else {
      this.stats.nruPageFaults++;
    }

    const freePage = this.findFreePage();

    if (freePage) {
      this.allocatePage(process, virtualPageNum, freePage, isWrite);
    } else {
      const victimPage = this.selectVictimPage();
      this.replacePage(process, virtualPageNum, victimPage, isWrite);
    }
  }

  allocatePage(process, virtualPageNum, physicalPage, isWrite = false) {
    const entry = process.pageTable.getEntry(virtualPageNum);

    entry.P = true;
    entry.R = true;
    entry.M = isWrite;
    entry.PPN = physicalPage.pageNumber;

    physicalPage.allocate(process.id, virtualPageNum);
  }

  replacePage(process, virtualPageNum, victimPhysicalPage, isWrite = false) {
    const oldProcess = this.processes.find(
      (p) => p.id === victimPhysicalPage.processId
    );
    const oldVirtualPageNum = victimPhysicalPage.virtualPageNum;

    if (oldProcess) {
      const oldEntry = oldProcess.pageTable.getEntry(oldVirtualPageNum);
      oldEntry.reset();
    }

    this.allocatePage(process, virtualPageNum, victimPhysicalPage, isWrite);
  }

  selectVictimPageRandom() {
    const occupiedPages = this.getOccupiedPages();
    if (occupiedPages.length === 0) {
      throw new Error("No occupied pages available for replacement");
    }
    return occupiedPages[Math.floor(Math.random() * occupiedPages.length)];
  }

  selectVictimPageNRU() {
    const occupiedPages = this.getOccupiedPages();
    if (occupiedPages.length === 0) {
      throw new Error("No occupied pages available for replacement");
    }

    const classes = [[], [], [], []];

    for (const physicalPage of occupiedPages) {
      const process = this.processes.find(
        (p) => p.id === physicalPage.processId
      );
      if (!process) continue;

      const entry = process.pageTable.getEntry(physicalPage.virtualPageNum);
      const classNum = (entry.R ? 2 : 0) + (entry.M ? 1 : 0);
      classes[classNum].push(physicalPage);
    }

    for (let i = 0; i < 4; i++) {
      if (classes[i].length > 0) {
        const randomIndex = Math.floor(Math.random() * classes[i].length);
        return classes[i][randomIndex];
      }
    }

    return occupiedPages[0];
  }

  selectVictimPage() {
    if (this.algorithm === "random") {
      return this.selectVictimPageRandom();
    } else {
      return this.selectVictimPageNRU();
    }
  }

  resetRBits() {
    for (const process of this.processes) {
      for (const entry of process.pageTable.entries) {
        if (entry.P) {
          entry.R = false;
        }
      }
    }
  }

  checkRBitReset() {
    this.rBitResetCounter++;
    if (this.rBitResetCounter >= this.rBitResetInterval) {
      this.resetRBits();
      this.rBitResetCounter = 0;
      this.rBitResetInterval = 100 + Math.floor(Math.random() * 100);
    }
  }

  addProcess(process) {
    this.processes.push(process);
  }

  removeProcess(processId) {
    const process = this.processes.find((p) => p.id === processId);
    if (!process) return;

    for (const entry of process.pageTable.entries) {
      if (entry.P && entry.PPN !== null) {
        const physicalPage = this.physicalPages[entry.PPN];
        physicalPage.free();
      }
    }

    this.processes = this.processes.filter((p) => p.id !== processId);
  }

  getStats() {
    const usedPages = this.physicalPages.filter((p) => !p.isFree).length;
    const pageFaultRate =
      this.stats.totalAccesses > 0
        ? ((this.stats.pageFaults / this.stats.totalAccesses) * 100).toFixed(2)
        : 0;

    return {
      ...this.stats,
      pageFaultRate: parseFloat(pageFaultRate),
      activeProcesses: this.processes.length,
      usedPhysicalPages: usedPages,
      freePhysicalPages: this.physicalMemorySize - usedPages,
      memoryUsagePercent: ((usedPages / this.physicalMemorySize) * 100).toFixed(
        2
      ),
    };
  }
}
