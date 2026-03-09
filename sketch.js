// Serial Port
let serial;

// Objects
let kaleidoscopes = [];
let sensors;
let buttons = [];
let pg; 
let globalHue = 0; 
let tunnelLean = 0; 

// UI State & Animation
let isMenuVisible = true;
let isInstructionsVisible = false;

let menuX = 10; 
let targetMenuX = 10; 
let showBtnX = -70; 
let targetShowBtnX = -70;

let showBtn; 
let closeInstructionBtn;
let uiScale = 1.0;

// Retro Colors
const RETRO_GREEN_DARK = [120, 80, 15];
const RETRO_GREEN_MID = [120, 90, 40];
const RETRO_GREEN_BRIGHT = [120, 100, 80];
const RETRO_GREEN_GLOW = [120, 100, 100];

class SensorData {
  constructor() {
    this.joyX = 512;
    this.joyY = 512;
    this.potVal = 0;
    this.swState = 1; 
    this.prevSwState = 1;
  }

  update(values) {
    if (values.length >= 4) {
      this.joyX = parseInt(values[0]);
      this.joyY = parseInt(values[1]);
      this.potVal = parseInt(values[2]);
      this.prevSwState = this.swState;
      this.swState = parseInt(values[3]);
    }
  }

  justPressed() {
    return this.swState === 0 && this.prevSwState === 1;
  }
}

class Kaleidoscope {
  constructor(zPos) {
    this.zPos = zPos; 
    this.numSegments = 8;
    this.hue = 0;
    this.shapeType = 0; 
    this.angle = random(TWO_PI);
    this.randomRotation = random(-0.01, 0.01);
  }

  update(s, isOpen) {
    // 1. DYNAMIC ZOOM LOGIC
    // Constant slow drift forward (0.002) + joystick speed
    let zoomSpeed = 0.002; 
    if (abs(s.joyY - 512) > 40) {
      zoomSpeed += map(s.joyY, 0, 1023, 0.008, -0.008);
    }
    this.zPos += zoomSpeed;

    if (this.zPos > 1.8) this.zPos = 0.1;
    if (this.zPos < 0.1) this.zPos = 1.8;

    this.hue = (globalHue + this.zPos * 40) % 360;
    this.numSegments = floor(map(s.potVal, 0, 1023, 4, 30));
    
    if (isOpen && s.justPressed()) {
      this.randomize();
    }
    
    this.angle += 0.003 + this.randomRotation;
  }

  randomize() {
    this.shapeType = floor(random(4)); 
    this.randomRotation = random(-0.01, 0.01); 
    this.angle = random(TWO_PI);
  }

  display(target) {
    if (this.zPos < 0.1 || this.zPos > 1.7) return;

    target.push();
    // 2. PARALLAX STEERING: Increased lean (350) and smoothed scaling
    let leanX = tunnelLean * map(this.zPos, 0.1, 1.8, 1, 0);
    target.translate(target.width / 2 + leanX, target.height / 2);
    target.colorMode(HSB, 360, 100, 100);
    
    let scaleFactor = this.zPos * this.zPos * 5; 
    let alpha = map(this.zPos, 0.1, 1.5, 0.02, 0.5);
    if (this.zPos > 1.2) alpha = map(this.zPos, 1.2, 1.5, 0.5, 0); 
    
    for (let i = 0; i < this.numSegments; i++) {
      target.rotate(TWO_PI / this.numSegments);
      this.drawSegment(target, alpha, scaleFactor);
      
      target.push();
      target.scale(1, -1);
      this.drawSegment(target, alpha, scaleFactor);
      target.pop();
    }
    target.pop();
  }

  drawSegment(target, alpha, scaleFactor) {
    target.push();
    target.noFill();
    target.stroke(this.hue, 70, 100, alpha);
    target.strokeWeight(1 + this.zPos * 2);
    
    let d = 40 * scaleFactor;
    let offset = sin(this.angle) * (target.width * 0.1 * scaleFactor);

    target.translate(offset, offset);
    target.rotate(this.angle);

    if (this.shapeType === 0) {
      target.rect(-d/2, -d/2, d, d);
    } else if (this.shapeType === 1) {
      target.ellipse(0, 0, d, d);
    } else if (this.shapeType === 2) {
      target.triangle(-d/2, d/2, d/2, d/2, 0, -d/2);
    } else if (this.shapeType === 3) {
      target.rotate(QUARTER_PI);
      target.rect(-d/2, -d/2, d, d);
      target.rotate(QUARTER_PI);
      target.rect(-d/2, -d/2, d * 0.7, d * 0.7);
    }
    target.pop();
  }
}

class CustomButton {
  constructor(x, y, w, h, label, onClick) {
    this.baseX = x;
    this.baseY = y;
    this.baseW = w;
    this.baseH = h;
    this.label = label;
    this.onClick = onClick;
  }

  display(offsetX = 0, offsetY = 0) {
    push();
    colorMode(HSB, 360, 100, 100);
    rectMode(CORNER);
    
    let w = this.baseW * uiScale;
    let h = this.baseH * uiScale;
    let x = (this.baseX * uiScale) + offsetX;
    let y = (this.baseY * uiScale) + offsetY;

    let isHovered = mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h;
    
    fill(RETRO_GREEN_DARK[0], RETRO_GREEN_DARK[1], RETRO_GREEN_DARK[2]);
    rect(x + 3 * uiScale, y + 3 * uiScale, w, h);
    
    if (isHovered) {
      fill(RETRO_GREEN_BRIGHT[0], RETRO_GREEN_BRIGHT[1], RETRO_GREEN_BRIGHT[2]);
      stroke(RETRO_GREEN_GLOW[0], RETRO_GREEN_GLOW[1], RETRO_GREEN_GLOW[2]);
    } else {
      fill(RETRO_GREEN_MID[0], RETRO_GREEN_MID[1], RETRO_GREEN_MID[2]);
      stroke(RETRO_GREEN_BRIGHT[0], RETRO_GREEN_BRIGHT[1], RETRO_GREEN_BRIGHT[2]);
    }
    strokeWeight(2 * uiScale);
    rect(x, y, w, h);
    
    noStroke();
    fill(isHovered ? 20 : RETRO_GREEN_GLOW[2]);
    textAlign(CENTER, CENTER);
    textFont('Courier New');
    textStyle(BOLD);
    textSize(11 * uiScale);
    text(this.label.toUpperCase(), x + w / 2, y + h / 2);
    pop();
  }

  isClicked(mx, my, offsetX = 0, offsetY = 0) {
    let w = this.baseW * uiScale;
    let h = this.baseH * uiScale;
    let x = (this.baseX * uiScale) + offsetX;
    let y = (this.baseY * uiScale) + offsetY;
    return mx > x && mx < x + w && my > y && my < y + h;
  }
}

function updateUIScale() {
  uiScale = constrain(height / 800, 0.6, 1.4);
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  updateUIScale();
  
  pg = createGraphics(windowWidth, windowHeight);
  pg.colorMode(HSB, 360, 100, 100);
  pg.background(240, 30, 5); 

  sensors = new SensorData();
  serial = createSerial();

  for (let i = 0; i < 6; i++) {
    kaleidoscopes.push(new Kaleidoscope(0.1 + i * 0.25));
  }

  initUI();
}

function initUI() {
  buttons = [];
  let btnW = 160;
  let btnH = 30;
  let margin = 20;
  
  buttons.push(new CustomButton(2, margin + 40, btnW, btnH, "Connect Serial", () => serial.open(9600)));
  buttons.push(new CustomButton(2, margin + 85, btnW, btnH, "Randomize Shape", () => {
    for (let k of kaleidoscopes) k.randomize();
  }));
  buttons.push(new CustomButton(2, margin + 130, btnW, btnH, "Instructions", () => isInstructionsVisible = true));
  buttons.push(new CustomButton(2, 310, btnW, btnH, "Hide Menu", () => isMenuVisible = false));

  showBtn = new CustomButton(0, 310, 60, 30, "Show", () => isMenuVisible = true);
  closeInstructionBtn = new CustomButton(-50, 80, 100, 30, "Close", () => isInstructionsVisible = false);
}

function draw() {
  // 3. STEERING & COLOR VELOCITY
  if (abs(sensors.joyX - 512) > 40) {
    // Increased steering sensitivity (350 target) and faster response (0.15 lerp)
    let leanTarget = map(sensors.joyX, 0, 1023, -350, 350);
    tunnelLean = lerp(tunnelLean, leanTarget, 0.15);
    
    let colorSpeed = map(sensors.joyX, 0, 1023, -1.5, 1.5);
    globalHue = (globalHue + colorSpeed + 0.15) % 360;
  } else {
    // Smoother self-centering physics
    tunnelLean = lerp(tunnelLean, 0, 0.08);
    globalHue = (globalHue + 0.15) % 360;
  }
  if (globalHue < 0) globalHue += 360;

  // ANIMATION
  let menuWidth = 185 * uiScale;
  if (isMenuVisible) {
    targetMenuX = 10 * uiScale;
    targetShowBtnX = -100 * uiScale; 
  } else {
    targetMenuX = -menuWidth - 20; 
    targetShowBtnX = 10 * uiScale; 
  }
  menuX = lerp(menuX, targetMenuX, 0.15);
  showBtnX = lerp(showBtnX, targetShowBtnX, 0.15);

  pg.fill(240, 30, 5, 5); 
  pg.noStroke();
  pg.rect(0, 0, pg.width, pg.height);

  if (serial.opened()) {
    handleSerial();
  }
  
  let sortedKales = [...kaleidoscopes].sort((a, b) => a.zPos - b.zPos);
  for (let k of sortedKales) {
    k.update(sensors, serial.opened());
    k.display(pg);
  }

  image(pg, 0, 0);
  drawScanlines();
  drawUI();
  showBtn.display(showBtnX);

  if (isInstructionsVisible) {
    drawInstructions();
  }
}

function drawScanlines() {
  stroke(0, 0, 0, 0.1);
  strokeWeight(1);
  for (let i = 0; i < height; i += 4) {
    line(0, i, width, i);
  }
}

function drawUI() {
  push();
  translate(menuX, 0);
  colorMode(HSB, 360, 100, 100);
  
  let pW = 185 * uiScale;
  let pH = 350 * uiScale;

  fill(RETRO_GREEN_DARK[0], RETRO_GREEN_DARK[1], 10, 0.85);
  stroke(RETRO_GREEN_MID[0], RETRO_GREEN_MID[1], RETRO_GREEN_MID[2]);
  strokeWeight(3 * uiScale);
  rect(0, 10 * uiScale, pW, pH);
  
  fill(RETRO_GREEN_BRIGHT[0], RETRO_GREEN_BRIGHT[1], RETRO_GREEN_BRIGHT[2]);
  noStroke();
  rect(0, 10 * uiScale, pW, 25 * uiScale);
  fill(0);
  textAlign(CENTER, CENTER);
  textFont('Courier New');
  textStyle(BOLD);
  textSize(12 * uiScale);
  text("KOSMIC KALEIDOSCOPE", pW / 2, 23 * uiScale);

  for (let btn of buttons) {
    btn.display(10 * uiScale); 
  }

  let totalShapes = 0;
  for (let k of kaleidoscopes) {
    if (k.zPos >= 0.1 && k.zPos <= 1.7) {
      totalShapes += k.numSegments * 2; 
    }
  }

  let zoomDir = "DRIVING"; // Default state changed from STILL
  if (sensors.joyY < 512 - 40) zoomDir = "ACCEL";
  else if (sensors.joyY > 512 + 40) zoomDir = "REVERSE";

  let c = color(globalHue, 70, 100);
  let hexVal = "#" + hex(red(c), 2) + hex(green(c), 2) + hex(blue(c), 2);

  fill(RETRO_GREEN_BRIGHT[0], RETRO_GREEN_BRIGHT[1], RETRO_GREEN_BRIGHT[2]);
  textAlign(LEFT);
  textSize(10 * uiScale);
  let status = serial.opened() ? "ONLINE" : "OFFLINE";
  
  let textStartY = 200 * uiScale; 
  text("> STATUS:  " + status, 20 * uiScale, textStartY);
  text("> COLOR:   " + hexVal, 20 * uiScale, textStartY + 20 * uiScale);
  text("> MODE:    " + zoomDir, 20 * uiScale, textStartY + 40 * uiScale);
  text("> SHAPES:  " + totalShapes, 20 * uiScale, textStartY + 60 * uiScale);
  
  if (frameCount % 60 < 30) {
    rect(20 * uiScale, textStartY + 75 * uiScale, 8 * uiScale, 12 * uiScale);
  }
  pop();
}

function drawInstructions() {
  push();
  colorMode(HSB, 360, 100, 100);
  
  fill(0, 0, 0, 0.7);
  noStroke();
  rect(0, 0, width, height);
  
  let centerX = width / 2;
  let centerY = height / 2;
  let iW = 400 * uiScale;
  let iH = 260 * uiScale;

  rectMode(CENTER);
  fill(RETRO_GREEN_DARK[0], RETRO_GREEN_DARK[1], 10, 0.95);
  stroke(RETRO_GREEN_MID[0], RETRO_GREEN_MID[1], RETRO_GREEN_MID[2]);
  strokeWeight(3 * uiScale);
  rect(centerX, centerY, iW, iH);
  
  rectMode(CORNER);
  fill(RETRO_GREEN_BRIGHT[0], RETRO_GREEN_BRIGHT[1], RETRO_GREEN_BRIGHT[2]);
  noStroke();
  rect(centerX - iW/2, centerY - iH/2, iW, 30 * uiScale);
  fill(0);
  textAlign(CENTER, CENTER);
  textFont('Courier New');
  textStyle(BOLD);
  textSize(12 * uiScale);
  text("SYSTEM MANUAL.EXE", centerX, centerY - iH/2 + 15 * uiScale);
  
  fill(RETRO_GREEN_BRIGHT[0], RETRO_GREEN_BRIGHT[1], RETRO_GREEN_BRIGHT[2]);
  textAlign(LEFT);
  textSize(11 * uiScale);
  textFont('Courier New');
  let contentY = centerY - iH/2 + 60 * uiScale;
  let textX = centerX - iW/2 + 30 * uiScale;
  text("> LEFT/RIGHT: CYCLE COLOR SPECTRUM", textX, contentY);
  text("> FRONT/BACK: ZOOM IN/OUT OF TUNNEL", textX, contentY + 25 * uiScale);
  text("> POTENTIOMETER: ADJUST COMPLEXITY", textX, contentY + 50 * uiScale);
  text("> BUTTON:  RANDOMIZE ARCHITECTURE", textX, contentY + 75 * uiScale);

  closeInstructionBtn.display(centerX, centerY);
  pop();
}

function handleSerial() {
  if (serial.available() > 0) {
    let inString = serial.readUntil('\n');
    if (inString.length > 0) {
      let values = inString.trim().split(',');
      sensors.update(values);
    }
  }
}

function mousePressed() {
  if (isInstructionsVisible) {
    if (closeInstructionBtn.isClicked(mouseX - width/2, mouseY - height/2)) {
      closeInstructionBtn.onClick();
      return; 
    }
    
    let iW = 400 * uiScale;
    let iH = 260 * uiScale;
    let boxLeft = width/2 - iW/2;
    let boxRight = width/2 + iW/2;
    let boxTop = height/2 - iH/2;
    let boxBottom = height/2 + iH/2;
    
    if (mouseX < boxLeft || mouseX > boxRight || mouseY < boxTop || mouseY > boxBottom) {
      isInstructionsVisible = false;
    }
    return; 
  }

  if (isMenuVisible) {
    for (let btn of buttons) {
      if (btn.isClicked(mouseX, mouseY, menuX + 10 * uiScale)) {
        btn.onClick();
        return;
      }
    }
  } else {
    if (showBtn.isClicked(mouseX, mouseY, showBtnX)) {
      showBtn.onClick();
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateUIScale();
  let newPg = createGraphics(windowWidth, windowHeight);
  newPg.colorMode(HSB, 360, 100, 100);
  newPg.image(pg, 0, 0); 
  pg = newPg;
  initUI();
}
