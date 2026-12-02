'use strict';

const interfaceStrings = {
  ru: {
    pageTitle: 'Заставка РТР — редактор',
    brand: 'ВГТРК',
    onDevice: 'Обработка на устройстве',
    language: 'Язык интерфейса',
    heading: 'Заставка РТР',
    preview: 'Предпросмотр',
    stage: 'Кадр заставки',
    play: 'Воспроизвести',
    pause: 'Пауза',
    replay: 'С начала',
    frame: 'Кадр',
    seconds: value => `${value} с`,
    sound: 'Звук',
    previewSound: 'Звук в предпросмотре',
    content: 'Содержание',
    reset: 'Сбросить',
    titleLabel: 'Текст синей плашки',
    emblem: 'Векторная эмблема',
    customSvg: 'Свой SVG',
    uploadSvg: 'Загрузить свой SVG',
    colors: 'Цвета',
    blue: 'Плашка',
    red: 'Куб',
    textColor: 'Текст',
    markColor: 'Эмблема',
    backgroundColor: 'Фон',
    lightColor: 'Засветка',
    save: 'Скачать настройки',
    open: 'Открыть настройки',
    export: 'Экспорт видео',
    format: 'Формат',
    resolution: 'Разрешение',
    duration: 'Длительность',
    frameRate: 'Частота кадров',
    fiveSeconds: '5 с',
    fps: '25 кадр/с',
    downloadVideo: 'Скачать',
    progress: 'Ход экспорта видео',
    cancel: 'Отменить',
    downloadAgain: 'Скачать ещё раз',
    uploadLimit: 'Выберите SVG размером до 400 КБ.',
    invalidSvg: 'Файл должен содержать корректный SVG.',
    svgSize: 'У SVG должен быть viewBox или размеры в пикселях.',
    logoLoadFailed: 'Не удалось загрузить эмблему.',
    svgReadFailed: 'Не удалось прочитать SVG.',
    invalidSettings: 'Неверный формат файла настроек.',
    titleLimit: 'Текст должен содержать до 100 символов.',
    unknownEmblem: 'Неизвестная эмблема.',
    invalidColor: key => `Неверный цвет в поле «${uiText(key)}».`,
    missingSvg: 'В настройках отсутствует SVG.',
    uploaded: name => `Загружен ${name}`,
    settingsFile: 'настройки-заставки.json',
    settingsSaved: 'Настройки готовы.',
    settingsLoaded: 'Настройки загружены.',
    settingsReset: 'Исходные настройки восстановлены.',
    exportPreparing: 'Подготовка экспорта…',
    exportFileProtocol: 'Откройте конструктор на GitHub Pages, чтобы скачать видео.',
    exportRendering: 'Рендер заставки…',
    exportSoftware: 'Рендер заставки программным кодировщиком…',
    exportAssembly: format => `Сборка ${format}…`,
    exportFile: 'Заставка РТР',
    exportReady: format => `Файл ${format} готов.`,
    exportCanceled: 'Экспорт отменён.',
    exportFailed: 'Не удалось создать видео. Попробуйте ещё раз.',
    exportAssets: 'Не удалось загрузить ресурсы для экспорта.',
    exportSceneFailed: 'Сцена для экспорта не загрузилась.',
    exportCodec: 'Не удалось закодировать видео H.264.',
    exportWebmCodec: 'Не удалось закодировать WebM. Выберите MP4 или откройте конструктор в другом браузере.',
    exportFrameFailed: frame => `Не удалось отрисовать кадр ${frame} для экспорта.`,
    exportAudio: 'Звуковая дорожка для экспорта недоступна.',
    fontFailed: 'Шрифт Russia не загрузился.',
  },
  en: {
    pageTitle: 'RTR bumper editor',
    brand: 'VGTRK',
    onDevice: 'On-device processing',
    language: 'Interface language',
    heading: 'RTR bumper',
    preview: 'Preview',
    stage: 'Bumper frame',
    play: 'Play',
    pause: 'Pause',
    replay: 'Restart',
    frame: 'Frame',
    seconds: value => `${value} s`,
    sound: 'Sound',
    previewSound: 'Preview sound',
    content: 'Content',
    reset: 'Reset',
    titleLabel: 'Blue panel text',
    emblem: 'Vector emblem',
    customSvg: 'Custom SVG',
    uploadSvg: 'Upload custom SVG',
    colors: 'Colors',
    blue: 'Panel',
    red: 'Cube',
    textColor: 'Text',
    markColor: 'Emblem',
    backgroundColor: 'Background',
    lightColor: 'Glow',
    save: 'Download settings',
    open: 'Open settings',
    export: 'Video export',
    format: 'Format',
    resolution: 'Resolution',
    duration: 'Duration',
    frameRate: 'Frame rate',
    fiveSeconds: '5 s',
    fps: '25 fps',
    downloadVideo: 'Download',
    progress: 'Video export progress',
    cancel: 'Cancel',
    downloadAgain: 'Download again',
    uploadLimit: 'Choose an SVG file up to 400 KB.',
    invalidSvg: 'The file must contain a valid SVG.',
    svgSize: 'The SVG needs a viewBox or pixel dimensions.',
    logoLoadFailed: 'Could not load the emblem.',
    svgReadFailed: 'Could not read the SVG file.',
    invalidSettings: 'The settings file has an invalid format.',
    titleLimit: 'The text must be 100 characters or fewer.',
    unknownEmblem: 'Unknown emblem.',
    invalidColor: key => `The “${uiText(key)}” color is invalid.`,
    missingSvg: 'The settings file is missing its SVG.',
    uploaded: name => `Loaded ${name}`,
    settingsFile: 'bumper-settings.json',
    settingsSaved: 'Settings are ready.',
    settingsLoaded: 'Settings loaded.',
    settingsReset: 'Default settings restored.',
    exportPreparing: 'Preparing export…',
    exportFileProtocol: 'Open the constructor on GitHub Pages to download the video.',
    exportRendering: 'Rendering the bumper…',
    exportSoftware: 'Rendering with the software encoder…',
    exportAssembly: format => `Building the ${format} file…`,
    exportFile: 'RTR bumper',
    exportReady: format => `${format} is ready.`,
    exportCanceled: 'Export canceled.',
    exportFailed: 'Could not create the video. Please try again.',
    exportAssets: 'Could not load the export assets.',
    exportSceneFailed: 'Could not load the export scene.',
    exportCodec: 'Could not encode the video in H.264.',
    exportWebmCodec: 'Could not encode WebM. Choose MP4 or open the constructor in another browser.',
    exportFrameFailed: frame => `Could not render frame ${frame} for export.`,
    exportAudio: 'The export soundtrack is unavailable.',
    fontFailed: 'Could not load the Russia font.',
  },
};

const languageStorageKey = 'vgtrk-bumper-language';
const secondsFormat = {
  ru: new Intl.NumberFormat('ru', {minimumFractionDigits: 2, maximumFractionDigits: 2}),
  en: new Intl.NumberFormat('en', {minimumFractionDigits: 2, maximumFractionDigits: 2}),
};
const interfaceStatuses = new Map();
let interfaceLanguage = 'ru';

function uiText(key, value) {
  const entry = interfaceStrings[interfaceLanguage][key];
  return typeof entry === 'function' ? entry(value) : entry;
}

function uiSeconds(value) {
  return uiText('seconds', secondsFormat[interfaceLanguage].format(value));
}

class InterfaceError extends Error {
  constructor(key, value) {
    super(uiText(key, value));
    this.interfaceMessage = {key, value};
  }
}

function uiStatus(id, key, value) {
  interfaceStatuses.set(id, {key, value});
  const output = document.getElementById(id);
  output.textContent = uiText(key, value);
  output.hidden = false;
}

function uiErrorStatus(id, error, fallback) {
  // The export iframe has its own global objects, so match the message key.
  const message = error?.interfaceMessage;
  if (message && Object.hasOwn(interfaceStrings[interfaceLanguage], message.key)) {
    uiStatus(id, message.key, message.value);
  } else {
    uiStatus(id, fallback);
  }
}

function setInterfaceLanguage(language) {
  interfaceLanguage = Object.hasOwn(interfaceStrings, language) ? language : 'ru';
  document.documentElement.lang = interfaceLanguage;
  document.title = uiText('pageTitle');
  for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = uiText(node.dataset.i18n);
  for (const node of document.querySelectorAll('[data-i18n-aria]')) node.setAttribute('aria-label', uiText(node.dataset.i18nAria));
  for (const node of document.querySelectorAll('[data-i18n-title]')) node.title = uiText(node.dataset.i18nTitle);
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === interfaceLanguage));
  }
  for (const [id, {key, value}] of interfaceStatuses) uiStatus(id, key, value);
  document.dispatchEvent(new Event('interface-language'));
}

for (const button of document.querySelectorAll('[data-language]')) {
  button.addEventListener('click', () => {
    setInterfaceLanguage(button.dataset.language);
    try { localStorage.setItem(languageStorageKey, interfaceLanguage); } catch {}
  });
}
let savedLanguage;
try { savedLanguage = localStorage.getItem(languageStorageKey); } catch {}
setInterfaceLanguage(savedLanguage);
