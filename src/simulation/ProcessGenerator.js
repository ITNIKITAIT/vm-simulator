import { Process } from "../models/Process.js";

export class ProcessGenerator {
  static generateProcess(id) {
    const virtualAddressSpaceSize = 30 + Math.floor(Math.random() * 71); // 30 - 100
    const workingSetSize = 5 + Math.floor(Math.random() * 5); // 5 - 10
    const lifetime = 1000 + Math.floor(Math.random() * 4001); // 1000 - 5000
    const workingSetChangeTime = 200 + Math.floor(Math.random() * 301); // 200 - 500

    return new Process(
      id,
      virtualAddressSpaceSize,
      workingSetSize,
      lifetime,
      workingSetChangeTime
    );
  }
}
