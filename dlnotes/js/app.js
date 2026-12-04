let nodes = [];
let layers = [5, 8, 8, 4]; // Configuration of neurons per layer
let signals = [];
const networkHeight = 300;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let animationPaused = false;

function setup() {
  const container = document.getElementById('canvas-container');
  const canvas = createCanvas(container.clientWidth, networkHeight);
  canvas.parent(container);
  initNodes();

  const toggle = document.getElementById('network-toggle');
  toggle.hidden = reducedMotion.matches;
  if (reducedMotion.matches) noLoop();

  toggle.addEventListener('click', () => {
    animationPaused = !animationPaused;
    toggle.textContent = animationPaused ? 'Play animation' : 'Pause animation';
    updateNetworkMotion();
  });

  reducedMotion.addEventListener('change', () => {
    toggle.hidden = reducedMotion.matches;
    updateNetworkMotion();
  });
}

function updateNetworkMotion() {
  if (animationPaused || reducedMotion.matches) {
    noLoop();
    signals = [];
    redraw();
  } else {
    loop();
  }
}

function windowResized() {
  const container = document.getElementById('canvas-container');
  resizeCanvas(container.clientWidth, networkHeight, true);
  initNodes();
  if (!isLooping()) redraw();
}

function initNodes() {
  nodes = [];
  signals = [];
  const layerCount = layers.length;
  // Calculate spacing to center the network
  const layerGap = width / (layerCount + 0.5);

  for (let l = 0; l < layerCount; l++) {
    const nodeCount = layers[l];
    const nodeGap = height / (nodeCount + 1);

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: (l * layerGap) + (layerGap / 1.2),
        y: (i + 1) * nodeGap,
        layer: l
      });
    }
  }
}

function draw() {
  clear(); // Transparent background — blends with the --primary container
  const animateSignals = isLooping() && frameCount % 5 === 0;

  // Draw faint rose connections between layers.
  stroke(194, 93, 123, 50);
  strokeWeight(1);

  for (let i = 0; i < nodes.length; i++) {
    const n1 = nodes[i];
    // Connect to all nodes in the immediate next layer
    for (let j = 0; j < nodes.length; j++) {
      const n2 = nodes[j];
      if (n2.layer === n1.layer + 1) {
        line(n1.x, n1.y, n2.x, n2.y);

        // Randomly spawn a signal traveling this connection
        if (animateSignals && random() < 0.01) {
          signals.push({
            x: n1.x,
            y: n1.y,
            targetX: n2.x,
            targetY: n2.y,
            progress: 0,
            speed: random(0.02, 0.05)
          });
        }
      }
    }
  }

  // Update and draw the moving signals.
  noStroke();
  fill(194, 93, 123);
  for (let i = signals.length - 1; i >= 0; i--) {
    const s = signals[i];
    s.progress += s.speed;

    // Linear interpolation for movement
    const cx = lerp(s.x, s.targetX, s.progress);
    const cy = lerp(s.y, s.targetY, s.progress);

    ellipse(cx, cy, 6, 6);

    if (s.progress >= 1) {
      signals.splice(i, 1);
    }
  }

  // Draw Neurons
  for (let n of nodes) {
    stroke(107, 85, 96); // --ink-soft
    strokeWeight(1);
    fill(248, 232, 232); // --primary pale rose
    ellipse(n.x, n.y, 14, 14);

    // Add a lavender center to each neuron.
    noStroke();
    fill(142, 127, 160);
    ellipse(n.x, n.y, 8, 8);
  }
}
