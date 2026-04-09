// --- piece.js ---
import { SHAPES, COLORS } from './constants.js';

export class Piece {


    constructor(ctx) {
        this.ctx = ctx;

        // Randomly pick a shape from index 1 to 7
        const typeId = this.randomizeType(SHAPES.length - 1);
        this.shape = SHAPES[typeId];
        this.color = COLORS[typeId];

        // Starting position (middle of the top)
        this.x = 3;
        this.y = 0;
    }

    randomizeType(noOfTypes) {
        return Math.floor(Math.random() * noOfTypes + 1);
    }

    draw() {
        this.ctx.fillStyle = this.color;
        this.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                // If value > 0, draw the block relative to this.x and this.y
                if (value > 0) {
                    this.ctx.fillRect(this.x + x, this.y + y, 1, 1);
                }
            });
        });
    }
    // --- piece.js ---
    // Add this method inside your Piece class

    move(p) {
        this.x = p.x;
        this.y = p.y;
    }

    rotate() {
        // 1. Transpose: swap rows and columns
        for (let y = 0; y < this.shape.length; ++y) {
            for (let x = 0; x < y; ++x) {
                [this.shape[x][y], this.shape[y][x]] =
                    [this.shape[y][x], this.shape[x][y]];
            }
        }
        // 2. Reverse the order of the rows
        this.shape.forEach(row => row.reverse());
    }

    // --- piece.js ---

    drawGhost(board) {
        const ghostColor = 'rgba(255, 255, 255, 0.2)'; // Faint white

        // 1. Calculate the ghost position
        let ghostY = this.y;
        while (board.valid({ ...this, y: ghostY + 1 })) {
            ghostY++;
        }

        // 2. Draw the ghost shape at that position
        this.ctx.fillStyle = ghostColor;
        this.shape.forEach((row, dy) => {
            row.forEach((value, dx) => {
                if (value > 0) {
                    // We draw the block at this.x but at the calculated ghostY
                    this.ctx.fillRect(this.x + dx, ghostY + dy, 1, 1);
                }
            });
        });
    }


}