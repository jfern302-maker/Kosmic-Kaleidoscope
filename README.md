# Kosmic Kaleidoscope: Retro-Futurist 3D Tunnel

```
   _________________________________________________
  | [][][][][][][][][][][][][][][][][][][][][][][] |
  | []                                          [] |
  | []     K O S M I C   K A L E I D O S C O P E   [] |
  | []           SYSTEM VERSION 1.0             [] |
  | []__________________________________________[] |
  |_________________________________________________|
```

Welcome to the **Kosmic Kaleidoscope**, an immersive, interactive 3D light machine. This project utilizes the Web Serial API to bridge physical hardware (Arduino, Joystick, Potentiometer) with a high-performance p5.js visual engine. 

Enter an infinite tunnel of shifting geometry, steer through the Z-axis, and manipulate the fabric of reality using retro-inspired tactical controls.

---

## `//-` Visual Experience

> INITIATING VISUAL PROTOCOLS...

*   **3D Tunnel Engine:** A 6-layer deep kaleidoscope system simulating movement through space.
*   **90s Retro Aesthetic:** A "Nintendo Screen Green" UI featuring monochromatic palettes, CRT scanlines, and a command-line terminal interface.
*   **Motion Trails:** High-persistence fading effects that create ghostly light paths as you travel.
*   **Reactive Architecture:** Fully responsive UI that scales to any browser window size.

---

## `//-` Hardware Interface

> LINKING ANALOG INPUT DEVICES...

*   **1 x Arduino Uno** (or compatible)
*   **1 x 2-Axis Joystick** (KY-023)
*   **1 x 10k Potentiometer**
*   **1 x Tactical Button** (Integrated in Joystick)

### Wiring Diagram
*   **Joystick X (Left/Right):** `A0`
*   **Joystick Y (Forward/Back):** `A1`
*   **Joystick SW (Randomize):** `D2`
*   **Potentiometer (Reflections):** `A2`

---

## `//-` System Controls

> COMMAND INPUTS RECOGNIZED...

*   **STEER (Joystick L/R):** Lean the tunnel left or right to "drive" through the geometry. This also accelerates or reverses the automatic color cycle.
*   **THROTTLE (Joystick F/B):** Accelerate forward into the tunnel or reverse to slow down. The system maintains a constant slow forward drift by default.
*   **COMPLEXITY (Potentiometer):** Rotate to increase or decrease the number of reflections (segments) in the kaleidoscope.
*   **RANDOMIZE (Button Press):** Instantly jumble the tunnel's architecture, choosing new primitive shapes (Square, Circle, Triangle, Star) and unique rotation speeds for every layer.

---

## `//-` Software Setup

> EXECUTING DEPLOYMENT SEQUENCE...

1.  **Arduino:** Upload the provided C++ code via **PlatformIO** to your board.
2.  **Web Sketch:** Launch `index.html` using a local server (e.g., VS Code **Live Server**).
3.  **Establish Link:** Click the **"CONNECT SERIAL"** button in the Kosmic Kaleidoscope control center to begin the data stream.
4.  **Manual:** Use the **"INSTRUCTIONS"** button for a live refresher on the flight controls.

---

## `//-` Technical Architecture

> ANALYZING SYSTEM CORE...

*   **Object-Oriented Design:** The system is built on modular `Kaleidoscope`, `CustomButton`, and `SensorData` classes, making it highly scalable and easy to extend.
*   **Buffered Rendering:** Uses `p5.Graphics` for trail persistence, allowing the UI to remain crisp while the visuals fade smoothly.
*   **Lerp Physics:** Smooth interpolation is used for menu animations, tunnel steering, and self-centering mechanics.

```
 [ TERMINAL STATUS: ONLINE ]
 [ SHAPES: DYNAMIC         ]
 [ COLOR:  HEX_ENABLED     ]
```
