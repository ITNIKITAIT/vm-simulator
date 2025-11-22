export class MMU {
  constructor(kernel) {
    this.kernel = kernel;
  }

  handleAccess(process, isWrite = false) {
    const virtualPageNum = process.getRandomVirtualPage();
    const entry = process.pageTable.getEntry(virtualPageNum);

    if (!entry.P) {
      return {
        pageFault: true,
        virtualPageNum: virtualPageNum,
        isWrite: isWrite,
      };
    }

    entry.R = true;

    if (isWrite) {
      entry.M = true;
    }

    return {
      pageFault: false,
      virtualPageNum,
      isWrite,
    };
  }
}
