import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseStackTrace } from "errorstacks";
import type { ThrownDetails } from "./parseThrown.ts";

interface ParsedFile {
  fileName?: string;
  contents?: string;
}

interface ParsedFrame {
  fileName?: string;
  lineNumber?: number | null;
  columnNumber?: number | null;
  isNative?: boolean;
  isEval?: boolean;
  functionName?: string;
  file?: ParsedFile | false;
}

const normalizePosition = (value: number): number | null =>
  value >= 0 ? value : null;

const toLocalPath = (fileName: string): string | undefined => {
  if (fileName.startsWith("file://")) {
    try {
      return fileURLToPath(fileName);
    } catch {
      return undefined;
    }
  }
  return fileName.startsWith("/") ? fileName : undefined;
};

const readFile = (
  fileName: string,
  cache: Map<string, ParsedFile | false>,
): ParsedFile | false => {
  const cached = cache.get(fileName);
  if (cached !== undefined) return cached;

  try {
    const file: ParsedFile = {
      fileName,
      contents: readFileSync(fileName).toString(),
    };
    cache.set(fileName, file);
    return file;
  } catch {
    cache.set(fileName, false);
    return false;
  }
};

/**
 * The stack starts with the message, which can hold text sent by a client. A
 * part of it that looks like a frame ("not found at /etc/passwd:1:1") must not
 * be parsed as one: its file would be read and shown.
 *
 * @returns undefined when the frames cannot be told apart from the message,
 * changed after the error was created
 */
const removeMessage = (stack: string, message: string): string | undefined => {
  // "Error: message" on the first line: the error had one when it was created
  const hadMessage = stack.split("\n", 1)[0]!.includes(":");
  if (!message) return hadMessage ? undefined : stack;
  const end = `${stack}\n`.indexOf(`${message}\n`);
  return end === -1 ? undefined : stack.slice(end + message.length);
};

const parseErrorStack = ({
  isError,
  message,
  stack,
}: ThrownDetails): ParsedFrame[] => {
  const cache = new Map<string, ParsedFile | false>();
  // The stack of an object that is not an error, such as a parsed JSON
  // response, can name any file.
  const frames =
    isError && message !== undefined
      ? removeMessage(stack, message)
      : undefined;

  return parseStackTrace(frames ?? stack).map((frame): ParsedFrame => {
    const isNative = frame.type === "native";
    const isEval = frame.raw.includes("eval at ");
    const fileName = frame.fileName || undefined;

    const parsed: ParsedFrame = {
      fileName,
      lineNumber: normalizePosition(frame.line),
      columnNumber: normalizePosition(frame.column),
      isNative,
      isEval,
      functionName: frame.name || undefined,
    };

    if (frames !== undefined && !isNative && !isEval && fileName) {
      const localPath = toLocalPath(fileName);
      if (localPath) parsed.file = readFile(localPath, cache);
    }

    return parsed;
  });
};

export default parseErrorStack;
