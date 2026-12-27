export interface ThrownDetails {
  name: string;
  /** undefined when the value is an object without a message */
  message: string | undefined;
  stack: string;
  isError: boolean;
}

const getString = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

/** Anything can be thrown, and the properties of an error can be changed. */
export const parseThrown = (thrown: unknown): ThrownDetails => {
  if (
    thrown === null ||
    (typeof thrown !== "object" && typeof thrown !== "function")
  ) {
    return {
      name: "Error",
      message: String(thrown),
      stack: "",
      isError: false,
    };
  }

  const { name, message, stack } = thrown as Record<string, unknown>;
  return {
    name: (typeof thrown === "object" && getString(name)) || "Error",
    message: getString(message),
    stack: getString(stack) ?? "",
    isError: Error.isError(thrown) || thrown instanceof Error,
  };
};
