import { Simulation } from "./simulation/Simulation.js";
import { ProcessGenerator } from "./simulation/ProcessGenerator.js";

export function compareAlgorithms() {
  console.log("\n" + "=".repeat(80));
  console.log("COMPARATIVE TESTING OF PAGE REPLACEMENT ALGORITHMS");
  console.log("=".repeat(80) + "\n");

  const testConfigs = [
    { workingSetSize: 5, name: "Working set: 5 pages" },
    { workingSetSize: 10, name: "Working set: 10 pages" },
    { workingSetSize: 15, name: "Working set: 15 pages" },
    { workingSetSize: 20, name: "Working set: 20 pages" },
  ];

  const results = {
    random: [],
    nru: [],
  };

  console.log("\nTesting Random Algorithm\n");
  for (const config of testConfigs) {
    console.log(`\n${config.name}`);
    console.log("-".repeat(80));

    const originalGenerate = ProcessGenerator.generateProcess;
    ProcessGenerator.generateProcess = function (id) {
      const process = originalGenerate.call(ProcessGenerator, id);
      process.workingSet.size = config.workingSetSize;
      process.workingSet.generate();
      return process;
    };

    const simRandom = new Simulation("random");
    simRandom.run(5000);
    const stats = simRandom.kernel.getStats();
    results.random.push({
      workingSetSize: config.workingSetSize,
      pageFaults: stats.pageFaults,
      pageFaultRate: stats.pageFaultRate,
    });

    ProcessGenerator.generateProcess = originalGenerate;
  }

  console.log("\n\nTesting NRU Algorithm\n");
  for (const config of testConfigs) {
    console.log(`\n${config.name}`);
    console.log("-".repeat(80));

    const originalGenerate = ProcessGenerator.generateProcess;
    ProcessGenerator.generateProcess = function (id) {
      const process = originalGenerate.call(ProcessGenerator, id);
      process.workingSet.size = config.workingSetSize;
      process.workingSet.generate();
      return process;
    };

    const simNRU = new Simulation("nru");
    simNRU.run(5000);
    const stats = simNRU.kernel.getStats();
    results.nru.push({
      workingSetSize: config.workingSetSize,
      pageFaults: stats.pageFaults,
      pageFaultRate: stats.pageFaultRate,
    });

    ProcessGenerator.generateProcess = originalGenerate;
  }

  console.log("\n\n" + "=".repeat(80));
  console.log("COMPARATIVE RESULTS TABLE");
  console.log("=".repeat(80));
  console.log(
    "\nWorking set size | Random (PF) | Random (Rate%) | NRU (PF) | NRU (Rate%) | Advantage"
  );
  console.log("-".repeat(80));

  for (let i = 0; i < testConfigs.length; i++) {
    const random = results.random[i];
    const nru = results.nru[i];
    const advantage = random.pageFaults > nru.pageFaults ? "NRU" : "Random";

    console.log(
      `${String(random.workingSetSize).padEnd(16)} | ` +
        `${String(random.pageFaults).padEnd(12)} | ` +
        `${String(random.pageFaultRate.toFixed(2)).padEnd(14)} | ` +
        `${String(nru.pageFaults).padEnd(9)} | ` +
        `${String(nru.pageFaultRate.toFixed(2)).padEnd(11)} | ` +
        advantage
    );
  }
}

export function main() {
  const args = process.argv.slice(2);
  const algorithm = args[0] || "random";
  const mode = args[1] || "single";
  const steps = parseInt(args[2]) || 10000;

  if (mode === "compare") {
    compareAlgorithms();
  } else {
    if (!["random", "nru"].includes(algorithm)) {
      console.error("Error: algorithm must be 'random' or 'nru'");
      process.exit(1);
    }

    const simulation = new Simulation(algorithm);
    simulation.run(steps);
  }
}

const isMainModule =
  import.meta.url === `file://${process.argv[1]}` ||
  import.meta.url.endsWith(process.argv[1]?.replace(/\\/g, "/") || "");

if (
  isMainModule ||
  process.argv[1]?.endsWith("main.js") ||
  process.argv[1]?.endsWith("src/main.js")
) {
  main();
}
