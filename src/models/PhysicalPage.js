export class PhysicalPage {
  constructor(pageNumber) {
    this.pageNumber = pageNumber;
    this.isFree = true;
    this.processId = null;
    this.virtualPageNum = null;
  }

  allocate(processId, virtualPageNum) {
    this.isFree = false;
    this.processId = processId;
    this.virtualPageNum = virtualPageNum;
  }

  free() {
    this.isFree = true;
    this.processId = null;
    this.virtualPageNum = null;
  }
}
