export class PageTableEntry {
  constructor() {
    this.P = false;
    this.R = false;
    this.M = false;
    this.PPN = null;
  }

  reset() {
    this.P = false;
    this.R = false;
    this.M = false;
    this.PPN = null;
  }
}
