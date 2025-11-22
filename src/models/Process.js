import { PageTable } from "./PageTable.js";
import { WorkingSet } from "./WorkingSet.js";

export class Process {
  constructor(
    id,
    virtualAddressSpaceSize,
    workingSetSize,
    lifetime,
    workingSetChangeTime
  ) {
    this.id = id;
    this.virtualAddressSpaceSize = virtualAddressSpaceSize;
    this.pageTable = new PageTable(virtualAddressSpaceSize);
    this.workingSet = new WorkingSet(workingSetSize, virtualAddressSpaceSize);
    this.lifetime = lifetime;
    this.remainingLifetime = lifetime;
    this.workingSetChangeTime = workingSetChangeTime;
    this.workingSetChangeCounter = 0;
    this.accessCount = 0;
  }

  isAlive() {
    return this.remainingLifetime > 0;
  }

  decrementLifetime() {
    this.remainingLifetime--;
    this.workingSetChangeCounter++;
    this.accessCount++;
  }

  shouldChangeWorkingSet() {
    if (this.workingSetChangeCounter >= this.workingSetChangeTime) {
      this.workingSetChangeCounter = 0;
      return true;
    }
    return false;
  }

  getRandomVirtualPage() {
    if (Math.random() < 0.9) {
      return this.workingSet.getRandomPage();
    } else {
      return Math.floor(Math.random() * this.virtualAddressSpaceSize);
    }
  }
}
