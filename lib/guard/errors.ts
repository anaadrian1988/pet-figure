/** Thrown by a provider when the safety checker flags the result. The money is spent; the visitor's try is given back. */
export class UnsafeContentError extends Error {
  constructor() {
    super("The provider's safety checker flagged the result");
    this.name = "UnsafeContentError";
  }
}
