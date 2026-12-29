/**
 * -------------------------------------------------------
 * Client-side API middleware
 * -------------------------------------------------------
 *
 * PURPOSE:
 * Standardized fetch wrapper for browser-side requests.
 *
 * USE IN:
 * - Client Components
 * - Custom hooks
 * - Event handlers
 * - Browser interactions
 *
 * DO NOT USE IN:
 * - Server Components
 * - Server Actions
 * - Route Handlers
 *
 * FEATURES:
 * - JSON serialization
 * - Automatic error normalization
 * - Cookie/session forwarding
 * - Consistent API shape
 *
 * NOTES:
 * - Uses NEXT_PUBLIC_API_URL
 * - Runs in the browser
 * - Cannot access server-only APIs
 * -------------------------------------------------------
 */

import {
  withRetry,
  isRetryableMethod,
  isRetryableStatus,
} from "../utils/retry";
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from "../constants/auth";

/**
 * Public backend API URL exposed to browser.
 */
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

/**
 * Retrieve the access token for the current browser session.
 *
 * Protected API requests use Bearer authentication.
 * Public requests simply proceed without an Authorization header.
 */
function getSessionHeaders() {
  if (typeof window === "undefined") return {};

  try {
    const token = window.localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);

    return token
      ? { Authorization: `Bearer ${token}` }
      : {};
  } catch {
    return {};
  }
}

function clearBrowserSession() {
  if (typeof window === "undefined") return;
  try {
    const hadSession =
      Boolean(window.localStorage.getItem(AUTH_STORAGE_KEYS.user)) ||
      Boolean(window.localStorage.getItem(AUTH_STORAGE_KEYS.accessToken));
    window.localStorage.removeItem(AUTH_STORAGE_KEYS.user);
    window.localStorage.removeItem(AUTH_STORAGE_KEYS.accessToken);
    if (hadSession) {
      window.dispatchEvent(new CustomEvent(AUTH_EVENTS.unauthorized));
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Low-level browser-side fetch wrapper.
 *
 * Handles:
 * - JSON serialization
 * - credential forwarding
 * - standardized error handling
 * - safe non-JSON parsing
 * - retry support
 *
 * @param {string} endpoint Backend API endpoint
 * @param {Object} options Request configuration
 *
 * @returns {Promise<{
 *   data: any,
 *   error: string | null,
 *   status: number
 * }>}
 */
async function clientFetch(endpoint, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},

    retries,
    retryDelay,
  } = options;

  /**
   * Standardized browser fetch configuration.
   */
  const config = {
    method,

    /**
     * Include browser cookies in requests.
     */
    credentials: "include",

    headers: {
      "Content-Type": "application/json",
      ...getSessionHeaders(),
      ...headers,
    },

    /**
     * Serialize request payload if provided.
     */
    ...(body ? { body: JSON.stringify(body) } : {}),
  };

  const canRetry = isRetryableMethod(method);

  try {
    const fetchOperation = () => fetch(`${BASE_URL}${endpoint}`, config);

    const res = canRetry
      ? await withRetry(fetchOperation, {
        retries,
        retryDelay,

        shouldRetry: (response) => isRetryableStatus(response.status),
      })
      : await fetchOperation();

    /**
     * Clear stale browser session on 401 so stateless JWT clients log out immediately.
     */
    if (res.status === 401 && !endpoint.startsWith("/auth/")) {
      clearBrowserSession();
    }

    /**
     * Detect whether response is JSON.
     */
    const contentType = res.headers.get("content-type");

    const isJson = contentType?.includes("application/json");

    /**
     * Safely parse response payload.
     */
    const payload = isJson ? await res.json() : await res.text();

    /**
     * Normalize failed responses.
     */
    if (!res.ok) {
      const message =
        isJson && payload?.message
          ? payload.message
          : `Request failed with status ${res.status}`;

      return {
        data: null,
        error: message,
        status: res.status,
      };
    }

    /**
     * Successful request response.
     */
    return {
      data: payload,
      error: null,
      status: res.status,
    };
  } catch (err) {
    /**
     * Handle network-level failures.
     */
    const message = err instanceof Error ? err.message : "Network error";

    return {
      data: null,
      error: message,
      status: 0,
    };
  }
}

/**
 * High-level browser API client.
 */
export const apiClient = {
  /**
   * Perform a GET request.
   */
  get: (endpoint, headers) =>
    clientFetch(endpoint, {
      method: "GET",
      headers,
    }),

  /**
   * Perform a POST request.
   */
  post: (endpoint, body, headers) =>
    clientFetch(endpoint, {
      method: "POST",
      body,
      headers,
    }),

  /**
   * Perform a PUT request.
   */
  put: (endpoint, body, headers) =>
    clientFetch(endpoint, {
      method: "PUT",
      body,
      headers,
    }),

  /**
   * Perform a PATCH request.
   */
  patch: (endpoint, body, headers) =>
    clientFetch(endpoint, {
      method: "PATCH",
      body,
      headers,
    }),

  /**
   * Perform a DELETE request.
   */
  delete: (endpoint, headers) =>
    clientFetch(endpoint, {
      method: "DELETE",
      headers,
    }),
};
