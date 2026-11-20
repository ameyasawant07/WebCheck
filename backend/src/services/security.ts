import net from 'net';

export interface ValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  error?: string;
}

/**
 * Validates a target URL against SSRF, dangerous protocols, and private network ranges.
 */
export function validateTargetUrl(rawUrl: string): ValidationResult {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, error: 'URL must be a non-empty string.' };
  }

  const trimmed = rawUrl.trim();

  let parsed: URL;
  try {
    // If no protocol scheme was provided (e.g. "example.com"), add https://
    const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
    const urlWithProtocol = hasScheme ? trimmed : `https://${trimmed}`;
    parsed = new URL(urlWithProtocol);
  } catch (_e) {
    return { valid: false, error: 'Invalid URL format. Please provide a valid web address.' };
  }

  // 1. Restrict protocols to http and https only
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: `Protocol "${parsed.protocol}" is not permitted. Only HTTP and HTTPS are allowed.`,
    };
  }

  const hostname = parsed.hostname.toLowerCase();

  // 2. Reject localhost and local domains
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname === '0.0.0.0' ||
    hostname === 'broadcast'
  ) {
    return {
      valid: false,
      error: 'Access to localhost and internal hostnames is blocked for security (SSRF prevention).',
    };
  }

  // 3. Reject IP literals if they fall within private, loopback, or link-local ranges
  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIP(hostname)) {
      return {
        valid: false,
        error: `Scanning private, loopback, or reserved IP addresses (${hostname}) is blocked.`,
      };
    }
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
  };
}

/**
 * Checks whether an IP address belongs to RFC 1918, loopback, link-local, or reserved blocks.
 */
export function isPrivateOrReservedIP(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map((p) => parseInt(p, 10));
    if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
      return true;
    }

    // 127.0.0.0/8 (Loopback)
    if (parts[0] === 127) return true;

    // 10.0.0.0/8 (Private)
    if (parts[0] === 10) return true;

    // 172.16.0.0/12 (Private: 172.16.0.0 - 172.31.255.255)
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;

    // 192.168.0.0/16 (Private)
    if (parts[0] === 192 && parts[1] === 168) return true;

    // 169.254.0.0/16 (Link-Local / APIPA / Cloud metadata)
    if (parts[0] === 169 && parts[1] === 254) return true;

    // 0.0.0.0/8 (Current network)
    if (parts[0] === 0) return true;

    // 224.0.0.0/4 (Multicast) & 240.0.0.0/4 (Reserved)
    if (parts[0] >= 224) return true;

    return false;
  }

  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    // ::1 loopback
    if (normalized === '::1' || normalized === '0:0:0:0:0:0:0:1') return true;
    // fe80::/10 link-local
    if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) return true;
    // fc00::/7 unique local
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    return false;
  }

  return false;
}
