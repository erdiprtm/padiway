import { en } from './i18n';
type Dict = typeof en;
type Contrast = 'off' | 'high' | 'dark' | 'light';
export interface State {
    textSize: number;
    spacing: number;
    contrast: Contrast;
    easy: boolean;
    font: boolean;
    motion: boolean;
    guide: boolean;
    dataSaver: boolean;
    reading: boolean;
    cursor: boolean;
    saturation: number;
    align: boolean;
    rate: number;
    lang: string;
}
export interface Options {
    lang?: string;
    position?: 'left' | 'right' | 'none';
    color?: string;
    offsetX?: number;
    offsetY?: number;
    trigger?: string;
    skipLink?: boolean;
    storageKey?: string;
    key?: string;
    api?: string;
    brandName?: string;
    brandLogo?: string;
    brandUrl?: string;
}
export interface ProHooks {
    footer?(): string | null;
    section?(): string;
    act?(name: string, btn: HTMLElement): boolean;
    pageClick?(e: MouseEvent): boolean;
    destroy?(): void;
}
export type ProFactory = (pw: Padiway) => ProHooks | Promise<ProHooks | null> | null;
export declare function setI18nBase(url: string): void;
export declare function loadLanguage(code: string): Promise<void>;
export declare class Padiway {
    state: State;
    opts: Required<Pick<Options, 'position' | 'color' | 'offsetX' | 'offsetY' | 'skipLink' | 'storageKey'>> & Omit<Options, 'position' | 'color' | 'offsetX' | 'offsetY' | 'skipLink' | 'storageKey'>;
    pro: ProHooks | null;
    private host;
    private root;
    private pageStyle;
    private sizeOrig;
    private observer?;
    private mutTimer;
    private destroyed;
    private speaking;
    private lastFocus;
    private listeners;
    constructor(options?: Options);
    static registerPro(f: ProFactory): void;
    private startPro;
    /** Shadow root of the panel, for Pro UI. */
    get ui(): ShadowRoot;
    /** Re-draw the panel. */
    refresh(): void;
    /** Read text aloud in the given language, with the visitor's speed. */
    say(text: string, lang?: string): Promise<void>;
    /** Stop reading aloud. */
    hush(): void;
    /** Main text of the page, without the toolbar or navigation. */
    pageText(max?: number): {
        text: string;
        lang: string;
    };
    private load;
    private clean;
    private save;
    get t(): Dict;
    set<K extends keyof State>(key: K, value: State[K]): void;
    open(): void;
    close(): void;
    private setExpanded;
    toggle(): void;
    reset(): void;
    destroy(): void;
    static addLanguage(code: string, dict: Partial<Dict>, name?: string): void;
    static get languages(): string[];
    setLanguage(code: string): Promise<void>;
    private get panel();
    private get trigger();
    private on;
    private mount;
    private render;
    private footBrand;
    private profileOn;
    private headings;
    private outlineHtml;
    private onUiClick;
    private applyAll;
    private applyDynamic;
    private applyTextSize;
    private applyDataSaver;
    private revealMedia;
    private addSkipLink;
    private moveGuide;
    private voiceFor;
    private textLang;
    private voicesReady;
    private speak;
    private setSpeaking;
    private stopSpeech;
    private noVoice;
    private chunk;
    private readPage;
    private onPageClick;
}
declare global {
    interface Window {
        padiway?: Padiway;
        Padiway?: typeof Padiway;
    }
}
export declare function init(options?: Options): Padiway;
export declare function optionsFromScript(el: HTMLOrSVGScriptElement | null): Options | null;
export {};
