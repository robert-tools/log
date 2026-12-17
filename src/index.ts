import * as path from 'path';
import type { COLOR_SET, LogItem, LogOpts } from './index.d';
import { COLOR_SETS, LogType } from './index.config';
import { colors } from '@robert.tools/colors';
import * as readline from 'readline';

// TODO: move to other file
// const isMicrosoft = os.release().toLocaleLowerCase().includes('microsoft');
// const hasLinuxPlattform = process.platform.includes('linux');
// const isVSCode = (process.env.TERM_PROGRAM && process.env.TERM_PROGRAM.includes('vscode'));
// let noEmojis = isMicrosoft && hasLinuxPlattform && (!isVSCode);
// https://stackoverflow.com/questions/9781218/how-to-change-node-jss-console-font-color

/**
 * 🎯 Resolves the color set for the given log type.
 * @param {LogType} type ➡️ The type of log message.
 * @returns {COLOR_SET} 📤 The corresponding color set for the log type.
 */
const getColorSet = (type: LogType): COLOR_SET => {
    const resolvedType = type as keyof typeof COLOR_SETS;
    const colorSet: COLOR_SET = COLOR_SETS[resolvedType] as COLOR_SET;
    return colorSet;
};

/**
 * 🎯 Creates a logger function for the specified log type.
 * @param {LogType} type ➡️ The type of log message.
 * @returns {(msg: string, opts?: LogOpts) => void} 📤 The logger function for the specified log type.
 */
const makeLogger = (type: LogType) => (msg: string, opts?: LogOpts) => {
    LOG.logger(type, msg, opts || { icon: '', newline: false });
};

/**
 * 🎯 Colorizes a message with the specified background and foreground colors.
 * @param {string} msg ➡️ The message to be colorized.
 * @param {string} bg ➡️ The background color.
 * @param {string} fg ➡️ The foreground color.
 * @param {string} pad ➡️ The padding to be applied around the message.
 * @returns {string} 📤 The colorized message as a string.
 */
export const colorize = (msg: string, bg: string, fg: string, pad = '  ') => {
    const colorSet = `${fg}${bg}`;
    // const colorSet = `${pad}${fg} ${bg}${pad}`;
    const result = `${colorSet}${pad}${msg}${pad}${colors.Reset} `;
    // const result = `${colorSet}${pad}${msg}${pad}${colors.Reset} `;
    return msg !== '' ? `${result}` : '';
};

/**
 * 🎯 Calculates the necessary spaces for a log type based on its length and the total length.
 * @param input ➡️ relevant string.
 * @param total ➡️ The total length to compare against for spacing.
 * @returns {string} 📤 The calculated spaces as a string.
 */
export const getSpaces = (input: string, total = 6) => {
    const needSpaces = input.length < total;
    const spaces = needSpaces ? ' '.repeat((total - input.length) / 2) : '';
    return spaces;
};

/**
 * 🎯 The main logging class that provides methods for logging messages with different log types.
 * @class LOG
 * @example
 * LOG.OK('This is an OK message');
 * LOG.FAIL('This is a FAIL message');
 * LOG.WARN('This is a WARN message');
 * LOG.INFO('This is an INFO message');
 */
export class LOG {
    items: LogItem[];
    constructor() {
        this.items = [];
    }
    makeLogger = (type: LogType) => (msg: string, telemetry?: any) => {
        // LOG.logger(type, msg, opts || { icon: '', newline: false });
        this.doLog(type, msg, this.items, telemetry);
    };

    doLog(type: LogType, msg: string, items: LogItem[], telemetry: any = {}) {
        const time = new Date().getTime();
        const logItem: LogItem = {
            message: msg,
            type,
            time,
            telemetry,
        };
        items.push(logItem);
    }
    getItems() {
        return this.items.map((item: LogItem) => {
            return {
                message: item.message,
                type: item.type,
            };
        });
    }
    static colorize = colorize;
    static clearPreviousLine = (line: number = 1) => {
        if (!process.stdout.isTTY) return;
        readline.moveCursor(process.stdout, 0, -line);
        readline.clearLine(process.stdout, 0);
        readline.cursorTo(process.stdout, 0);
    };
    static output = (msg: string) => {
        process.stdout.write(`${msg}`);
    };
    static logger(type: LogType, msg: string, opts?: LogOpts) {
        const color = getColorSet(type);
        const icon = opts?.icon || '';
        const autoPad = opts?.autoPad ?? true;
        const isInline = type === LogType.INLINE || type === LogType.DEFAULT;
        const spaces = getSpaces(type);
        const txt = isInline ? '' : `[${color.id}]`;
        const pad = autoPad ? spaces : '';
        const status = LOG.colorize(txt, color.bg, color.fg, pad);
        const isNewline = type !== LogType.INLINE;
        if (opts?.overwrite) {
            LOG.clearPreviousLine();
        }
        LOG.output(`${status}${icon}${msg}${isNewline ? '\n' : ''}`);
    }
    // static methods
    static OK = makeLogger(LogType.OK);
    static FAIL = makeLogger(LogType.FAIL);
    static WARN = makeLogger(LogType.WARN);
    static INFO = makeLogger(LogType.INFO);
    static DEFAULT = makeLogger(LogType.DEFAULT);
    static INLINE = makeLogger(LogType.INLINE);
    static DEBUG = makeLogger(LogType.DEBUG);
    static NEWLINE = makeLogger(LogType.NEWLINE);

    // instance methods
    OK = this.makeLogger(LogType.OK);
    FAIL = this.makeLogger(LogType.FAIL);
    WARN = this.makeLogger(LogType.WARN);
    INFO = this.makeLogger(LogType.INFO);
    DEFAULT = this.makeLogger(LogType.DEFAULT);
    INLINE = this.makeLogger(LogType.INLINE);
    DEBUG = this.makeLogger(LogType.DEBUG);
}

/**
 * 🎯 Retrieves the caller information from the stack trace.
 * @param {string} [classHint] ➡️ Optional class name hint to prepend to the function name.
 * @param {number} [depth=2] ➡️ The depth in the stack trace to retrieve the caller from.
 * @returns {string} 📤 The formatted caller information in the form `function()@file:line`.
 */
export const getCallerInfo = (
    classHint?: string,
    depth: number = 2
): string => {
    const stack = new Error().stack;
    if (!stack) return '(unknown)';

    const lines = stack.split('\n');
    const callerLine = lines[depth] || '';

    let match = callerLine.match(/at\s+(.*?)\s+\((.+):(\d+):(\d+)\)/);
    if (!match) {
        match = callerLine.match(/\s*at\s+(.*):(\d+):(\d+)/);
        if (!match) return '(unknown)';
        const [, file, line] = match;
        const relFile = path.relative(process.cwd(), file);
        return `anonymous()@${relFile}:${line}`;
    }

    const [, rawFn, file, line] = match;
    const relFile = path.relative(process.cwd(), file);

    const fn = rawFn
        .replace(/^Object\./, '')
        .replace(/^Function\./, '')
        .replace(/<anonymous>/, 'anonymous');

    const finalFn = classHint ? `${classHint}.${fn}` : fn;

    return `${finalFn}()@${relFile}:${line}`;
};
export const CI = getCallerInfo;

/**
 * 🎯 The main logging class that provides methods for logging messages with different log types.
 * @class _LOG
 */
export class _LOG {
    items: LogItem[];
    constructor() {
        this.items = [];
    }
    doLog(type: LogType, msg: string, items: LogItem[], telemetry: any = {}) {
        const time = new Date().getTime();
        const logItem: LogItem = {
            message: msg,
            type,
            time,
            telemetry,
        };
        items.push(logItem);
    }
    getItems() {
        return this.items.map((item: LogItem) => {
            return {
                message: item.message,
                type: item.type,
            };
        });
    }

    OK(msg: string, telemetry: any = {}) {
        this.doLog(LogType.OK, msg, this.items, telemetry);
    }
    FAIL(msg: string, telemetry: any = {}) {
        this.doLog(LogType.FAIL, msg, this.items, telemetry);
    }
    WARN(msg: string, telemetry: any = {}) {
        this.doLog(LogType.WARN, msg, this.items, telemetry);
    }
    INFO(msg: string, telemetry: any = {}) {
        this.doLog(LogType.INFO, msg, this.items, telemetry);
    }
    DEFAULT(msg: string, telemetry: any = {}) {
        this.doLog(LogType.DEFAULT, msg, this.items, telemetry);
    }
    INLINE(msg: string, telemetry: any = {}) {
        this.doLog(LogType.INLINE, msg, this.items, telemetry);
    }
    DEBUG(msg: string, telemetry: any = {}) {
        this.doLog(LogType.DEBUG, msg, this.items, telemetry);
    }
}

/**
 * 🎯 Creates a shortcut function for colorizing text with the specified foreground and background colors.
 * @param {any} text ➡️ The text to colorize.
 * @param {string} keyFg ➡️ The key for the foreground color.
 * @param {string} keyBg ➡️ The key for the background color.
 * @returns {string} 📤 The colorized text.
 */
const shortcut = (text: any, keyFg: string, keyBg: string) => {
    const fg = colors[keyFg as keyof typeof colors] ?? '';
    const bg = colors[keyBg as keyof typeof colors] ?? '';
    return colorize(text + '', fg, bg, '');
};

// shortcuts
export const green = (text: any) => shortcut(text, 'FgGreen', 'BgBlack');
export const yellow = (text: any) => shortcut(text, 'FgYellow', 'BgBlack');
export const red = (text: any) => shortcut(text, 'FgRed', 'BgBlack');
export const white = (text: any) => shortcut(text, 'FgWhite', 'BgBlack');
export const blue = (text: any) => shortcut(text, 'FgBlue', 'BgBlack');
export const magenta = (text: any) => shortcut(text, 'FgMagenta', 'BgBlack');
export const cyan = (text: any) => shortcut(text, 'FgCyan', 'BgBlack');
export const black = (text: any) => shortcut(text, 'FgBlack', 'BgWhite');
