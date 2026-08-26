# Z Tower Attack

A fast-paced tactical lane strategy and tower attack game built with TypeScript, HTML5 Canvas, and Vite.

## Features

- **Strategic Tower Control**: Connect towers to establish supply lines and march units across dynamic paths.
- **Diverse Unit Classes**:
  - **Scout**: Fast-moving recon unit for rapid strikes.
  - **Soldier**: Balanced combat unit for frontline engagements.
  - **Tank**: Heavy-armored powerhouse for siege assaults.
- **Tower Upgrades & Progression**: Level up towers to increase production rates, increase durability, and support additional concurrent pathways.
- **Tactical Terrain & Obstacles**: Line-of-sight pathing around obstacles like rocks, walls, mountains, forests, and water.
- **Adaptive AI**: Multiple AI strategy profiles (Easy, Medium, Hard).
- **Responsive & Touch-Ready**: Optimized for desktop mouse play as well as mobile touch screens with PWA offline support.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm`

### Installation

```bash
# Clone the repository
git clone https://github.com/izep/z-tower-attack.git

# Navigate to project directory
cd z-tower-attack

# Install dependencies
npm install
```

### Development

Run the local development server:

```bash
npm run dev
```

### Production Build

Compile TypeScript and build the optimized PWA bundle:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

### Running Tests

```bash
npm test
```

## How to Play

1. **Select / Drag**: Tap or click on an allied tower and drag to a target tower to establish a path.
2. **Configure Production**: Toggle active unit types from the tower panel.
3. **Capture Towers**: Send units to neutralize and capture enemy or neutral towers.
4. **Upgrade**: Gain XP over time and by routing units to unlock higher tower tiers and more pathways.

## License

This project is licensed under the [MIT License](LICENSE).

```text
MIT License

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
