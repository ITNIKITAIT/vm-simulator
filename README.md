# Page Replacement Algorithms Simulation

Simulation of virtual memory page replacement algorithms: **Random** and **NRU (Not Recently Used)**.

## Requirements

- Node.js 14.0.0 or higher

## Installation

No installation required. Just clone or download the repository.

## Usage

### Basic Run

```bash
# Run with Random algorithm (default)
node src/main.js random

# Run with NRU algorithm
node src/main.js nru

# Run with custom number of steps
node src/main.js random single 5000
```

### Using npm scripts

```bash
npm start          # Random algorithm
npm run random     # Random algorithm
npm run nru        # NRU algorithm
npm run compare    # Compare both algorithms
npm test           # Quick test (5000 steps)
```

### Compare Algorithms

```bash
node src/main.js random compare
```

This will test both algorithms with different working set sizes (5, 10, 15, 20 pages) and display a comparison table.

## Parameters

- **algorithm**: `random` or `nru` (default: `random`)
- **mode**: `single` or `compare` (default: `single`)
- **steps**: number of simulation steps (default: 10000)

## System Parameters

- 50 physical pages
- 5 processes maximum
- Virtual address space: 30-100 pages per process
- Working set: 5-10 pages per process
- 90% of accesses to working set, 10% random
- 70% reads, 30% writes

## Output

The simulation displays:

- Process creation/termination
- Statistics every 1000 steps
- Final statistics with:
  - Total accesses
  - Page faults count
  - Page fault rate (%)
  - Active processes
  - Memory usage
