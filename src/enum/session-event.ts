/**
 * Events recorded directly against a session through
 * {@link SessionEvents.create}.
 *
 * These cover moments in the visitor's journey that no other resource reports:
 * which page they are on, and how far they have got through identity
 * verification. Funnel
 * events tied to a specific record - intake steps, cart changes, checkout
 * states - are recorded by their own resources, not here. Any value outside
 * this list is rejected by the server.
 */
export const SessionEvent = Object.freeze({
  /** The visitor opened a page. Requires a `page` describing it. */
  PageView: 'page_view',
  /** The visitor started identity verification. Becomes the session's `last_step`. */
  IdentityVerificationInitiated: 'identity_verification_initiated',
  /**
   * The visitor moved through a step of identity verification, e.g. uploaded a
   * document. Becomes the session's `last_step`.
   */
  IdentityVerificationInProgress: 'identity_verification_inprogress',
  /** The visitor finished identity verification. Becomes the session's `last_step`. */
  IdentityVerificationCompleted: 'identity_verification_completed',
} as const);

/** Any session-event wire value. A bare string literal satisfies this type. */
export type SessionEvent = (typeof SessionEvent)[keyof typeof SessionEvent];
