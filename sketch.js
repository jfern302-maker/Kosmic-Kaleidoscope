// Serial Port
let serial;

// Robot state variables
let robotX, robotY;
let robotSize = 50;
let robotHue = 0;
let fuzziness = 0;

// Jumping physics
let isJumping = false;
let jumpVelocity = 0;
const gravity = 0.6;
const jumpPower = -15;
let groundY;

// Variables to hold incoming sensor data
let joyX = 512, joyY = 512, potVal = 0, swState = 1;

function setup() {
  // --- Canvas and UI Setup ---
  let mainCanvas = createCanvas(windowWidth - 280, windowHeight);
  mainCanvas.parent('canvas-container');

  // Set initial robot position
  robotX = width / 2;
  groundY = height - 150;
  robotY = groundY;

  // Use HSB color mode for easy hue-shifting
  colorMode(HSB, 360, 100, 100);

  // --- Button Event Listeners ---
  document.getElementById('btn-connect').addEventListener('click', () => serial.open(9600));
  document.getElementById('btn-jump').addEventListener('click', previewJump);
  document.getElementById('btn-color').addEventListener('click', previewColor);
  document.getElementById('btn-size').addEventListener('click', previewSize);
  document.getElementById('btn-fuzz').addEventListener('click', previewFuzz);
  
  // --- Serial Setup ---
  serial = createSerial();
}

function draw() {
  background(20, 5, 95);

  // Only read from hardware if the serial port is open
  if (serial.opened()) {
    handleSerial();
    updateRobotStateFromHardware();
  }
  
  handleJumping();
  drawRobot();
}

function handleSerial() {
  if (serial.available() > 0) {
    let inString = serial.readUntil('\n');
    if (inString.length > 0) {
      let values = inString.trim().split(',');
      if (values.length >= 4) {
        joyX = parseInt(values[0]);
        joyY = parseInt(values[1]);
        potVal = parseInt(values[2]);
        swState = parseInt(values[3]);
      }
    }
  }
}

// Update the robot's state based on hardware values
function updateRobotStateFromHardware() {
  robotSize = map(joyY, 0, 1023, 150, 20);
  robotHue = map(joyX, 0, 1023, 0, 360);
  fuzziness = map(potVal, 0, 1023, 0, 10);
}

// --- Preview Button Functions ---

function previewJump() {
  // The jump can be previewed anytime
  if (!isJumping) {
    isJumping = true;
    jumpVelocity = jumpPower;
  }
}

function previewColor() {
  // Previews only work if hardware is not connected
  if (!serial.opened()) {
    robotHue = (robotHue + 60) % 360; // Cycle through colors
  }
}

function previewSize() {
  if (!serial.opened()) {
    if (robotSize < 100) {
      robotSize = 150;
    } else {
      robotSize = 50;
    }
  }
}

function previewFuzz() {
  if (!serial.opened()) {
    if (fuzziness > 0) {
      fuzziness = 0;
    } else {
      fuzziness = 8;
    }
  }
}

// --- Core Robot Logic ---

function handleJumping() {
  // Hardware-triggered jump
  if (serial.opened() && swState === 0 && !isJumping) {
    isJumping = true;
    jumpVelocity = jumpPower;
  }

  // If we are jumping, apply physics
  if (isJumping) {
    robotY += jumpVelocity;
    jumpVelocity += gravity;

    if (robotY >= groundY) {
      robotY = groundY;
      isJumping = false;
    }
  }
}

function drawRobot() {
  push();
  translate(robotX, robotY);
  noStroke();

  let fuzzIterations = fuzziness > 1 ? 5 : 1;
  for (let i = 0; i < fuzzIterations; i++) {
    let offsetX = random(-fuzziness, fuzziness);
    let offsetY = random(-fuzziness, fuzziness);

    fill(robotHue, 80, 90);
    rect(offsetX - robotSize / 2, offsetY - robotSize, robotSize, robotSize);

    fill(robotHue, 70, 100);
    rect(offsetX - robotSize * 0.4, offsetY - robotSize * 1.5, robotSize * 0.8, robotSize * 0.6);

    fill(0, 0, 100);
    ellipse(offsetX, offsetY - robotSize * 1.2, robotSize * 0.2, robotSize * 0.2);
  }
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth - 320, windowHeight);
  groundY = height - 150;
  if (!isJumping) {
    robotY = groundY;
  }
}
