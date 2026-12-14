// In diagonal coordinates, u runs from the lower-left edge toward the upper-right.
function makeStickerPeel(canvas, portrait, note) {
  const output = canvas.getContext('2d');
  const liftedLayer = document.createElement('canvas');
  const lifted = liftedLayer.getContext('2d');
  if (!output || !lifted) return null;

  const width = portrait.naturalWidth;
  const height = portrait.naturalHeight;
  const diagonal = Math.SQRT1_2;
  const start = Math.floor(-height * diagonal);
  const depth = Math.ceil((width + height) * diagonal);
  const radius = width * .065;
  const front = document.createElement('canvas');
  const underside = document.createElement('canvas');
  front.width = underside.width = depth;
  front.height = underside.height = depth;
  const frontArt = front.getContext('2d');
  const paper = underside.getContext('2d');
  if (!frontArt || !paper) return null;

  frontArt.setTransform(diagonal, diagonal, -diagonal, diagonal, -start, 0);
  frontArt.drawImage(portrait, 0, 0);
  paper.drawImage(front, 0, 0);
  paper.globalCompositeOperation = 'source-in';
  const whitePaper = paper.createLinearGradient(0, 0, depth, 0);
  whitePaper.addColorStop(0, '#fff');
  whitePaper.addColorStop(.65, '#f2efea');
  whitePaper.addColorStop(1, '#fff');
  paper.fillStyle = whitePaper;
  paper.fillRect(0, 0, depth, depth);

  function diagonalTransform(context) {
    const sx = canvas.width / width;
    const sy = canvas.height / height;
    context.setTransform(sx * diagonal, -sy * diagonal, sx * diagonal, sy * diagonal, 0, 0);
  }

  function clear(context) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  function revealNote(fold) {
    const corners = [[0, 0], [width, 0], [width, height], [0, height]];
    const edge = point => (point[0] - point[1]) * diagonal - fold;
    const visible = [];
    corners.forEach((point, index) => {
      const next = corners[(index + 1) % corners.length];
      const a = edge(point);
      const b = edge(next);
      if (a >= 0) visible.push(point);
      if ((a >= 0) === (b >= 0)) return;
      const fraction = a / (a - b);
      visible.push([
        point[0] + (next[0] - point[0]) * fraction,
        point[1] + (next[1] - point[1]) * fraction
      ]);
    });
    note.style.clipPath = visible.length < 3 ? 'inset(100%)'
      : 'polygon(' + visible.map(([x, y]) => (x / width * 100) + '% ' + (y / height * 100) + '%').join(', ') + ')';
  }

  function drawCurl(fold) {
    const mid = fold + radius * Math.PI / 2;
    const end = fold + radius * Math.PI;
    const last = width * .43;
    const project = u => {
      const angle = Math.min(Math.PI, (u - fold) / radius);
      return {
        u: fold + Math.sin(angle) * radius - Math.max(0, u - end),
        lift: (1 - Math.cos(angle)) * radius
      };
    };

    diagonalTransform(lifted);
    let u = Math.max(start, fold);
    while (u < last) {
      // Use narrow strips for the curved part and a single strip for the flat, peeled tail.
      const next = Math.min(last, u < mid ? Math.min(mid, u + 8)
        : u < end ? Math.min(end, u + 8) : last);
      const leading = project(u);
      const trailing = project(next);
      const span = next - u;
      const scale = (trailing.u - leading.u) / span;
      if (Math.abs(scale) > .002) {
        lifted.save();
        lifted.transform(scale, -(trailing.lift - leading.lift) * .24 / span,
          0, 1, leading.u, -leading.lift * .24);
        lifted.drawImage(u >= mid ? underside : front, u - start, 0, span, depth, 0, 0, span, depth);
        lifted.restore();
      }
      u = next;
    }
  }

  return {
    draw(progress) {
      const ratio = Math.min(1.75, window.devicePixelRatio || 1);
      const cssWidth = Math.max(1, canvas.clientWidth);
      const cssHeight = Math.max(1, canvas.clientHeight);
      const pixelWidth = Math.round(cssWidth * ratio);
      const pixelHeight = Math.round(cssHeight * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight ||
          liftedLayer.width !== pixelWidth || liftedLayer.height !== pixelHeight) {
        canvas.width = liftedLayer.width = pixelWidth;
        canvas.height = liftedLayer.height = pixelHeight;
      }

      // These limits start beyond the top-right tip and finish beyond the lower-left edge.
      const fold = width * (.43 - 1.39 * progress);
      clear(output);
      clear(lifted);
      diagonalTransform(output);
      const attached = Math.max(0, fold - start);
      if (attached) output.drawImage(front, 0, 0, attached, depth, start, 0, attached, depth);
      drawCurl(fold);

      output.setTransform(1, 0, 0, 1, 0, 0);
      const shadow = Math.sin(Math.PI * progress);
      output.shadowColor = 'rgba(51, 38, 26, ' + (.26 * shadow) + ')';
      output.shadowBlur = (3 + 10 * shadow) * ratio;
      output.shadowOffsetY = 8 * shadow * ratio;
      output.drawImage(liftedLayer, 0, 0);
      output.shadowColor = 'transparent';
      revealNote(fold);
    }
  };
}
