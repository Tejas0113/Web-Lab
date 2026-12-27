/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Particle } from '../types';

/**
 * Fast Spatial Hash Grid for O(1) neighbor lookups
 */
export class SpatialGrid {
  private cellSize: number;
  private grid: Map<number, number[]> = new Map();
  private width: number = 0;
  private height: number = 0;
  private cols: number = 0;

  constructor(cellSize: number = 80) {
    this.cellSize = cellSize;
  }

  public setDimensions(width: number, height: number, cellSize?: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    if (cellSize) this.cellSize = Math.max(20, cellSize);
    this.cols = Math.ceil(this.width / this.cellSize);
  }

  public clear() {
    this.grid.clear();
  }

  private getKey(x: number, y: number): number {
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    return cx + cy * (this.cols || 100);
  }

  public insert(particleIndex: number, p: Particle) {
    const key = this.getKey(p.x, p.y);
    let cell = this.grid.get(key);
    if (!cell) {
      cell = [];
      this.grid.set(key, cell);
    }
    cell.push(particleIndex);
  }

  public build(particles: Particle[], count: number) {
    this.clear();
    for (let i = 0; i < count; i++) {
      this.insert(i, particles[i]);
    }
  }

  public queryNeighbors(x: number, y: number, radius: number, results: number[] = []): number[] {
    results.length = 0;
    const minCx = Math.floor((x - radius) / this.cellSize);
    const maxCx = Math.floor((x + radius) / this.cellSize);
    const minCy = Math.floor((y - radius) / this.cellSize);
    const maxCy = Math.floor((y + radius) / this.cellSize);

    const rSq = radius * radius;

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const key = cx + cy * (this.cols || 100);
        const cell = this.grid.get(key);
        if (cell) {
          for (let i = 0; i < cell.length; i++) {
            results.push(cell[i]);
          }
        }
      }
    }
    return results;
  }
}
