/**
 * Renders the game background with a dark gradient, hex grid pattern, and vignette.
 * 
 * @param ctx The canvas 2D rendering context
 * @param width Canvas width
 * @param height Canvas height
 * @param time Current time in seconds (for any background animations)
 */
export function renderBackground(ctx: CanvasRenderingContext2D, width: number, height: number, _time: number) {
  // Dark gradient background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#111928'); // Deep navy/charcoal
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  // Subtle hex grid pattern
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  const hexRadius = 30;
  const hexWidth = Math.sqrt(3) * hexRadius;
  const hexHeight = 2 * hexRadius;
  const xOffset = hexWidth;
  const yOffset = hexHeight * 0.75;
  
  ctx.beginPath();
  for (let y = -hexRadius; y < height + hexRadius; y += yOffset) {
    const row = Math.round(y / yOffset);
    for (let x = -hexRadius; x < width + hexRadius; x += xOffset) {
      const px = x + (row % 2 === 1 ? hexWidth / 2 : 0);
      
      // Draw hex top and bottom edges, left and right diagonals
      ctx.moveTo(px, y - hexRadius / 2);
      ctx.lineTo(px, y + hexRadius / 2);
      ctx.lineTo(px + hexWidth / 2, y + hexRadius);
      ctx.lineTo(px + hexWidth, y + hexRadius / 2);
    }
  }
  ctx.stroke();

  // Subtle Vignette effect around edges
  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.3, width / 2, height / 2, Math.max(width, height) * 0.8);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  ctx.restore();
}
