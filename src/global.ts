declare global {
  var bg_mode: 'pure_color' | 'mosaic';
  var bg_color: string;

  interface Window {
    bg_mode: 'pure_color' | 'mosaic';
    bg_color: string;
  }
}
