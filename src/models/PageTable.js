import { PageTableEntry } from "./PageTableEntry.js";

export class PageTable {
  constructor(size) {
    this.entries = [];
    for (let i = 0; i < size; i++) {
      this.entries.push(new PageTableEntry());
    }
  }

  getEntry(virtualPageNum) {
    return this.entries[virtualPageNum];
  }

  size() {
    return this.entries.length;
  }
}
