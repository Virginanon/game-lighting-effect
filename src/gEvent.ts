function createCanvasElement(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export const mosaicBgCanvas = createCanvasElement(320, 200);
export const pureColorBgCanvas = createCanvasElement(320, 200);

export interface GEvent {
  readonly pattern: string | RegExp | (string | RegExp)[] | ((rawEvt: string) => boolean);
  readonly switcher: string;
  readonly canvas: HTMLCanvasElement;
  readonly lightEffect: (rawEvt: string) => void;
  readonly tick?: (timestamp: DOMHighResTimeStamp) => void;
}

export type CreateGEventOptions = {
  -readonly [P in keyof Omit<GEvent, 'canvas'>]: GEvent[P];
} & ThisType<
  {
    -readonly [P in keyof Omit<GEvent, 'canvas'>]: GEvent[P];
  } & { canvas: HTMLCanvasElement }
>;

interface WindowMessageData {
  type: string;
  data:
    | {
        type: 'image';
        data: string;
      }
    | {
        type: 'text';
        events: string[];
      };
}

export const gEvents: GEvent[] = [];
let isListening = false;

export function createGEvent(options: CreateGEventOptions) {
  const gEvent: GEvent = {
    canvas: createCanvasElement(320, 200),
    ...options,
  };
  return gEvent;
}

export function listening(gameName: string, gEventBeListened: GEvent[]) {
  if (isListening) {
    return;
  }
  isListening = true;

  gEvents.push(...gEventBeListened);

  window.addEventListener('message', (message: MessageEvent<WindowMessageData | undefined>) => {
    if (message.data && message.data.type === gameName) {
      const gEventsData = message.data.data;

      if (gEventsData.type === 'image') {
        const img = new Image(320, 200);
        img.src = gEventsData.data;
        img.addEventListener('load', () => {
          const mosaicBgCtx = mosaicBgCanvas.getContext('2d')!;
          mosaicBgCtx.clearRect(0, 0, mosaicBgCanvas.width, mosaicBgCanvas.height);
          mosaicBgCtx.drawImage(img, 0, 0, img.width, img.height, 0, 0, mosaicBgCanvas.width, mosaicBgCanvas.height);
        });
      }

      if (gEventsData.type === 'text') {
        for (const rawEvt of gEventsData.events) {
          console.log(`${gameName}.js received event: ${rawEvt}`);

          const triggered = gEvents.find(({ pattern }) => {
            if (typeof pattern === 'function') {
              return pattern(rawEvt);
            }

            for (const p of Array.isArray(pattern) ? pattern : [pattern]) {
              if ((typeof p === 'string' && p === rawEvt) || (p instanceof RegExp && !!rawEvt.match(p))) {
                return true;
              }
            }
            return false;
          });
          if (!triggered) {
            console.log(`${gameName}.js cannot handle this event: ${rawEvt}`);
            continue;
          }

          gEvents.push(gEvents.splice(gEvents.indexOf(triggered), 1)[0]);
          triggered.lightEffect(rawEvt);
        }
      }
    } else {
      console.error('unknown message data:');
      console.error(message.data);
    }
  });
}
