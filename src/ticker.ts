import { mosaicBgCanvas, pureColorBgCanvas, gEvents } from './gEvent.js';

let isStarted = false;

export function startTicker(mainCanvas: HTMLCanvasElement) {
  if (isStarted) {
    return;
  }
  isStarted = true;
  const mainCanvasCtx = mainCanvas.getContext('2d');

  function render(timestamp: DOMHighResTimeStamp) {
    if (!mainCanvasCtx) {
      throw new Error('cannot get canvas 2D rendering context');
    }
    mainCanvasCtx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);

    try {
      if (bg_mode === 'mosaic') {
        mainCanvasCtx.drawImage(
          mosaicBgCanvas,
          0,
          0,
          mosaicBgCanvas.width,
          mosaicBgCanvas.height,
          0,
          0,
          mainCanvas.width,
          mainCanvas.height,
        );
      }

      if (bg_mode === 'pure_color') {
        const pureColorBgCtx = pureColorBgCanvas.getContext('2d')!;
        pureColorBgCtx.clearRect(0, 0, pureColorBgCanvas.width, pureColorBgCanvas.height);
        pureColorBgCtx.fillStyle = bg_color;
        pureColorBgCtx.fillRect(0, 0, pureColorBgCanvas.width, pureColorBgCanvas.height);

        mainCanvasCtx.drawImage(
          pureColorBgCanvas,
          0,
          0,
          pureColorBgCanvas.width,
          pureColorBgCanvas.height,
          0,
          0,
          mainCanvas.width,
          mainCanvas.height,
        );
      }
    } catch (_) {}

    for (const gEvent of gEvents) {
      try {
        if (!(window as unknown as Window & Record<string, boolean>)[gEvent.switcher]) {
          continue;
        }

        gEvent.tick && gEvent.tick(timestamp);
        mainCanvasCtx.drawImage(
          gEvent.canvas,
          0,
          0,
          gEvent.canvas.width,
          gEvent.canvas.height,
          0,
          0,
          mainCanvas.width,
          mainCanvas.height,
        );
      } catch (_) {}
    }

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}
