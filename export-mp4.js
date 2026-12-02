import {exportVideo} from './export-video.js';

// Keep the import used by older tabs working across site updates.
export function exportMp4(settings, options) {
  return exportVideo(settings, {...options, format: 'mp4'});
}
