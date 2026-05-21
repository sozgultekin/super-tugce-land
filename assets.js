// Procedural Pixel Art Asset Generator - NES Classic Edition
const Assets = {
  sprites: {}, // Store generated offscreen canvases

  // Global Color Palette matching original NES colors
  PALETTE: {
    '.': 'transparent',
    'k': '#000000', // Black outline
    'w': '#ffffff', // White highlights
    
    // NES Classic Mario Colors
    'r': '#f83800', // Classic NES Mario Red
    'b': '#0058f8', // Classic NES Mario Blue (Overalls)
    's': '#f8b800', // Classic NES Mario Skin (Peach/Yellow)
    'x': '#ac7c00', // Classic NES Mario Brown (Hair/Shoes/Mustache)
    
    // Tuğçe Pink Palette (NES compatible pink styling)
    'p': '#f878f8', // Hot Pink Cap/Dress
    'e': '#f8b8f8', // Light Pink highlights
    
    // Greens (Pipe, Koopa, Bowser)
    'g': '#00a800', // Classic Green
    'v': '#005800', // Dark Green
    'l': '#b8f818', // Light Green / Lime
    
    // Gold/Yellows (Coin, Question block)
    'y': '#f8a400', // Gold/Yellow
    'a': '#ac7c00', // Dark Gold/Orange
    'q': '#f8d878', // Light Peach/Yellow
    
    // Browns (Goomba, Brick, Ground)
    'n': '#cb5c00', // Classic NES Brick Orange-Brown
    'c': '#f8b800', // Classic NES Orange Highlight
    'f': '#940000', // Classic NES Dark Red Shadow
    
    // Castle/Grey
    'i': '#7c7c7c', // Medium Grey
    'j': '#000000', // Deep Black
    't': '#bcbcbc', // Light Grey
    
    // Lava/Fire
    'f1': '#f83800', // Bright Red
    'f2': '#f8b800'  // Bright Yellow
  },

  // Helper to generate a sprite from an array of strings representing rows of pixel values
  createSprite(width, height, pixelRows, colors = this.PALETTE) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    // Clear and draw pixel by pixel
    ctx.clearRect(0, 0, width, height);
    
    const scaleX = width / pixelRows[0].length;
    const scaleY = height / pixelRows.length;
    
    for (let y = 0; y < pixelRows.length; y++) {
      const row = pixelRows[y];
      for (let x = 0; x < row.length; x++) {
        const char = row[x];
        const color = colors[char] || 'transparent';
        if (color !== 'transparent') {
          ctx.fillStyle = color;
          ctx.fillRect(Math.floor(x * scaleX), Math.floor(y * scaleY), Math.ceil(scaleX), Math.ceil(scaleY));
        }
      }
    }
    return canvas;
  },

  create3DCharacterSprite(charType, isBig, animType) {
    const w = isBig ? 128 : 96;
    const h = isBig ? 192 : 128;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    
    if (charType === 'tugce') {
      this.drawTugce3D(ctx, w, h, isBig, animType);
    } else {
      this.drawMario3D(ctx, w, h, isBig, animType);
    }
    return canvas;
  },

  drawTugce3D(ctx, w, h, isBig, animType) {
    ctx.save();
    
    const headX = w / 2;
    const headY = isBig ? h * 0.22 : h * 0.26;
    const headR = isBig ? 28 : 22;
    
    const bodyX = w / 2;
    const bodyY = isBig ? h * 0.52 : h * 0.56;
    const skirtBottomY = isBig ? h * 0.76 : h * 0.80;
    
    const skinColor = '#ffd9be';
    const skinShadow = '#e0a07c';
    const hairColor = '#4a2818'; // Warm chestnut brown matching photo
    const hairShadow = '#22120a';
    const dressColor = '#c92850'; // Pink-red dress matching photo
    const dressShadow = '#7a0030';
    const dressHighlight = '#ff5577';
    
    if (animType === 'dead') {
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI / 2.5);
      ctx.translate(-w / 2, -h / 2);
    }
    
    // 1. Back Hair (longer, loose hair going down to shoulders)
    ctx.fillStyle = hairShadow;
    ctx.beginPath();
    ctx.arc(headX, headY, headR * 1.05, Math.PI, 0); // top arc
    ctx.lineTo(headX + headR * 1.05, headY + headR * 1.3); // right side down
    ctx.quadraticCurveTo(headX, headY + headR * 1.5, headX - headR * 1.05, headY + headR * 1.3); // bottom curve
    ctx.closePath();
    ctx.fill();
    
    // 2. Limbs - Legs
    let legLOffset = -headR * 0.35;
    let legROffset = headR * 0.35;
    let legY1 = skirtBottomY - 5;
    let legY2 = isBig ? h * 0.90 : h * 0.92;
    
    if (animType === 'walk1') {
      legLOffset = -headR * 0.2;
      legROffset = headR * 0.5;
    } else if (animType === 'walk2') {
      legLOffset = -headR * 0.5;
      legROffset = headR * 0.2;
    } else if (animType === 'jump') {
      legY2 -= 8;
    }
    
    const drawLeg = (lx, rx) => {
      const legGrad = ctx.createLinearGradient(lx, legY1, lx, legY2);
      legGrad.addColorStop(0, skinColor);
      legGrad.addColorStop(1, skinShadow);
      ctx.strokeStyle = legGrad;
      ctx.lineWidth = isBig ? 8 : 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, legY1);
      ctx.lineTo(rx, legY2);
      ctx.stroke();
      
      // Red Mary Jane shoes matching dress
      const shoeGrad = ctx.createRadialGradient(rx, legY2, 1, rx, legY2, isBig ? 8 : 6);
      shoeGrad.addColorStop(0, '#cc1133');
      shoeGrad.addColorStop(1, '#7a0020');
      ctx.fillStyle = shoeGrad;
      ctx.beginPath();
      ctx.ellipse(rx, legY2, isBig ? 9 : 7, isBig ? 7 : 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Shoe strap detail
      ctx.strokeStyle = '#5a0015';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(rx, legY2 - 1, isBig ? 5 : 4, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();
      // Shoe highlight
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(rx - 2, legY2 - 2, isBig ? 3 : 2, 0, Math.PI * 2);
      ctx.fill();
    };
    
    drawLeg(headX + legLOffset, headX + legLOffset * 1.2);
    drawLeg(headX + legROffset, headX + legROffset * 1.2);
    
    // 3. Dress
    const skirtTopW = headR * 0.7;
    const skirtBottomW = headR * 1.5;
    
    const dGrad = ctx.createLinearGradient(headX - skirtBottomW, bodyY, headX + skirtBottomW, bodyY);
    dGrad.addColorStop(0, dressShadow);
    dGrad.addColorStop(0.3, dressColor);
    dGrad.addColorStop(0.5, dressHighlight);
    dGrad.addColorStop(0.8, dressColor);
    dGrad.addColorStop(1, dressShadow);
    ctx.fillStyle = dGrad;
    
    ctx.beginPath();
    ctx.moveTo(headX - skirtTopW, headY + headR * 0.8);
    ctx.lineTo(headX + skirtTopW, headY + headR * 0.8);
    ctx.lineTo(headX + skirtBottomW, skirtBottomY - 3);
    
    // Draw ruffled bottom hem (quadratic curves for wavy look)
    const ruffles = 5;
    const skirtW = skirtBottomW * 2;
    const startX = headX + skirtBottomW;
    const endX = headX - skirtBottomW;
    
    for (let i = 0; i < ruffles; i++) {
      const x1 = startX - (skirtW / ruffles) * i;
      const x2 = startX - (skirtW / ruffles) * (i + 1);
      const cpX = (x1 + x2) / 2;
      const cpY = skirtBottomY + 4; // dip down for the ruffle wave
      ctx.quadraticCurveTo(cpX, cpY, x2, skirtBottomY - 3);
    }
    ctx.closePath();
    ctx.fill();
    
    // White lace highlight underneath the ruffles
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(headX - skirtBottomW, skirtBottomY - 2);
    for (let i = 0; i < ruffles; i++) {
      const x1 = endX + (skirtW / ruffles) * i;
      const x2 = endX + (skirtW / ruffles) * (i + 1);
      const cpX = (x1 + x2) / 2;
      const cpY = skirtBottomY + 2;
      ctx.quadraticCurveTo(cpX, cpY, x2, skirtBottomY - 2);
    }
    ctx.lineTo(startX, skirtBottomY + 1);
    for (let i = 0; i < ruffles; i++) {
      const x1 = startX - (skirtW / ruffles) * i;
      const x2 = startX - (skirtW / ruffles) * (i + 1);
      const cpX = (x1 + x2) / 2;
      const cpY = skirtBottomY + 5;
      ctx.quadraticCurveTo(cpX, cpY, x2, skirtBottomY + 1);
    }
    ctx.closePath();
    ctx.fill();
    
    // Reset to dress colors for folds
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = isBig ? 3 : 2;
    for (let f = -1; f <= 1; f += 0.5) {
      if (f === 0) continue;
      ctx.beginPath();
      ctx.moveTo(headX + skirtTopW * f * 0.5, headY + headR * 1.2);
      ctx.lineTo(headX + skirtBottomW * f * 0.8, skirtBottomY - 2);
      ctx.stroke();
    }
    
    // Straps and bows on the shoulders
    const strapL = headX - headR * 0.45;
    const strapR = headX + headR * 0.3;
    const strapW = headR * 0.15;
    const strapY = headY + headR * 0.6;
    const strapH = headR * 0.3;
    
    // Draw straps
    ctx.fillStyle = dressColor;
    ctx.fillRect(strapL, strapY, strapW, strapH);
    ctx.fillRect(strapR, strapY, strapW, strapH);
    
    // Draw 3D Bows (loops, knot, and hanging tails)
    const drawBow3D = (bx, by) => {
      ctx.save();
      ctx.fillStyle = dressColor;
      ctx.strokeStyle = dressShadow;
      ctx.lineWidth = 1.5;
      
      // Loops (left and right)
      ctx.beginPath();
      ctx.ellipse(bx - 4, by - 2, 5, 3, -Math.PI / 6, 0, Math.PI * 2);
      ctx.ellipse(bx + 4, by - 2, 5, 3, Math.PI / 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Hanging tails
      ctx.beginPath();
      ctx.moveTo(bx - 1, by);
      ctx.lineTo(bx - 4, by + 6);
      ctx.lineTo(bx - 2, by + 7);
      ctx.lineTo(bx, by + 2);
      ctx.lineTo(bx + 2, by + 7);
      ctx.lineTo(bx + 4, by + 6);
      ctx.lineTo(bx + 1, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // Central knot (glowing / highlighted circle)
      ctx.fillStyle = dressHighlight;
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      ctx.restore();
    };
    
    drawBow3D(strapL + strapW / 2, strapY + 2);
    drawBow3D(strapR + strapW / 2, strapY + 2);
    
    // 4. Arms
    let armLOffset = -headR * 0.8;
    let armROffset = headR * 0.8;
    let armLY = bodyY;
    let armRY = bodyY;
    
    if (animType === 'walk1') {
      armLY += 10;
      armRY -= 10;
    } else if (animType === 'walk2') {
      armLY -= 10;
      armRY += 10;
    } else if (animType === 'jump') {
      armLY = headY - 15;
      armRY = headY - 15;
      armLOffset = -headR * 1.2;
      armROffset = headR * 1.2;
    }
    
    const drawArm = (ax, ay) => {
      const armGrad = ctx.createLinearGradient(headX, bodyY - 10, ax, ay);
      armGrad.addColorStop(0, skinColor);
      armGrad.addColorStop(1, skinShadow);
      ctx.strokeStyle = armGrad;
      ctx.lineWidth = isBig ? 7 : 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(headX, bodyY - 5);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      
      ctx.fillStyle = skinColor;
      ctx.beginPath();
      ctx.arc(ax, ay, isBig ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    };
    
    drawArm(headX + armLOffset, armLY);
    drawArm(headX + armROffset, armRY);
    
    // 5. Head
    const hGrad = ctx.createRadialGradient(
      headX - headR * 0.2, headY - headR * 0.2, headR * 0.1,
      headX, headY, headR
    );
    hGrad.addColorStop(0, '#ffffff');
    hGrad.addColorStop(0.3, skinColor);
    hGrad.addColorStop(1, skinShadow);
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(headX, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    
    // 6. Hair Front
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(headX, headY, headR, -Math.PI * 1.1, 0.1);
    ctx.fill();
    
    // Face-framing loose hair strands instead of side buns
    ctx.beginPath();
    // Left strand framing the cheek down to the neck
    ctx.moveTo(headX - headR * 0.8, headY - headR * 0.2);
    ctx.quadraticCurveTo(headX - headR * 1.15, headY + headR * 0.4, headX - headR * 0.75, headY + headR * 0.95);
    ctx.quadraticCurveTo(headX - headR * 0.5, headY + headR * 0.4, headX - headR * 0.6, headY);
    ctx.closePath();
    ctx.fill();

    // Right strand framing the cheek down to the neck
    ctx.beginPath();
    ctx.moveTo(headX + headR * 0.8, headY - headR * 0.2);
    ctx.quadraticCurveTo(headX + headR * 1.15, headY + headR * 0.4, headX + headR * 0.75, headY + headR * 0.95);
    ctx.quadraticCurveTo(headX + headR * 0.5, headY + headR * 0.4, headX + headR * 0.6, headY);
    ctx.closePath();
    ctx.fill();
    
    // Bangs
    ctx.beginPath();
    ctx.moveTo(headX - headR, headY - headR * 0.2);
    ctx.quadraticCurveTo(headX - headR * 0.4, headY - headR * 0.4, headX - headR * 0.2, headY);
    ctx.quadraticCurveTo(headX, headY - headR * 0.3, headX + headR * 0.2, headY);
    ctx.quadraticCurveTo(headX + headR * 0.4, headY - headR * 0.4, headX + headR, headY - headR * 0.2);
    ctx.lineTo(headX + headR, headY - headR);
    ctx.lineTo(headX - headR, headY - headR);
    ctx.closePath();
    ctx.fill();
    
    // 7. Headband — wide bandana-style white band matching the reference photo.
    // Soft drop shadow
    ctx.strokeStyle = 'rgba(160, 160, 180, 0.55)';
    ctx.lineWidth = isBig ? 16 : 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(headX, headY, headR * 0.92, -Math.PI * 0.93, -Math.PI * 0.07);
    ctx.stroke();
    // Main wide white band
    ctx.strokeStyle = '#fafafa';
    ctx.lineWidth = isBig ? 14 : 10;
    ctx.beginPath();
    ctx.arc(headX, headY, headR * 0.92, -Math.PI * 0.93, -Math.PI * 0.07);
    ctx.stroke();
    // Subtle bottom edge to give the band depth
    ctx.strokeStyle = 'rgba(220, 220, 230, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(headX, headY, headR * 0.92 + (isBig ? 6 : 4), -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();
    // Soft top highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = isBig ? 3 : 2;
    ctx.beginPath();
    ctx.arc(headX, headY, headR * 0.92 - (isBig ? 4 : 3), -Math.PI * 0.8, -Math.PI * 0.2);
    ctx.stroke();
    
    // Red flower/dot decoration on headband (matching photo)
    const fx = headX - headR * 0.60;
    const fy = headY - headR * 0.68;
    const petalR = isBig ? 3.5 : 2.5;
    ctx.fillStyle = '#cc1133';
    for (let a = 0; a < Math.PI * 2; a += (Math.PI * 2 / 5)) {
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * (petalR * 0.9), fy + Math.sin(a) * (petalR * 0.9), petalR * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Flower center dot
    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.arc(fx, fy, isBig ? 2.5 : 1.8, 0, Math.PI * 2);
    ctx.fill();
    
    // 8. Face Details
    if (animType === 'dead') {
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 2;
      const drawXEye = (cx, cy) => {
        ctx.beginPath();
        ctx.moveTo(cx - 3, cy - 3); ctx.lineTo(cx + 3, cy + 3);
        ctx.moveTo(cx + 3, cy - 3); ctx.lineTo(cx - 3, cy + 3);
        ctx.stroke();
      };
      drawXEye(headX - headR * 0.3, headY);
      drawXEye(headX + headR * 0.3, headY);
      
      ctx.beginPath();
      ctx.arc(headX, headY + headR * 0.4, 4, Math.PI, 0);
      ctx.stroke();
    } else {
      // Big pink baby cheeks
      const blushGradL = ctx.createRadialGradient(
        headX - headR * 0.55, headY + headR * 0.28, 1,
        headX - headR * 0.55, headY + headR * 0.28, headR * 0.32
      );
      blushGradL.addColorStop(0, 'rgba(255, 100, 140, 0.85)');
      blushGradL.addColorStop(1, 'rgba(255, 100, 140, 0)');
      ctx.fillStyle = blushGradL;
      ctx.beginPath();
      ctx.arc(headX - headR * 0.55, headY + headR * 0.28, headR * 0.32, 0, Math.PI*2);
      ctx.fill();

      const blushGradR = ctx.createRadialGradient(
        headX + headR * 0.55, headY + headR * 0.28, 1,
        headX + headR * 0.55, headY + headR * 0.28, headR * 0.32
      );
      blushGradR.addColorStop(0, 'rgba(255, 100, 140, 0.85)');
      blushGradR.addColorStop(1, 'rgba(255, 100, 140, 0)');
      ctx.fillStyle = blushGradR;
      ctx.beginPath();
      ctx.arc(headX + headR * 0.55, headY + headR * 0.28, headR * 0.32, 0, Math.PI*2);
      ctx.fill();
      
      
      // Large expressive eyes — slightly squinted up from the big smile below
      const eyeW = isBig ? 5 : 4;
      const eyeH = isBig ? 9 : 6.5; // shorter vertically — "smiling eyes"

      const draw3DEye = (ex, ey) => {
        // White sclera (oval)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeW * 1.2, eyeH * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        // Dark brown iris
        ctx.fillStyle = '#2c1810';
        ctx.beginPath();
        ctx.ellipse(ex, ey + 0.5, eyeW, eyeH * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        // Black pupil
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(ex, ey + 1, eyeW * 0.55, 0, Math.PI * 2);
        ctx.fill();
        // Large white catchlight (sparkle)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + eyeW * 0.3, ey - eyeH * 0.18, isBig ? 2.5 : 1.8, 0, Math.PI * 2);
        ctx.fill();
        // Secondary catchlight
        ctx.beginPath();
        ctx.arc(ex - eyeW * 0.3, ey + eyeH * 0.2, isBig ? 1.2 : 0.8, 0, Math.PI * 2);
        ctx.fill();
        // Long upper lashes for a feminine, soft look
        ctx.strokeStyle = '#2c1810';
        ctx.lineWidth = isBig ? 1.8 : 1.3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - eyeW * 1.1, ey - eyeH * 0.7);
        ctx.quadraticCurveTo(ex, ey - eyeH * 1.15, ex + eyeW * 1.1, ey - eyeH * 0.7);
        ctx.stroke();
        // Lower-lash hint (cheek-push smile crinkle)
        ctx.strokeStyle = 'rgba(60, 30, 15, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ex - eyeW * 0.9, ey + eyeH * 0.85);
        ctx.quadraticCurveTo(ex, ey + eyeH * 1.05, ex + eyeW * 0.9, ey + eyeH * 0.85);
        ctx.stroke();
      };

      // Eyes positioned a bit closer together and slightly higher — more childlike proportions
      draw3DEye(headX - headR * 0.26, headY - headR * 0.08);
      draw3DEye(headX + headR * 0.26, headY - headR * 0.08);

      // Tiny rounded button nose
      ctx.fillStyle = 'rgba(220, 130, 130, 0.55)';
      ctx.beginPath();
      ctx.ellipse(headX, headY + headR * 0.10, headR * 0.07, headR * 0.05, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wide laughing open-mouth smile with visible top teeth row
      const mx = headX;
      const my = headY + headR * 0.34;
      const mw = headR * 0.42;
      const mh = headR * 0.30;

      // Lip outline / mouth shape (smile arc)
      ctx.fillStyle = '#7a1430';
      ctx.beginPath();
      ctx.moveTo(mx - mw, my - mh * 0.15);
      ctx.quadraticCurveTo(mx, my - mh * 0.55, mx + mw, my - mh * 0.15);
      ctx.quadraticCurveTo(mx, my + mh * 1.3, mx - mw, my - mh * 0.15);
      ctx.closePath();
      ctx.fill();

      // Dark mouth interior
      ctx.fillStyle = '#3a0010';
      ctx.beginPath();
      ctx.moveTo(mx - mw * 0.85, my - mh * 0.05);
      ctx.quadraticCurveTo(mx, my - mh * 0.4, mx + mw * 0.85, my - mh * 0.05);
      ctx.quadraticCurveTo(mx, my + mh * 1.05, mx - mw * 0.85, my - mh * 0.05);
      ctx.closePath();
      ctx.fill();

      // White top teeth row (4 teeth segmented)
      ctx.fillStyle = '#fff8e8';
      const teethTop = my - mh * 0.18;
      const teethH = mh * 0.45;
      const teethL = mx - mw * 0.7;
      const teethW = mw * 1.4;
      ctx.beginPath();
      ctx.moveTo(teethL, teethTop);
      ctx.lineTo(teethL + teethW, teethTop);
      ctx.lineTo(teethL + teethW * 0.93, teethTop + teethH);
      ctx.quadraticCurveTo(mx, teethTop + teethH * 1.1, teethL + teethW * 0.07, teethTop + teethH);
      ctx.closePath();
      ctx.fill();
      // Subtle tooth gap lines
      ctx.strokeStyle = 'rgba(180, 160, 130, 0.55)';
      ctx.lineWidth = 0.7;
      for (let i = 1; i < 4; i++) {
        const tx = teethL + (teethW / 4) * i;
        ctx.beginPath();
        ctx.moveTo(tx, teethTop + 0.5);
        ctx.lineTo(tx, teethTop + teethH * 0.9);
        ctx.stroke();
      }

      // Pink tongue tip peeking at the bottom
      ctx.fillStyle = '#ff7a92';
      ctx.beginPath();
      ctx.ellipse(mx, my + mh * 0.55, mw * 0.45, mh * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // Lip highlight stroke
      ctx.strokeStyle = '#5a0020';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(mx - mw, my - mh * 0.15);
      ctx.quadraticCurveTo(mx, my - mh * 0.55, mx + mw, my - mh * 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mx - mw, my - mh * 0.15);
      ctx.quadraticCurveTo(mx, my + mh * 1.3, mx + mw, my - mh * 0.15);
      ctx.stroke();
    }
    
    ctx.restore();
  },

  drawMario3D(ctx, w, h, isBig, animType) {
    ctx.save();
    
    const headX = w / 2;
    const headY = isBig ? h * 0.24 : h * 0.28;
    const headR = isBig ? 24 : 18;
    
    const bodyX = w / 2;
    const bodyY = isBig ? h * 0.54 : h * 0.60;
    const bodyBottomY = isBig ? h * 0.74 : h * 0.78;
    
    const skinColor = '#ffd3a8';
    const skinShadow = '#df9368';
    const shirtColor = '#ff2020';
    const shirtShadow = '#990000';
    const overallsColor = '#0d47a1';
    const overallsShadow = '#0a2171';
    const overallsHighlight = '#29b6f6';
    
    if (animType === 'dead') {
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI / 2.5);
      ctx.translate(-w / 2, -h / 2);
    }
    
    // 1. Hair Back
    ctx.fillStyle = '#3e2723';
    ctx.beginPath();
    ctx.arc(headX - headR * 0.2, headY + headR * 0.2, headR * 1.05, 0, Math.PI * 2);
    ctx.fill();
    
    // 2. Legs
    let legLOffset = -headR * 0.35;
    let legROffset = headR * 0.35;
    let legY1 = bodyBottomY - 5;
    let legY2 = isBig ? h * 0.90 : h * 0.92;
    
    if (animType === 'walk1') {
      legLOffset = -headR * 0.2;
      legROffset = headR * 0.5;
    } else if (animType === 'walk2') {
      legLOffset = -headR * 0.5;
      legROffset = headR * 0.2;
    } else if (animType === 'jump') {
      legY2 -= 8;
    }
    
    const drawLeg = (lx, rx) => {
      const legGrad = ctx.createLinearGradient(lx, legY1, lx, legY2);
      legGrad.addColorStop(0, overallsColor);
      legGrad.addColorStop(1, overallsShadow);
      ctx.strokeStyle = legGrad;
      ctx.lineWidth = isBig ? 12 : 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, legY1);
      ctx.lineTo(rx, legY2);
      ctx.stroke();
      
      ctx.fillStyle = '#4e342e';
      ctx.beginPath();
      ctx.arc(rx, legY2, isBig ? 9 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(rx - 2, legY2 - 2, isBig ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    };
    
    drawLeg(headX + legLOffset, headX + legLOffset * 1.2);
    drawLeg(headX + legROffset, headX + legROffset * 1.2);
    
    // 3. Arms
    let armLOffset = -headR * 0.8;
    let armROffset = headR * 0.8;
    let armLY = bodyY;
    let armRY = bodyY;
    
    if (animType === 'walk1') {
      armLY += 10;
      armRY -= 10;
    } else if (animType === 'walk2') {
      armLY -= 10;
      armRY += 10;
    } else if (animType === 'jump') {
      armLY = headY - 15;
      armRY = headY - 15;
      armLOffset = -headR * 1.2;
      armROffset = headR * 1.2;
    }
    
    const drawArm = (ax, ay) => {
      const sleeveGrad = ctx.createLinearGradient(headX, bodyY - 10, ax, ay);
      sleeveGrad.addColorStop(0, shirtColor);
      sleeveGrad.addColorStop(1, shirtShadow);
      ctx.strokeStyle = sleeveGrad;
      ctx.lineWidth = isBig ? 8 : 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(headX, bodyY - 5);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ax, ay, isBig ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };
    
    drawArm(headX + armLOffset, armLY);
    drawArm(headX + armROffset, armRY);
    
    // 4. Overalls
    const oGrad = ctx.createLinearGradient(headX - headR * 0.7, bodyY, headX + headR * 0.7, bodyY);
    oGrad.addColorStop(0, overallsShadow);
    oGrad.addColorStop(0.4, overallsColor);
    oGrad.addColorStop(0.6, overallsHighlight);
    oGrad.addColorStop(1, overallsShadow);
    ctx.fillStyle = oGrad;
    
    ctx.beginPath();
    ctx.moveTo(headX - headR * 0.5, headY + headR * 0.8);
    ctx.lineTo(headX + headR * 0.5, headY + headR * 0.8);
    ctx.lineTo(headX + headR * 0.7, bodyBottomY);
    ctx.lineTo(headX - headR * 0.7, bodyBottomY);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = overallsColor;
    ctx.fillRect(headX - headR * 0.45, headY + headR * 0.6, headR * 0.22, headR * 0.3);
    ctx.fillRect(headX + headR * 0.23, headY + headR * 0.6, headR * 0.22, headR * 0.3);
    
    const drawButton = (bx, by) => {
      const bGrad = ctx.createRadialGradient(bx - 1, by - 1, 0.5, bx, by, isBig ? 3.5 : 2.5);
      bGrad.addColorStop(0, '#ffff80');
      bGrad.addColorStop(0.7, '#ffc107');
      bGrad.addColorStop(1, '#ff8f00');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(bx, by, isBig ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    };
    drawButton(headX - headR * 0.34, headY + headR * 0.95);
    drawButton(headX + headR * 0.34, headY + headR * 0.95);
    
    // 5. Head skin
    const hGrad = ctx.createRadialGradient(
      headX - headR * 0.2, headY - headR * 0.2, headR * 0.1,
      headX, headY, headR
    );
    hGrad.addColorStop(0, '#ffffff');
    hGrad.addColorStop(0.3, skinColor);
    hGrad.addColorStop(1, skinShadow);
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(headX, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    
    // 6. Hair
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(headX - headR * 1.02, headY - headR * 0.1, headR * 0.2, headR * 0.5);
    ctx.fillRect(headX + headR * 0.82, headY - headR * 0.1, headR * 0.2, headR * 0.5);
    
    // 7. Cap
    const cGrad = ctx.createLinearGradient(headX, headY - headR, headX, headY - headR * 0.2);
    cGrad.addColorStop(0, '#ff5555');
    cGrad.addColorStop(0.6, shirtColor);
    cGrad.addColorStop(1, shirtShadow);
    ctx.fillStyle = cGrad;
    
    ctx.beginPath();
    ctx.arc(headX, headY - headR * 0.2, headR * 0.95, -Math.PI * 1.05, 0.05);
    ctx.fill();
    
    ctx.fillStyle = shirtColor;
    ctx.beginPath();
    ctx.ellipse(headX + headR * 0.2, headY - headR * 0.2, headR * 0.85, headR * 0.22, 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    const embX = headX - headR * 0.15;
    const embY = headY - headR * 0.65;
    const embR = headR * 0.3;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(embX, embY, embR, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = shirtColor;
    ctx.font = `bold ${isBig ? 12 : 9}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('M', embX, embY + 0.5);
    
    // 8. Eyes
    if (animType === 'dead') {
      ctx.strokeStyle = '#222222';
      ctx.lineWidth = 2;
      const drawXEye = (cx, cy) => {
        ctx.beginPath();
        ctx.moveTo(cx - 3, cy - 3); ctx.lineTo(cx + 3, cy + 3);
        ctx.moveTo(cx + 3, cy - 3); ctx.lineTo(cx - 3, cy + 3);
        ctx.stroke();
      };
      drawXEye(headX - headR * 0.2, headY);
      drawXEye(headX + headR * 0.35, headY);
    } else {
      ctx.fillStyle = '#0d47a1';
      const eyeW = isBig ? 3.5 : 2.5;
      const eyeH = isBig ? 7.5 : 5.5;
      const draw3DEye = (ex, ey) => {
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeW, eyeH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeW * 0.5, eyeH * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + 0.8, ey - 1.5, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0d47a1';
      };
      draw3DEye(headX - headR * 0.25, headY - 1);
      draw3DEye(headX + headR * 0.25, headY - 1);
    }
    
    // 9. Nose
    const noseX = headX + headR * 0.1;
    const noseY = headY + headR * 0.12;
    const noseR = headR * 0.35;
    const nGrad = ctx.createRadialGradient(
      noseX - noseR * 0.2, noseY - noseR * 0.2, noseR * 0.1,
      noseX, noseY, noseR
    );
    nGrad.addColorStop(0, '#ffffff');
    nGrad.addColorStop(0.3, skinColor);
    nGrad.addColorStop(1, skinShadow);
    ctx.fillStyle = nGrad;
    ctx.beginPath();
    ctx.arc(noseX, noseY, noseR, 0, Math.PI * 2);
    ctx.fill();
    
    // 10. Mustache
    ctx.fillStyle = '#2d1b0a';
    ctx.beginPath();
    ctx.ellipse(headX + headR * 0.1, headY + headR * 0.36, headR * 0.55, headR * 0.16, 0.05, 0, Math.PI * 2);
    ctx.fill();
    
    // 11. Smile
    if (animType !== 'dead') {
      ctx.strokeStyle = '#2d1b0a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(headX, headY + headR * 0.3, headR * 0.25, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
    
    ctx.restore();
  },

  create3DFireballSprite(isHeart) {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 32, 32);
    
    if (isHeart) {
      // Glow Outer Ring (Pink/Red)
      const glowGrad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
      glowGrad.addColorStop(0, 'rgba(255, 105, 180, 1)');
      glowGrad.addColorStop(0.5, 'rgba(255, 20, 147, 0.5)');
      glowGrad.addColorStop(1, 'rgba(255, 20, 147, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(16, 16, 16, 0, Math.PI * 2);
      ctx.fill();
      
      // Volumetric Core (White to Pink to Deep Red)
      const coreGrad = ctx.createRadialGradient(12, 12, 1, 16, 16, 8);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.3, '#ff69b4');
      coreGrad.addColorStop(0.7, '#e91e63');
      coreGrad.addColorStop(1, '#880e4f');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(16, 16, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const glowGrad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
      glowGrad.addColorStop(0, 'rgba(255, 200, 50, 1)');
      glowGrad.addColorStop(0.4, 'rgba(255, 69, 0, 0.5)');
      glowGrad.addColorStop(1, 'rgba(255, 69, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(16, 16, 16, 0, Math.PI * 2);
      ctx.fill();
      
      const coreGrad = ctx.createRadialGradient(12, 12, 1, 16, 16, 8);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.3, '#ffeb3b');
      coreGrad.addColorStop(0.7, '#ff5722');
      coreGrad.addColorStop(1, '#d84315');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(16, 16, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    
    return canvas;
  },

  createVectorCloud() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 96);
    
    const grad = ctx.createLinearGradient(0, 10, 0, 86);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.7, '#f0f4f8');
    grad.addColorStop(1, '#d0dbe5');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(60, 60, 24, 0, Math.PI * 2);
    ctx.arc(100, 44, 34, 0, Math.PI * 2);
    ctx.arc(150, 48, 28, 0, Math.PI * 2);
    ctx.arc(190, 62, 20, 0, Math.PI * 2);
    ctx.rect(60, 48, 130, 36);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(60, 56, 20, 0, Math.PI * 2);
    ctx.arc(100, 38, 30, 0, Math.PI * 2);
    ctx.arc(150, 44, 24, 0, Math.PI * 2);
    ctx.arc(190, 58, 16, 0, Math.PI * 2);
    ctx.rect(60, 48, 130, 20);
    ctx.closePath();
    ctx.fill();
    
    return canvas;
  },

  createVectorMountain() {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 192, 96);
    
    const grad = ctx.createLinearGradient(0, 0, 0, 96);
    grad.addColorStop(0, '#81c784');
    grad.addColorStop(1, '#2e7d32');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(96, 8);
    ctx.lineTo(16, 96);
    ctx.lineTo(96, 96);
    ctx.closePath();
    ctx.fill();
    
    const shadowGrad = ctx.createLinearGradient(0, 0, 0, 96);
    shadowGrad.addColorStop(0, '#388e3c');
    shadowGrad.addColorStop(1, '#1b5e20');
    
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.moveTo(96, 8);
    ctx.lineTo(96, 96);
    ctx.lineTo(176, 96);
    ctx.closePath();
    ctx.fill();
    
    ctx.strokeStyle = '#a5d6a7';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(96, 8);
    ctx.lineTo(48, 62);
    ctx.stroke();
    
    return canvas;
  },

  createVectorBush() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 128, 64);
    
    const grad = ctx.createLinearGradient(0, 10, 0, 64);
    grad.addColorStop(0, '#66bb6a');
    grad.addColorStop(1, '#1b5e20');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(32, 44, 18, 0, Math.PI * 2);
    ctx.arc(64, 32, 26, 0, Math.PI * 2);
    ctx.arc(96, 44, 18, 0, Math.PI * 2);
    ctx.rect(32, 32, 64, 32);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#81c784';
    ctx.beginPath();
    ctx.arc(32, 40, 14, 0, Math.PI * 2);
    ctx.arc(64, 28, 22, 0, Math.PI * 2);
    ctx.arc(96, 40, 14, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    
    return canvas;
  },  drawGround3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    // Base dirt gradient
    const dirtGrad = ctx.createLinearGradient(0, 0, 0, h);
    dirtGrad.addColorStop(0, '#8d6e63');
    dirtGrad.addColorStop(1, '#4e342e');
    ctx.fillStyle = dirtGrad;
    ctx.fillRect(0, 0, w, h);

    // Pebbles in dirt (subtle texture)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(w * 0.15, h * 0.45, w * 0.1, h * 0.08);
    ctx.fillRect(w * 0.7, h * 0.6, w * 0.12, h * 0.06);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(w * 0.15 - 2, h * 0.45 - 2, w * 0.1, h * 0.08);
    ctx.fillRect(w * 0.7 - 2, h * 0.6 - 2, w * 0.12, h * 0.06);

    // Green grass cap
    const grassGrad = ctx.createLinearGradient(0, 0, 0, h * 0.35);
    grassGrad.addColorStop(0, '#a5d6a7');
    grassGrad.addColorStop(0.3, '#4caf50');
    grassGrad.addColorStop(1, '#1b5e20');
    ctx.fillStyle = grassGrad;
    
    // Draw wavy/bladed grass shape
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.25);
    // Wave points
    for (let x = w; x >= 0; x -= w / 8) {
      const cy = h * 0.22 + (x % 3 === 0 ? h * 0.08 : -h * 0.04);
      ctx.lineTo(x, cy);
    }
    ctx.closePath();
    ctx.fill();

    // 3D bevel / borders
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.strokeRect(0, 0, w, h);
  },

  drawDirt3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    // Base dirt gradient
    const dirtGrad = ctx.createLinearGradient(0, 0, 0, h);
    dirtGrad.addColorStop(0, '#8d6e63');
    dirtGrad.addColorStop(1, '#4e342e');
    ctx.fillStyle = dirtGrad;
    ctx.fillRect(0, 0, w, h);

    // Pebble shapes
    const drawPebble = (cx, cy, rx, ry) => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.ellipse(cx + 2, cy + 2, rx, ry, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6d4c41';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.ellipse(cx - 1, cy - 1, rx * 0.6, ry * 0.6, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
    };
    drawPebble(w * 0.25, h * 0.3, w * 0.12, w * 0.08);
    drawPebble(w * 0.75, h * 0.4, w * 0.08, w * 0.12);
    drawPebble(w * 0.45, h * 0.75, w * 0.15, w * 0.09);

    // Bevel
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.strokeRect(0, 0, w, h);
  },

  drawBrick3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    // Brick red/brown background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#d84315');
    bgGrad.addColorStop(1, '#5d4037');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Draw the grout lines (NES brick layout)
    ctx.strokeStyle = '#260d00';
    ctx.lineWidth = 4;
    
    // Horizontal grout lines
    const h1 = h * 0.33;
    const h2 = h * 0.66;
    ctx.beginPath();
    ctx.moveTo(0, h1); ctx.lineTo(w, h1);
    ctx.moveTo(0, h2); ctx.lineTo(w, h2);
    // Vertical grout lines
    // Row 1: vertical line in center
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h1);
    // Row 2: vertical lines at 1/4 and 3/4
    ctx.moveTo(w / 4, h1); ctx.lineTo(w / 4, h2);
    ctx.moveTo(3 * w / 4, h1); ctx.lineTo(3 * w / 4, h2);
    // Row 3: vertical line in center
    ctx.moveTo(w / 2, h2); ctx.lineTo(w / 2, h);
    ctx.stroke();

    // 3D brick highlights & bevels
    const drawBevel = (bx, by, bw, bh) => {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; // light highlight (top/left)
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + bw - 2, by + 2);
      ctx.lineTo(bx + 2, by + 2);
      ctx.lineTo(bx + 2, by + bh - 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)'; // dark shadow (bottom/right)
      ctx.beginPath();
      ctx.moveTo(bx + bw - 2, by + 2);
      ctx.lineTo(bx + bw - 2, by + bh - 2);
      ctx.lineTo(bx + 2, by + bh - 2);
      ctx.stroke();
    };

    drawBevel(0, 0, w / 2, h1);
    drawBevel(w / 2, 0, w / 2, h1);
    drawBevel(0, h1, w / 4, h2 - h1);
    drawBevel(w / 4, h1, w / 2, h2 - h1);
    drawBevel(3 * w / 4, h1, w / 4, h2 - h1);
    drawBevel(0, h2, w / 2, h - h2);
    drawBevel(w / 2, h2, w / 2, h - h2);

    // Outer border shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  },

  drawQuestion3D(ctx, w, h, frameNum) {
    ctx.clearRect(0, 0, w, h);
    
    // Rich shiny gold gradient
    const goldGrad = ctx.createLinearGradient(0, 0, w, h);
    if (frameNum === 1) {
      goldGrad.addColorStop(0, '#ffe082');
      goldGrad.addColorStop(0.5, '#ffb300');
      goldGrad.addColorStop(1, '#ff6f00');
    } else {
      goldGrad.addColorStop(0, '#fff9c4');
      goldGrad.addColorStop(0.5, '#ffe082');
      goldGrad.addColorStop(1, '#ffa000');
    }
    ctx.fillStyle = goldGrad;
    ctx.fillRect(0, 0, w, h);

    // Bevel highlights & shadows
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w - 3, 3);
    ctx.lineTo(3, 3);
    ctx.lineTo(3, h - 3);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.moveTo(w - 3, 3);
    ctx.lineTo(w - 3, h - 3);
    ctx.lineTo(3, h - 3);
    ctx.stroke();

    // Four corner steel rivets
    const drawRivet = (rx, ry) => {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.arc(rx + 1, ry + 1, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b0bec5';
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(rx - 0.7, ry - 0.7, 0.8, 0, Math.PI * 2);
      ctx.fill();
    };
    drawRivet(10, 10);
    drawRivet(w - 10, 10);
    drawRivet(10, h - 10);
    drawRivet(w - 10, h - 10);

    // Shiny sheen (glossy highlight)
    const sheenGrad = ctx.createLinearGradient(0, 0, w, h);
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.45)');
    sheenGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(0, 0, w, h);

    // Clean vector '?' with drop shadow
    ctx.font = `bold ${Math.floor(w * 0.48)}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Shadow
    ctx.fillStyle = '#8d6e63';
    ctx.fillText('?', w / 2 + 2, h / 2 + 2);
    // Question text
    ctx.fillStyle = '#3e2723';
    ctx.fillText('?', w / 2, h / 2);

    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  },

  drawQuestionEmpty3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    // Dull brown-gray block
    const dullGrad = ctx.createLinearGradient(0, 0, w, h);
    dullGrad.addColorStop(0, '#a1887f');
    dullGrad.addColorStop(1, '#4e342e');
    ctx.fillStyle = dullGrad;
    ctx.fillRect(0, 0, w, h);

    // Bevel highlights & shadows
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w - 3, 3);
    ctx.lineTo(3, 3);
    ctx.lineTo(3, h - 3);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.moveTo(w - 3, 3);
    ctx.lineTo(w - 3, h - 3);
    ctx.lineTo(3, h - 3);
    ctx.stroke();

    // Rivets
    const drawRivet = (rx, ry) => {
      ctx.fillStyle = '#2d1510';
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    };
    drawRivet(10, 10);
    drawRivet(w - 10, 10);
    drawRivet(10, h - 10);
    drawRivet(w - 10, h - 10);

    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  },

  drawSolid3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    // Steel gray linear gradient
    const metalGrad = ctx.createLinearGradient(0, 0, w, h);
    metalGrad.addColorStop(0, '#cfd8dc');
    metalGrad.addColorStop(0.5, '#78909c');
    metalGrad.addColorStop(1, '#37474f');
    ctx.fillStyle = metalGrad;
    ctx.fillRect(0, 0, w, h);

    // Inset border
    ctx.strokeStyle = '#263238';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    // Bevel highlights & shadows
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w - 3, 3);
    ctx.lineTo(3, 3);
    ctx.lineTo(3, h - 3);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.moveTo(w - 3, 3);
    ctx.lineTo(w - 3, h - 3);
    ctx.lineTo(3, h - 3);
    ctx.stroke();

    // Rivets
    const drawRivet = (rx, ry) => {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.arc(rx + 1, ry + 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b0bec5';
      ctx.beginPath();
      ctx.arc(rx, ry, 2, 0, Math.PI * 2);
      ctx.fill();
    };
    drawRivet(10, 10);
    drawRivet(w - 10, 10);
    drawRivet(10, h - 10);
    drawRivet(w - 10, h - 10);

    // Glossy diagonal sheen
    const sheenGrad = ctx.createLinearGradient(0, 0, w, h);
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.35)');
    sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  },

  drawPipe3D(ctx, w, h, part) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    
    // Continuous gradient across the 2-tile pipe width
    let grad;
    if (part === 'tl' || part === 'sl') {
      grad = ctx.createLinearGradient(0, 0, 2 * w, 0);
    } else {
      grad = ctx.createLinearGradient(-w, 0, w, 0);
    }
    
    // Shading stops (left to right of 2-tile width)
    grad.addColorStop(0, '#1b5e20');       // left edge shadow
    grad.addColorStop(0.12, '#388e3c');    // transitioning
    grad.addColorStop(0.25, '#c8e6c9');    // bright cylindrical highlight
    grad.addColorStop(0.4, '#4caf50');     // green body
    grad.addColorStop(0.7, '#2e7d32');     // shading to right
    grad.addColorStop(0.9, '#1b5e20');     // darker right side
    grad.addColorStop(1, '#0d3c0a');       // right edge shadow

    ctx.fillStyle = grad;

    if (part === 'tl') {
      // Top-Left Lip (slightly wider at top, height is 85% of tile, leaving bottom shadow)
      ctx.fillRect(0, 0, w, h);
      
      // Highlight on top rim
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(0, 0, w, 4);
      
      // Bottom lip bevel
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, h - 4, w, 4);

      // Outer outline
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, w, h);
    } 
    else if (part === 'tr') {
      // Top-Right Lip
      ctx.fillRect(0, 0, w, h);
      
      // Highlight on top rim
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(0, 0, w, 4);
      
      // Bottom lip bevel
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, h - 4, w, 4);

      // Outer outline
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, w, h);
    } 
    else if (part === 'sl') {
      // Shaft Left (indented by 4px from left edge)
      const indent = 4;
      ctx.fillRect(indent, 0, w - indent, h);

      // Dark shadow at the top (cast by the lip above)
      const shadowGrad = ctx.createLinearGradient(0, 0, 0, 8);
      shadowGrad.addColorStop(0, 'rgba(0,0,0,0.6)');
      shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(indent, 0, w - indent, 8);

      // Shaft left outline
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(indent, 0);
      ctx.lineTo(indent, h);
      ctx.stroke();
    } 
    else if (part === 'sr') {
      // Shaft Right (indented by 4px from right edge)
      const indent = 4;
      ctx.fillRect(0, 0, w - indent, h);

      // Dark shadow at the top
      const shadowGrad = ctx.createLinearGradient(0, 0, 0, 8);
      shadowGrad.addColorStop(0, 'rgba(0,0,0,0.6)');
      shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(0, 0, w - indent, 8);

      // Shaft right outline
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w - indent, 0);
      ctx.lineTo(w - indent, h);
      ctx.stroke();
    }
    
    ctx.restore();
  },

  drawCastle3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    // Dark grey brick pattern
    const stoneGrad = ctx.createLinearGradient(0, 0, 0, h);
    stoneGrad.addColorStop(0, '#505050');
    stoneGrad.addColorStop(1, '#2c2c2c');
    ctx.fillStyle = stoneGrad;
    ctx.fillRect(0, 0, w, h);

    // Grout lines
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 4;
    
    const h1 = h * 0.33;
    const h2 = h * 0.66;
    ctx.beginPath();
    ctx.moveTo(0, h1); ctx.lineTo(w, h1);
    ctx.moveTo(0, h2); ctx.lineTo(w, h2);
    
    // Vertical cuts
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h1);
    ctx.moveTo(w / 4, h1); ctx.lineTo(w / 4, h2);
    ctx.moveTo(3 * w / 4, h1); ctx.lineTo(3 * w / 4, h2);
    ctx.moveTo(w / 2, h2); ctx.lineTo(w / 2, h);
    ctx.stroke();

    // 3D stone bevels
    const drawStoneBevel = (bx, by, bw, bh) => {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + bw - 2, by + 2);
      ctx.lineTo(bx + 2, by + 2);
      ctx.lineTo(bx + 2, by + bh - 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.moveTo(bx + bw - 2, by + 2);
      ctx.lineTo(bx + bw - 2, by + bh - 2);
      ctx.lineTo(bx + 2, by + bh - 2);
      ctx.stroke();
    };

    drawStoneBevel(0, 0, w / 2, h1);
    drawStoneBevel(w / 2, 0, w / 2, h1);
    drawStoneBevel(0, h1, w / 4, h2 - h1);
    drawStoneBevel(w / 4, h1, w / 2, h2 - h1);
    drawStoneBevel(3 * w / 4, h1, w / 4, h2 - h1);
    drawStoneBevel(0, h2, w / 2, h - h2);
    drawStoneBevel(w / 2, h2, w / 2, h - h2);

    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  },

  drawLava3D(ctx, w, h, frameNum) {
    ctx.clearRect(0, 0, w, h);
    // Base hot lava gradient
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, '#ff3d00'); // red-orange
    baseGrad.addColorStop(0.6, '#ff9100'); // orange
    baseGrad.addColorStop(1, '#e65100'); // deep dark red
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Draw hot magma currents/waves
    ctx.fillStyle = '#ffea00'; // glowing yellow current
    const shift = (frameNum === 1) ? 0 : w / 2;
    
    ctx.beginPath();
    ctx.moveTo(0, h * 0.2);
    ctx.bezierCurveTo(w * 0.25, h * 0.1 + (shift ? 4 : -4), w * 0.75, h * 0.3 - (shift ? 4 : -4), w, h * 0.2);
    ctx.lineTo(w, h * 0.45);
    ctx.bezierCurveTo(w * 0.75, h * 0.5 + (shift ? -4 : 4), w * 0.25, h * 0.35 - (shift ? -4 : 4), 0, h * 0.45);
    ctx.closePath();
    ctx.fill();

    // Hot bubbles popping
    ctx.fillStyle = '#ff3d00';
    ctx.beginPath();
    ctx.arc(w * 0.3 + (shift ? 8 : 0), h * 0.7, 4, 0, Math.PI * 2);
    ctx.arc(w * 0.7 - (shift ? 8 : 0), h * 0.8, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.arc(w * 0.3 + (shift ? 8 : 0) - 1, h * 0.7 - 1, 1.5, 0, Math.PI * 2);
    ctx.fill();
  },

  drawCloudTile3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    
    // Fluffy semi-transparent cloud block
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.7, '#e3f2fd');
    grad.addColorStop(1, '#bbdefb');
    
    ctx.fillStyle = grad;
    
    // Draw bubble shapes inside the tile
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.6, w * 0.25, 0, Math.PI * 2);
    ctx.arc(w * 0.5, h * 0.45, w * 0.32, 0, Math.PI * 2);
    ctx.arc(w * 0.72, h * 0.6, w * 0.24, 0, Math.PI * 2);
    ctx.rect(w * 0.1, h * 0.45, w * 0.8, h * 0.45);
    ctx.closePath();
    ctx.fill();

    // Highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.56, w * 0.2, 0, Math.PI * 2);
    ctx.arc(w * 0.5, h * 0.4, w * 0.26, 0, Math.PI * 2);
    ctx.arc(w * 0.72, h * 0.56, w * 0.18, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();

    // Cute soft blue shadow face at bottom
    ctx.strokeStyle = '#90caf9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, w * 0.1, 0, Math.PI);
    ctx.stroke();
    
    ctx.fillStyle = '#90caf9';
    ctx.beginPath();
    ctx.arc(w * 0.35, h * 0.48, 2.5, 0, Math.PI*2);
    ctx.arc(w * 0.65, h * 0.48, 2.5, 0, Math.PI*2);
    ctx.fill();
  },

  drawMushroom3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    
    const capX = w / 2;
    const capY = h * 0.45;
    const capR = w * 0.42;

    // Stalk (Stem)
    const stalkW = w * 0.38;
    const stalkH = h * 0.45;
    const stalkX = w / 2 - stalkW / 2;
    const stalkY = h * 0.5;

    const stalkGrad = ctx.createLinearGradient(stalkX, stalkY, stalkX + stalkW, stalkY);
    stalkGrad.addColorStop(0, '#fff9c4');
    stalkGrad.addColorStop(0.5, '#ffffff');
    stalkGrad.addColorStop(1, '#e0e0e0');
    ctx.fillStyle = stalkGrad;
    
    // Draw rounded stem
    ctx.beginPath();
    ctx.roundRect(stalkX, stalkY, stalkW, stalkH, 10);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Eyes on stem
    ctx.fillStyle = '#000';
    ctx.fillRect(w / 2 - 5, h * 0.65, 2.5, 8);
    ctx.fillRect(w / 2 + 2, h * 0.65, 2.5, 8);

    // Red Cap (Radial gradient for volume)
    const capGrad = ctx.createRadialGradient(capX - capR * 0.2, capY - capR * 0.2, capR * 0.1, capX, capY, capR);
    capGrad.addColorStop(0, '#ff5252');
    capGrad.addColorStop(0.4, '#ff1744');
    capGrad.addColorStop(1, '#b71c1c');
    
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.arc(capX, capY, capR, Math.PI, 0);
    // Flat bottom curve
    ctx.quadraticCurveTo(w / 2, h * 0.55, w / 2 - capR, capY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White Spots (volumetric circles)
    const drawSpot = (sx, sy, sr) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    };
    drawSpot(w / 2, h * 0.24, 7);
    drawSpot(w / 2 - 14, h * 0.38, 5.5);
    drawSpot(w / 2 + 14, h * 0.38, 5.5);
  },

  drawFlower3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    
    const cx = w / 2;
    const cy = h * 0.4;

    // Green Stem and Leaves
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, h * 0.85);
    ctx.stroke();

    // Leaf shapes
    ctx.fillStyle = '#4caf50';
    ctx.strokeStyle = '#1b5e20';
    ctx.lineWidth = 2;
    // Left leaf
    ctx.beginPath();
    ctx.ellipse(cx - 10, h * 0.7, 10, 5, -Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Right leaf
    ctx.beginPath();
    ctx.ellipse(cx + 10, h * 0.7, 10, 5, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draw red/orange outer petals (Layered circle petals)
    const petalR = w * 0.35;
    const petGrad = ctx.createRadialGradient(cx, cy, petalR * 0.2, cx, cy, petalR);
    petGrad.addColorStop(0, '#ff9100');
    petGrad.addColorStop(0.7, '#ff3d00');
    petGrad.addColorStop(1, '#dd2c00');
    ctx.fillStyle = petGrad;
    
    ctx.beginPath();
    ctx.ellipse(cx, cy, petalR, petalR * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Yellow inner ring
    const innerGrad = ctx.createLinearGradient(cx - 12, cy - 12, cx + 12, cy + 12);
    innerGrad.addColorStop(0, '#ffeb3b');
    innerGrad.addColorStop(1, '#f57f17');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White core face
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes on core
    ctx.fillStyle = '#000';
    ctx.fillRect(cx - 3, cy - 3, 2, 6);
    ctx.fillRect(cx + 1, cy - 3, 2, 6);
  },

  drawStar3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    
    const cx = w / 2;
    const cy = h / 2 - 2;
    const spikes = 5;
    const outerR = w * 0.44;
    const innerR = w * 0.18;

    // Get vertices
    let rot = Math.PI / 2 * 3;
    let step = Math.PI / spikes;
    let points = [];

    for (let i = 0; i < spikes; i++) {
      let x = cx + Math.cos(rot) * outerR;
      let y = cy + Math.sin(rot) * outerR;
      points.push({ x, y, type: 'outer' });
      rot += step;

      x = cx + Math.cos(rot) * innerR;
      y = cy + Math.sin(rot) * innerR;
      points.push({ x, y, type: 'inner' });
      rot += step;
    }

    // Color tones
    const colorLight = '#ffeb3b';
    const colorDark = '#f57f17';
    
    // Draw 10 beveled triangles radiating from center
    for (let i = 0; i < 10; i++) {
      const p1 = points[i];
      const p2 = points[(i + 1) % 10];
      
      // alternate light and dark faces
      ctx.fillStyle = (i % 2 === 0) ? colorLight : colorDark;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.closePath();
      ctx.fill();
    }

    // Black stroke around the outer path of the star
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < 10; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.closePath();
    ctx.stroke();

    // Cute vertical black eyes with white highlight
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(cx - 5, cy + 2, 2.5, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 5, cy + 2, 2.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 5, cy + 0.5, 0.8, 0, Math.PI*2);
    ctx.arc(cx + 5, cy + 0.5, 0.8, 0, Math.PI*2);
    ctx.fill();

    ctx.restore();
  },

  drawCoin3D(ctx, w, h, frameNum) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    
    let widthScale = 1.0;
    if (frameNum === 2) widthScale = 0.6;
    else if (frameNum === 3) widthScale = 0.15;
    else if (frameNum === 4) widthScale = 0.6;

    const cx = w / 2;
    const cy = h / 2;
    const rx = (w * 0.4) * widthScale;
    const ry = h * 0.42;

    if (rx <= 0) {
      ctx.restore();
      return;
    }

    // Outer coin drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shiny gold base radial gradient
    const goldGrad = ctx.createRadialGradient(cx - rx * 0.2, cy - ry * 0.2, rx * 0.1, cx, cy, ry);
    goldGrad.addColorStop(0, '#fff59d');
    goldGrad.addColorStop(0.3, '#fbc02d');
    goldGrad.addColorStop(0.8, '#f57f17');
    goldGrad.addColorStop(1, '#e65100');

    ctx.fillStyle = goldGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Black stroke border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner rim
    ctx.strokeStyle = '#fff59d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.75, ry * 0.75, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Central embossed stripe (a rectangle in center of coin)
    ctx.fillStyle = '#ff8f00';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.25, ry * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  },

  drawLetter3D(ctx, w, h, char) {
    ctx.clearRect(0, 0, w, h);
    
    // Pink plaque gradient
    const pinkGrad = ctx.createLinearGradient(0, 0, 0, h);
    pinkGrad.addColorStop(0, '#ff4081');
    pinkGrad.addColorStop(1, '#ad1457');

    // Rounded rectangle plaque
    ctx.fillStyle = pinkGrad;
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 8);
    ctx.fill();

    // Golden frame border
    const goldGrad = ctx.createLinearGradient(0, 0, w, h);
    goldGrad.addColorStop(0, '#ffe082');
    goldGrad.addColorStop(0.5, '#ffb300');
    goldGrad.addColorStop(1, '#ff6f00');
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    // Black stroke outer border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(3, 3, w - 6, h - 6);

    // Bevel highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w - 7, 7);
    ctx.lineTo(7, 7);
    ctx.lineTo(7, h - 7);
    ctx.stroke();

    // Embossed 3D Letter
    ctx.font = `bold ${Math.floor(w * 0.44)}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Letter Shadow (dark pink/purple)
    ctx.fillStyle = '#4a0072';
    ctx.fillText(char, w / 2 + 2, h / 2 + 2);

    // Letter Face (white with shiny gold bevels, let's just make it white with golden edge)
    ctx.fillStyle = '#ffffff';
    ctx.fillText(char, w / 2, h / 2);
  },

  drawGoomba3D(ctx, w, h, frameNum) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();

    const cx = w / 2;
    const cy = h / 2;

    if (frameNum === 'flat') {
      // Squished state
      // Cap: flat oval brown cap
      const capGrad = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.95);
      capGrad.addColorStop(0, '#a1887f');
      capGrad.addColorStop(1, '#5d4037');
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.72, w * 0.45, h * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Eyes closed/squished
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - 10, h * 0.72); ctx.lineTo(cx - 4, h * 0.76);
      ctx.moveTo(cx + 4, h * 0.76); ctx.lineTo(cx + 10, h * 0.72);
      ctx.stroke();
      
      ctx.restore();
      return;
    }

    // Walking / normal state
    let footLOffset = 0;
    let footROffset = 0;
    if (frameNum === 1) {
      footLOffset = -4;
      footROffset = 2;
    } else {
      footLOffset = 2;
      footROffset = -4;
    }

    // 1. Draw Feet (dark brown/black round shoes)
    const drawFoot = (fx, fy) => {
      ctx.fillStyle = '#4e342e';
      ctx.beginPath();
      ctx.ellipse(fx, fy, w * 0.18, h * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.stroke();
    };
    drawFoot(cx - w * 0.22 + footLOffset, h * 0.8);
    drawFoot(cx + w * 0.22 + footROffset, h * 0.8);

    // 2. Draw Body/Stem (cream colored)
    const stemGrad = ctx.createLinearGradient(cx - w * 0.2, h * 0.5, cx + w * 0.2, h * 0.5);
    stemGrad.addColorStop(0, '#f5f5f5');
    stemGrad.addColorStop(0.5, '#fff9c4');
    stemGrad.addColorStop(1, '#e0e0e0');
    ctx.fillStyle = stemGrad;
    ctx.beginPath();
    ctx.ellipse(cx, h * 0.65, w * 0.24, h * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. Draw Cap (volumetric dome red-brown)
    const capR = w * 0.44;
    const capGrad = ctx.createRadialGradient(cx - capR * 0.2, h * 0.3, capR * 0.1, cx, h * 0.38, capR);
    capGrad.addColorStop(0, '#d84315'); // rich reddish brown
    capGrad.addColorStop(0.7, '#8d6e63');
    capGrad.addColorStop(1, '#4e342e');

    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.arc(cx, h * 0.38, capR, Math.PI, 0);
    // wavy bottom edge
    ctx.quadraticCurveTo(cx - capR * 0.5, h * 0.5, cx - capR, h * 0.38);
    ctx.moveTo(cx, h * 0.38);
    ctx.quadraticCurveTo(cx + capR * 0.5, h * 0.5, cx + capR, h * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Face details (eyes, eyebrows, mouth/fangs)
    // Eyebrows (angry V shape)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 12, h * 0.42); ctx.lineTo(cx - 3, h * 0.46);
    ctx.moveTo(cx + 12, h * 0.42); ctx.lineTo(cx + 3, h * 0.46);
    ctx.stroke();

    // Eyes
    const drawEye = (ex, ey) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 3.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(ex, ey + 1, 1.8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawEye(cx - 6, h * 0.52);
    drawEye(cx + 6, h * 0.52);

    // Mouth / Fangs (angry frown with two small fangs)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, h * 0.67, 8, Math.PI * 1.1, Math.PI * 1.9, true);
    ctx.stroke();
    
    // Fangs
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 5, h * 0.64); ctx.lineTo(cx - 3, h * 0.60); ctx.lineTo(cx - 1, h * 0.64);
    ctx.moveTo(cx + 5, h * 0.64); ctx.lineTo(cx + 3, h * 0.60); ctx.lineTo(cx + 1, h * 0.64);
    ctx.fill();

    ctx.restore();
  },

  drawKoopa3D(ctx, w, h, frameNum) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();

    const cx = w / 2;
    const cy = h / 2;

    if (frameNum === 'shell') {
      // Spinning green Koopa Shell!
      const shellR = w * 0.42;
      const shellGrad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, shellR);
      shellGrad.addColorStop(0, '#a5d6a7');
      shellGrad.addColorStop(0.6, '#4caf50');
      shellGrad.addColorStop(1, '#1b5e20');
      ctx.fillStyle = shellGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
      ctx.fill();
      
      // White beveled shell rim
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      
      // Redo shell paths
      ctx.beginPath();
      ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
      ctx.stroke();

      // Hexagon / lines on the shell
      ctx.strokeStyle = '#0d3c0a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, shellR * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      
      // Spoke lines
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * shellR * 0.65, cy + Math.sin(a) * shellR * 0.65);
        ctx.lineTo(cx + Math.cos(a) * shellR, cy + Math.sin(a) * shellR);
        ctx.stroke();
      }

      ctx.restore();
      return;
    }

    // Walking Koopa
    let footLState = 0;
    let footRState = 0;
    if (frameNum === 1) {
      footLState = -4;
      footRState = 4;
    } else {
      footLState = 4;
      footRState = -4;
    }

    // 1. Draw Legs
    ctx.strokeStyle = '#ffe082'; // yellow limbs
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 6); ctx.lineTo(cx - 10 + footLState, cy + 18);
    ctx.moveTo(cx + 8, cy + 6); ctx.lineTo(cx + 6 + footRState, cy + 18);
    ctx.stroke();
    
    // Draw shoes
    ctx.fillStyle = '#ff8f00';
    ctx.beginPath();
    ctx.arc(cx - 10 + footLState, cy + 18, 4, 0, Math.PI*2);
    ctx.arc(cx + 6 + footRState, cy + 18, 4, 0, Math.PI*2);
    ctx.fill();

    // 2. Draw Shell (Green sphere)
    const shellR = w * 0.32;
    const shellGrad = ctx.createRadialGradient(cx - 4, cy + 2, 2, cx, cy + 2, shellR);
    shellGrad.addColorStop(0, '#a5d6a7');
    shellGrad.addColorStop(0.5, '#4caf50');
    shellGrad.addColorStop(1, '#1b5e20');
    ctx.fillStyle = shellGrad;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, shellR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.stroke();

    // White rim
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, shellR - 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 3. Draw Neck and Head (yellow)
    // Neck
    ctx.strokeStyle = '#ffe082';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 2);
    ctx.lineTo(cx - 12, cy - 10);
    ctx.stroke();

    // Head
    const headGrad = ctx.createRadialGradient(cx - 15, cy - 17, 1, cx - 14, cy - 16, 10);
    headGrad.addColorStop(0, '#fff59d');
    headGrad.addColorStop(0.7, '#fbc02d');
    headGrad.addColorStop(1, '#f9a825');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(cx - 14, cy - 16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx - 17, cy - 18, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(cx - 18, cy - 17, 1.3, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx - 16, cy - 14, 3, 0, Math.PI * 0.8);
    ctx.stroke();

    ctx.restore();
  },

  drawBowser3D(ctx, w, h, frameNum) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();

    const cx = w / 2;
    const cy = h / 2;

    // 1. Bowser's tail
    ctx.fillStyle = '#e65100'; // orange
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 25, cy + 20);
    ctx.quadraticCurveTo(cx + 55, cy + 15, cx + 50, cy + 35);
    ctx.quadraticCurveTo(cx + 35, cy + 35, cx + 25, cy + 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Giant Spiked Shell (Green dome on the back/right of center)
    const shellR = 38;
    const sx = cx + 8;
    const sy = cy + 10;
    
    const shellGrad = ctx.createRadialGradient(sx - 5, sy - 5, 5, sx, sy, shellR);
    shellGrad.addColorStop(0, '#81c784');
    shellGrad.addColorStop(0.6, '#2e7d32');
    shellGrad.addColorStop(1, '#1b5e20');
    ctx.fillStyle = shellGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, shellR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;
    ctx.stroke();

    // White rim around shell
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(sx, sy, shellR - 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // White spikes programmatically drawn inside the shell!
    const drawSpike = (spx, spy) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      
      ctx.beginPath();
      ctx.moveTo(spx - 6, spy + 2);
      ctx.lineTo(spx, spy - 12); // point
      ctx.lineTo(spx + 6, spy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner bevel / shade
      ctx.fillStyle = '#e0e0e0';
      ctx.beginPath();
      ctx.moveTo(spx, spy + 2);
      ctx.lineTo(spx, spy - 12);
      ctx.lineTo(spx + 6, spy + 2);
      ctx.closePath();
      ctx.fill();
    };

    drawSpike(sx - 15, sy - 15);
    drawSpike(sx + 15, sy - 15);
    drawSpike(sx - 20, sy + 10);
    drawSpike(sx + 20, sy + 10);
    drawSpike(sx, sy);

    // 3. Legs and Claws (thick yellow-orange scales)
    const drawLeg = (lx, ly) => {
      const legGrad = ctx.createLinearGradient(lx - 10, ly, lx + 10, ly);
      legGrad.addColorStop(0, '#ffa726');
      legGrad.addColorStop(1, '#e65100');
      ctx.fillStyle = legGrad;
      
      ctx.beginPath();
      ctx.roundRect(lx - 12, ly, 24, 30, 8);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Claws (white triangles)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(lx - 10, ly + 28); ctx.lineTo(lx - 5, ly + 36); ctx.lineTo(lx, ly + 28);
      ctx.moveTo(lx, ly + 28); ctx.lineTo(lx + 5, ly + 36); ctx.lineTo(lx + 10, ly + 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawLeg(cx - 20, cy + 32);
    drawLeg(cx + 20, cy + 32);

    // 4. Arms (facing left, showing spikes/claws)
    ctx.fillStyle = '#ffa726';
    ctx.beginPath();
    ctx.roundRect(cx - 36, cy + 12, 22, 14, 5);
    ctx.fill();
    ctx.stroke();
    // Claws on hand
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 36, cy + 12); ctx.lineTo(cx - 44, cy + 15); ctx.lineTo(cx - 36, cy + 18);
    ctx.fill();
    ctx.stroke();

    // 5. Head and Face (Green snouted, orange scales, red hair mane)
    // Red Hair/Mane
    const hairGrad = ctx.createLinearGradient(cx - 20, cy - 45, cx + 10, cy - 25);
    hairGrad.addColorStop(0, '#ff1744');
    hairGrad.addColorStop(1, '#b71c1c');
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 22);
    ctx.bezierCurveTo(cx - 35, cy - 45, cx - 10, cy - 55, cx + 8, cy - 35);
    ctx.bezierCurveTo(cx + 25, cy - 25, cx, cy - 15, cx - 22, cy - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Face / Snout
    const faceGrad = ctx.createLinearGradient(cx - 32, cy - 28, cx - 10, cy - 14);
    faceGrad.addColorStop(0, '#ffa726');
    faceGrad.addColorStop(1, '#f57c00');
    ctx.fillStyle = faceGrad;
    
    ctx.beginPath();
    ctx.arc(cx - 16, cy - 24, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snout / green brows
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath();
    ctx.ellipse(cx - 25, cy - 28, 12, 7, -Math.PI / 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing yellow eyes
    ctx.fillStyle = '#ffeb3b';
    ctx.beginPath();
    ctx.ellipse(cx - 26, cy - 28, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff1744'; // red pupil
    ctx.beginPath();
    ctx.arc(cx - 27, cy - 28, 1, 0, Math.PI * 2);
    ctx.fill();

    // Horns (white/cream curved spikes pointing back)
    const drawHorn = (hx, hy) => {
      ctx.fillStyle = '#ffffe0';
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(hx + 15, hy - 18, hx + 22, hy - 8);
      ctx.quadraticCurveTo(hx + 8, hy - 2, hx, hy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawHorn(cx - 10, cy - 32);

    // Mouth / Fangs (open mouth, breathing fire if frameNum === 2)
    ctx.fillStyle = '#2d1510'; // dark inside mouth
    ctx.beginPath();
    ctx.arc(cx - 26, cy - 16, 9, 0.2 * Math.PI, 1.2 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White sharp fangs
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 20); ctx.lineTo(cx - 30, cy - 15); ctx.lineTo(cx - 28, cy - 20);
    ctx.moveTo(cx - 24, cy - 20); ctx.lineTo(cx - 22, cy - 15); ctx.lineTo(cx - 20, cy - 20);
    ctx.moveTo(cx - 30, cy - 11); ctx.lineTo(cx - 28, cy - 16); ctx.lineTo(cx - 26, cy - 11);
    ctx.fill();

    // 6. Breathing Fire Animation (Frame 2)
    if (frameNum === 2) {
      // Fire flame shapes emerging from mouth
      const fireGrad = ctx.createLinearGradient(cx - 65, cy - 16, cx - 25, cy - 16);
      fireGrad.addColorStop(0, 'rgba(255, 235, 59, 0)');
      fireGrad.addColorStop(0.3, '#ffeb3b');
      fireGrad.addColorStop(0.7, '#ff3d00');
      fireGrad.addColorStop(1, '#d50000');
      
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 32, cy - 16);
      ctx.bezierCurveTo(cx - 50, cy - 32, cx - 65, cy - 8, cx - 72, cy - 22);
      ctx.bezierCurveTo(cx - 65, cy - 2, cx - 48, cy - 4, cx - 32, cy - 16);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  },

  drawBossFire3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    // Glowing horizontal fire ball
    const fireGrad = ctx.createLinearGradient(0, h/2, w, h/2);
    fireGrad.addColorStop(0, 'rgba(255, 23, 68, 0)');
    fireGrad.addColorStop(0.3, '#ff1744');
    fireGrad.addColorStop(0.7, '#ffea00');
    fireGrad.addColorStop(1, '#ffffff');

    ctx.fillStyle = fireGrad;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w * 0.44, h * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Add wavy tail
    ctx.fillStyle = '#ff5722';
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.3);
    ctx.lineTo(0, h * 0.5);
    ctx.lineTo(w * 0.2, h * 0.7);
    ctx.closePath();
    ctx.fill();
  },

  drawAxe3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    // 1. Shaded wooden/steel shaft running down
    const shaftGrad = ctx.createLinearGradient(0, 0, w, h);
    shaftGrad.addColorStop(0, '#5d4037');
    shaftGrad.addColorStop(0.5, '#8d6e63');
    shaftGrad.addColorStop(1, '#3e2723');
    ctx.fillStyle = shaftGrad;
    ctx.fillRect(w/2 - 2, 2, 4, h - 4);
    
    // 2. Shiny steel axe head on the left
    const headGrad = ctx.createLinearGradient(w/2 - 12, h/2, w/2, h/2);
    headGrad.addColorStop(0, '#e0e0e0');
    headGrad.addColorStop(0.4, '#b0bec5');
    headGrad.addColorStop(1, '#78909c');
    ctx.fillStyle = headGrad;
    
    ctx.beginPath();
    ctx.moveTo(w/2 - 1, h * 0.2);
    ctx.bezierCurveTo(w/2 - 10, h * 0.15, w/2 - 12, h * 0.35, w/2 - 14, h * 0.5);
    ctx.bezierCurveTo(w/2 - 12, h * 0.65, w/2 - 10, h * 0.85, w/2 - 1, h * 0.8);
    ctx.closePath();
    ctx.fill();
    
    // Black outline
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 3. Golden tip/rivet in the middle
    ctx.fillStyle = '#ffc107';
    ctx.beginPath();
    ctx.arc(w/2, h * 0.5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  },

  // Tall flagpole — drawn into a 64w × 320h canvas. Rendered offset upward
  // so the bottom 64px aligns with the 'F' tile in the level map. The flag
  // and heart top sit near the top of the pole, ~7 tiles above the trigger tile.
  drawFlagpoleTall(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);

    // 1. The tall metal pole running the full height, centered
    const poleW = 10;
    const poleX = w / 2 - poleW / 2;
    const poleGrad = ctx.createLinearGradient(poleX, 0, poleX + poleW, 0);
    poleGrad.addColorStop(0, '#37474f');
    poleGrad.addColorStop(0.35, '#cfd8dc');
    poleGrad.addColorStop(0.65, '#90a4ae');
    poleGrad.addColorStop(1, '#263238');
    ctx.fillStyle = poleGrad;
    ctx.fillRect(poleX, 24, poleW, h - 24);

    // Subtle metallic highlight stripe
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(poleX + 2, 24, 2, h - 24);

    // 2. Heart top ornament — bigger, glowing pink
    const cx = w / 2;
    const cy = 22;
    const hr = 18;
    const heartGrad = ctx.createRadialGradient(cx - hr * 0.3, cy - hr * 0.3, hr * 0.1, cx, cy, hr);
    heartGrad.addColorStop(0, '#ffc1d9');
    heartGrad.addColorStop(0.5, '#ff4081');
    heartGrad.addColorStop(1, '#880e4f');
    ctx.fillStyle = heartGrad;
    ctx.beginPath();
    ctx.arc(cx - hr / 2, cy - hr / 4, hr / 2, Math.PI, 0);
    ctx.arc(cx + hr / 2, cy - hr / 4, hr / 2, Math.PI, 0);
    ctx.lineTo(cx, cy + hr * 0.7);
    ctx.closePath();
    ctx.fill();

    // Heart outline + sparkle
    ctx.strokeStyle = '#5a0028';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(cx - hr * 0.4, cy - hr * 0.35, hr * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // 3. Large waving white flag with heart emblem
    const flagTop = 50;
    const flagBot = 130;
    const flagLeft = poleX + poleW;
    const flagRight = w - 4;
    ctx.fillStyle = '#fafafa';
    ctx.strokeStyle = '#9e9e9e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(flagLeft, flagTop);
    ctx.bezierCurveTo(flagLeft + 14, flagTop - 8, flagRight - 14, flagTop + 12, flagRight, flagTop);
    ctx.lineTo(flagRight, flagBot);
    ctx.bezierCurveTo(flagRight - 14, flagBot + 12, flagLeft + 14, flagBot - 8, flagLeft, flagBot);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flag shadow stripe along the pole side for depth
    const flagShadow = ctx.createLinearGradient(flagLeft, 0, flagLeft + 12, 0);
    flagShadow.addColorStop(0, 'rgba(0,0,0,0.18)');
    flagShadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flagShadow;
    ctx.beginPath();
    ctx.moveTo(flagLeft, flagTop);
    ctx.bezierCurveTo(flagLeft + 14, flagTop - 8, flagLeft + 14, flagTop + 12, flagLeft + 12, flagTop + 8);
    ctx.lineTo(flagLeft + 12, flagBot - 8);
    ctx.bezierCurveTo(flagLeft + 14, flagBot + 12, flagLeft + 14, flagBot - 8, flagLeft, flagBot);
    ctx.closePath();
    ctx.fill();

    // Pink heart emblem on the flag
    const ehx = (flagLeft + flagRight) / 2 + 4;
    const ehy = (flagTop + flagBot) / 2 + 4;
    const ehr = 13;
    const emblemGrad = ctx.createRadialGradient(ehx - ehr * 0.3, ehy - ehr * 0.3, 1, ehx, ehy, ehr);
    emblemGrad.addColorStop(0, '#ff80ab');
    emblemGrad.addColorStop(0.7, '#ff4081');
    emblemGrad.addColorStop(1, '#ad1457');
    ctx.fillStyle = emblemGrad;
    ctx.beginPath();
    ctx.arc(ehx - ehr / 2, ehy - ehr / 4, ehr / 2, Math.PI, 0);
    ctx.arc(ehx + ehr / 2, ehy - ehr / 4, ehr / 2, Math.PI, 0);
    ctx.lineTo(ehx, ehy + ehr * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a0030';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  },

  // Small victory castle decoration — drawn into a 192w × 160h canvas.
  // Rendered anchored to the F tile, offset down-right so its base sits on
  // the ground tile below F. Castle is purely decorative (no collision).
  drawVictoryCastle(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);

    const groundY = h - 4;
    // Stone wall base
    const wallTop = h * 0.35;
    const wallLeft = w * 0.12;
    const wallRight = w * 0.88;

    const stoneGrad = ctx.createLinearGradient(0, wallTop, 0, groundY);
    stoneGrad.addColorStop(0, '#9e9e9e');
    stoneGrad.addColorStop(0.5, '#757575');
    stoneGrad.addColorStop(1, '#424242');
    ctx.fillStyle = stoneGrad;
    ctx.fillRect(wallLeft, wallTop, wallRight - wallLeft, groundY - wallTop);

    // Battlement crenelation along the top
    const merlonH = 12;
    const merlonW = 14;
    ctx.fillStyle = '#757575';
    for (let x = wallLeft; x < wallRight - merlonW; x += merlonW * 2) {
      ctx.fillRect(x, wallTop - merlonH, merlonW, merlonH);
    }

    // Twin side towers
    const towerW = 30;
    const towerTop = h * 0.20;
    const drawTower = (tx) => {
      const tGrad = ctx.createLinearGradient(tx, towerTop, tx + towerW, towerTop);
      tGrad.addColorStop(0, '#616161');
      tGrad.addColorStop(0.4, '#9e9e9e');
      tGrad.addColorStop(1, '#424242');
      ctx.fillStyle = tGrad;
      ctx.fillRect(tx, towerTop, towerW, groundY - towerTop);
      // Tower crenelation
      ctx.fillStyle = '#616161';
      ctx.fillRect(tx, towerTop - 8, 8, 8);
      ctx.fillRect(tx + 11, towerTop - 8, 8, 8);
      ctx.fillRect(tx + 22, towerTop - 8, 8, 8);
      // Conical pink roof
      const roofGrad = ctx.createLinearGradient(tx, towerTop - 30, tx + towerW, towerTop - 8);
      roofGrad.addColorStop(0, '#f06292');
      roofGrad.addColorStop(1, '#ad1457');
      ctx.fillStyle = roofGrad;
      ctx.beginPath();
      ctx.moveTo(tx - 2, towerTop - 8);
      ctx.lineTo(tx + towerW / 2, towerTop - 38);
      ctx.lineTo(tx + towerW + 2, towerTop - 8);
      ctx.closePath();
      ctx.fill();
      // Tiny flag on top
      ctx.fillStyle = '#37474f';
      ctx.fillRect(tx + towerW / 2 - 1, towerTop - 50, 2, 14);
      ctx.fillStyle = '#ff4081';
      ctx.beginPath();
      ctx.moveTo(tx + towerW / 2 + 1, towerTop - 50);
      ctx.lineTo(tx + towerW / 2 + 12, towerTop - 46);
      ctx.lineTo(tx + towerW / 2 + 1, towerTop - 42);
      ctx.closePath();
      ctx.fill();
      // Tower window (arched)
      ctx.fillStyle = '#1a237e';
      ctx.beginPath();
      ctx.arc(tx + towerW / 2, towerTop + 22, 6, Math.PI, 0);
      ctx.fillRect(tx + towerW / 2 - 6, towerTop + 22, 12, 12);
      ctx.fill();
    };
    drawTower(w * 0.05);
    drawTower(w * 0.78);

    // Castle gate (arched)
    const gateW = 28;
    const gateH = 50;
    const gateX = w / 2 - gateW / 2;
    const gateY = groundY - gateH;
    const gateGrad = ctx.createLinearGradient(gateX, gateY, gateX, groundY);
    gateGrad.addColorStop(0, '#3e2723');
    gateGrad.addColorStop(1, '#1b0f0a');
    ctx.fillStyle = gateGrad;
    ctx.beginPath();
    ctx.arc(gateX + gateW / 2, gateY + 8, gateW / 2, Math.PI, 0);
    ctx.fillRect(gateX, gateY + 8, gateW, gateH - 8);
    ctx.fill();
    // Gate door planks
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(gateX + (gateW / 4) * i, gateY + 10);
      ctx.lineTo(gateX + (gateW / 4) * i, groundY - 2);
      ctx.stroke();
    }

    // Mortar lines for the wall stones
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (let y = wallTop + 16; y < groundY; y += 16) {
      ctx.beginPath();
      ctx.moveTo(wallLeft, y);
      ctx.lineTo(wallRight, y);
      ctx.stroke();
    }
    for (let x = wallLeft + 18; x < wallRight; x += 18) {
      const offset = (Math.floor((x - wallLeft) / 18) % 2) * 9;
      ctx.beginPath();
      ctx.moveTo(x + offset, wallTop);
      ctx.lineTo(x + offset, groundY);
      ctx.stroke();
    }
  },

  drawFlagpole3D(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);

    // 1. Pole in the center (X = w / 2)
    const poleGrad = ctx.createLinearGradient(w/2 - 4, 0, w/2 + 4, 0);
    poleGrad.addColorStop(0, '#78909c');
    poleGrad.addColorStop(0.3, '#cfd8dc');
    poleGrad.addColorStop(0.7, '#78909c');
    poleGrad.addColorStop(1, '#37474f');
    ctx.fillStyle = poleGrad;
    ctx.fillRect(w/2 - 3, 0, 6, h);

    // 2. White waving flag on the right
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cccccc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w/2 + 3, h * 0.15);
    // Draw wavy top edge of flag
    ctx.bezierCurveTo(w/2 + w * 0.2, h * 0.05, w/2 + w * 0.3, h * 0.25, w - 4, h * 0.15);
    // Line down
    ctx.lineTo(w - 4, h * 0.55);
    // Wavy bottom edge
    ctx.bezierCurveTo(w/2 + w * 0.3, h * 0.65, w/2 + w * 0.2, h * 0.45, w/2 + 3, h * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw a small pink heart emblem on the flag!
    ctx.fillStyle = '#ff4081';
    const hx = w/2 + w * 0.22;
    const hy = h * 0.35;
    const hr = 4;
    ctx.beginPath();
    ctx.arc(hx - hr/2, hy, hr/2, Math.PI, 0);
    ctx.arc(hx + hr/2, hy, hr/2, Math.PI, 0);
    ctx.lineTo(hx, hy + hr * 0.9);
    ctx.closePath();
    ctx.fill();

    // 3. Heart top
    const heartGrad = ctx.createRadialGradient(w/2 - 2, 8, 1, w/2, 10, 8);
    heartGrad.addColorStop(0, '#ff80ab');
    heartGrad.addColorStop(0.6, '#ff4081');
    heartGrad.addColorStop(1, '#c51162');
    ctx.fillStyle = heartGrad;
    ctx.beginPath();
    const cx = w/2;
    const cy = 8;
    const r = 5;
    ctx.arc(cx - r/2, cy, r/2, Math.PI, 0);
    ctx.arc(cx + r/2, cy, r/2, Math.PI, 0);
    ctx.lineTo(cx, cy + r * 0.95);
    ctx.closePath();
    ctx.fill();
  },

  init() {
    // Generate all sprites using modern, premium 3D vector styling
    
    const createTileCanvas = (drawFunc, ...args) => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      drawFunc.call(this, ctx, 64, 64, ...args);
      return canvas;
    };

    // 1. TILES
    this.sprites['tile_ground'] = createTileCanvas(this.drawGround3D);
    this.sprites['tile_dirt'] = createTileCanvas(this.drawDirt3D);
    this.sprites['tile_brick'] = createTileCanvas(this.drawBrick3D);
    this.sprites['tile_q_active1'] = createTileCanvas(this.drawQuestion3D, 1);
    this.sprites['tile_q_active2'] = createTileCanvas(this.drawQuestion3D, 2);
    this.sprites['tile_q_empty'] = createTileCanvas(this.drawQuestionEmpty3D);
    this.sprites['tile_solid'] = createTileCanvas(this.drawSolid3D);
    this.sprites['tile_pipe_tl'] = createTileCanvas(this.drawPipe3D, 'tl');
    this.sprites['tile_pipe_tr'] = createTileCanvas(this.drawPipe3D, 'tr');
    this.sprites['tile_pipe_sl'] = createTileCanvas(this.drawPipe3D, 'sl');
    this.sprites['tile_pipe_sr'] = createTileCanvas(this.drawPipe3D, 'sr');
    this.sprites['tile_cloud'] = createTileCanvas(this.drawCloudTile3D);
    this.sprites['tile_castle'] = createTileCanvas(this.drawCastle3D);
    this.sprites['tile_lava1'] = createTileCanvas(this.drawLava3D, 1);
    this.sprites['tile_lava2'] = createTileCanvas(this.drawLava3D, 2);

    // Dynamic Parallax Background Scenery Sprites
    this.sprites['bg_mountain'] = this.createVectorMountain();
    this.sprites['bg_cloud_large'] = this.createVectorCloud();
    this.sprites['bg_bush'] = this.createVectorBush();

    // 2. ITEMS
    this.sprites['item_mushroom'] = createTileCanvas(this.drawMushroom3D);
    this.sprites['item_flower'] = createTileCanvas(this.drawFlower3D);
    this.sprites['item_star'] = createTileCanvas(this.drawStar3D);
    
    // Heart pulsating frames
    const createHeartCanvas = (scale) => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 64, 64);
      const cx = 32;
      const cy = 32;
      const r = 24 * scale;
      const hGrad = ctx.createRadialGradient(cx - r*0.2, cy - r*0.2, r*0.1, cx, cy, r);
      hGrad.addColorStop(0, '#ff80ab');
      hGrad.addColorStop(0.6, '#ff4081');
      hGrad.addColorStop(1, '#c51162');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(cx - r/2, cy - r/4, r/2, Math.PI, 0);
      ctx.arc(cx + r/2, cy - r/4, r/2, Math.PI, 0);
      ctx.lineTo(cx, cy + r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.stroke();
      return canvas;
    };
    this.sprites['item_heart1'] = createHeartCanvas(1.0);
    this.sprites['item_heart2'] = createHeartCanvas(0.85);

    this.sprites['item_coin1'] = createTileCanvas(this.drawCoin3D, 1);
    this.sprites['item_coin2'] = createTileCanvas(this.drawCoin3D, 2);
    this.sprites['item_coin3'] = createTileCanvas(this.drawCoin3D, 3);
    this.sprites['item_coin4'] = createTileCanvas(this.drawCoin3D, 4);

    // Letter Blocks: T, U, G, C, E
    ['T', 'U', 'G', 'C', 'E'].forEach(char => {
      this.sprites[`letter_${char}`] = createTileCanvas(this.drawLetter3D, char);
    });

    // 3. CHARACTERS
    this.sprites['tugce_small_stand'] = this.create3DCharacterSprite('tugce', false, 'stand');
    this.sprites['tugce_small_walk1'] = this.create3DCharacterSprite('tugce', false, 'walk1');
    this.sprites['tugce_small_walk2'] = this.create3DCharacterSprite('tugce', false, 'walk2');
    this.sprites['tugce_small_jump'] = this.create3DCharacterSprite('tugce', false, 'jump');
    this.sprites['tugce_dead']       = this.create3DCharacterSprite('tugce', false, 'dead');

    this.sprites['tugce_big_stand']  = this.create3DCharacterSprite('tugce', true, 'stand');
    this.sprites['tugce_big_walk1']  = this.create3DCharacterSprite('tugce', true, 'walk1');
    this.sprites['tugce_big_walk2']  = this.create3DCharacterSprite('tugce', true, 'walk2');
    this.sprites['tugce_big_jump']   = this.create3DCharacterSprite('tugce', true, 'jump');

    this.sprites['mario_small_stand'] = this.create3DCharacterSprite('mario', false, 'stand');
    this.sprites['mario_small_walk1'] = this.create3DCharacterSprite('mario', false, 'walk1');
    this.sprites['mario_small_walk2'] = this.create3DCharacterSprite('mario', false, 'walk2');
    this.sprites['mario_small_jump'] = this.create3DCharacterSprite('mario', false, 'jump');
    this.sprites['mario_dead']       = this.create3DCharacterSprite('mario', false, 'dead');

    this.sprites['mario_big_stand']  = this.create3DCharacterSprite('mario', true, 'stand');
    this.sprites['mario_big_walk1']  = this.create3DCharacterSprite('mario', true, 'walk1');
    this.sprites['mario_big_walk2']  = this.create3DCharacterSprite('mario', true, 'walk2');
    this.sprites['mario_big_jump']   = this.create3DCharacterSprite('mario', true, 'jump');

    // 4. ENEMIES
    this.sprites['enemy_goomba1'] = createTileCanvas(this.drawGoomba3D, 1);
    this.sprites['enemy_goomba2'] = createTileCanvas(this.drawGoomba3D, 2);
    this.sprites['enemy_goomba_flat'] = createTileCanvas(this.drawGoomba3D, 'flat');

    this.sprites['enemy_koopa1'] = createTileCanvas(this.drawKoopa3D, 1);
    this.sprites['enemy_koopa2'] = createTileCanvas(this.drawKoopa3D, 2);
    this.sprites['enemy_koopa_shell'] = createTileCanvas(this.drawKoopa3D, 'shell');

    // Bowser (128x128)
    const createBowserCanvas = (frameNum) => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      this.drawBowser3D(ctx, 128, 128, frameNum);
      return canvas;
    };
    this.sprites['enemy_bowser1'] = createBowserCanvas(1);
    this.sprites['enemy_bowser2'] = createBowserCanvas(2);

    // 5. WEAPONS, EFFECTS & OTHER SPRITES
    this.sprites['weapon_fireball'] = this.create3DFireballSprite(false);
    this.sprites['weapon_heartball'] = this.create3DFireballSprite(true);

    this.sprites['weapon_bossfire'] = createTileCanvas(this.drawBossFire3D);
    this.sprites['weapon_axe'] = createTileCanvas(this.drawAxe3D);
    this.sprites['tile_flagpole'] = createTileCanvas(this.drawFlagpole3D);

    // Large decoration sprites — drawn anchored to the 'F' flagpole tile
    const flagpoleTallCanvas = document.createElement('canvas');
    flagpoleTallCanvas.width = 96;
    flagpoleTallCanvas.height = 480;
    this.drawFlagpoleTall(flagpoleTallCanvas.getContext('2d'), 96, 480);
    this.sprites['deco_flagpole_tall'] = flagpoleTallCanvas;

    const victoryCastleCanvas = document.createElement('canvas');
    victoryCastleCanvas.width = 288;
    victoryCastleCanvas.height = 240;
    this.drawVictoryCastle(victoryCastleCanvas.getContext('2d'), 288, 240);
    this.sprites['deco_victory_castle'] = victoryCastleCanvas;
  }
};
window.Assets = Assets;
Assets.init();
