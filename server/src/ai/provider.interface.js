/**
 * Abstract contract for LLM providers. No logic lives here.
 *
 * Used by chat moderation now; commentary and "Ask the match" can reuse it.
 *
 * @abstract
 */
export default class AIProvider {
    /**
     * @abstract
     * @param {Object} request
     * @param {string} request.system - Instructions.
     * @param {string} request.input - Untrusted data to act on.
     * @param {number} [request.timeoutMs]
     * @returns {Promise<string>} The model's text reply.
     */
    async generate(request) {
        throw new Error("Method not implemented.");
    }
}