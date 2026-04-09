// --- board.js ---
import { COLORS } from './constants.js';

export class Board {
    constructor(ctx) {
        this.ctx = ctx;
        this.grid = this.getEmptyGrid();
        this.flashRows = []; // Track rows that just cleared
    }

    // Creates a matrix of 20 rows and 10 columns filled with 0s
    getEmptyGrid() {
        return Array.from({ length: 20 }, () => Array(10).fill(0));
    }

    // Renders the board to the canvas
    draw() {
        this.grid.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value > 0) {
                    this.ctx.fillStyle = COLORS[value];
                    this.ctx.fillRect(x, y, 1, 1);
                }
            });
        });

        // Draw the white flash overlay
        this.flashRows.forEach(y => {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.fillRect(0, y, 10, 1);
        });
    }
    // --- board.js ---
    // Add this method inside your Board class

    valid(p) {
        return p.shape.every((row, dy) => {
            return row.every((value, dx) => {
                let x = p.x + dx;
                let y = p.y + dy;
                return (
                    value === 0 || // Is it an empty part of the piece matrix?
                    (this.isInsideWalls(x, y) && this.isNotOccupied(x, y))
                );
            });
        });
    }

    isInsideWalls(x, y) {
        return x >= 0 && x < 10 && y <= 20; // 10 is COLS, 20 is ROWS
    }

    isNotOccupied(x, y) {
        // Check if the board grid already has a block at this position
        return this.grid[y] && this.grid[y][x] === 0;
    }
    freeze(p) {
        p.shape.forEach((row, dy) => {
            row.forEach((value, x) => {
                if (value > 0) {
                    this.grid[p.y + dy][p.x + x] = value;
                }
            });
        });
    }
    clearLines() {
        let linesCleared = 0;
        this.flashRows = [];

        this.grid.forEach((row, y) => {
            if (row.every(value => value > 0)) {
                linesCleared++;
                this.flashRows.push(y); // Mark this row for a flash effect
            }
        });

        if (linesCleared > 0) {
            // Delay the actual removal so the player sees the flash
            setTimeout(() => {
                this.grid = this.grid.filter((row, y) => !this.flashRows.includes(y));
                while (this.grid.length < 20) {
                    this.grid.unshift(Array(10).fill(0));
                }
                this.flashRows = [];
            }, 100); // 100ms flash duration
        }

        return linesCleared;
    }
}