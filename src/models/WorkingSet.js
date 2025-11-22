export class WorkingSet {
  constructor(size, virtualAddressSpaceSize) {
    this.pages = [];
    this.size = size;
    this.virtualAddressSpaceSize = virtualAddressSpaceSize;
    this.generate();
  }

  generate() {
    const allPages = Array.from(
      { length: this.virtualAddressSpaceSize },
      (_, i) => i
    );
    const shuffled = allPages.sort(() => Math.random() - 0.5);
    this.pages = shuffled.slice(0, this.size);
  }

  getRandomPage() {
    return this.pages[Math.floor(Math.random() * this.pages.length)];
  }

  contains(pageNum) {
    return this.pages.includes(pageNum);
  }
}
