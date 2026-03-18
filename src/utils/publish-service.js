/**
 * Service to publish temporary blobs to a public URL
 * so they can be viewed by online document viewers (Microsoft/Google).
 */
export const publishService = {
  _withTimeout: async (promise, ms, label) => {
    let timeoutId;
    const timeout = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error(`Timeout after ${ms}ms${label ? ` (${label})` : ''}`)), ms);
    });
    try {
      return await Promise.race([promise, timeout]);
    } finally {
      clearTimeout(timeoutId);
    }
  },

  /**
   * Uploads a blob to a temporary host and returns the public link.
   * @param {Blob} blob The file blob to upload
   * @param {string} fileName The name of the file
   * @returns {Promise<string>} The public URL
   */
  uploadForPreview: async (blob, fileName) => {
    const safeBlob = blob instanceof Blob ? blob : new Blob([blob]);
    const safeName = (fileName || 'presentation.pptx').toString();

    const errors = [];

    // Provider 1: tmpfiles.org (60min expiry, API: file=...)
    try {
      const formData = new FormData();
      formData.append('file', safeBlob, safeName);
      const response = await publishService._withTimeout(
        fetch('https://tmpfiles.org/api/v1/upload', { method: 'POST', body: formData }),
        30_000,
        'tmpfiles.org'
      );
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
      const data = await response.json();
      // Observed formats vary; be flexible:
      // - { status: "success", data: { url: "...", ... } }
      // - { data: { url: "..."} }
      // - { url: "..." }
      const pageUrl = data?.data?.url || data?.url || data?.link;
      if (!pageUrl) throw new Error('No URL in response');

      // tmpfiles often returns a landing page like https://tmpfiles.org/<id>
      // Office/Google viewers are much more reliable when given a direct download URL:
      // https://tmpfiles.org/dl/<id>/<filename>
      if (typeof pageUrl === 'string' && pageUrl.includes('tmpfiles.org')) {
        // If we already got a direct link, use it.
        if (pageUrl.includes('/dl/')) return pageUrl;

        const m = pageUrl.match(/tmpfiles\.org\/(\d+)/i);
        if (m?.[1]) {
          return `https://tmpfiles.org/dl/${m[1]}/${encodeURIComponent(safeName)}`;
        }
      }

      return pageUrl;
    } catch (e) {
      errors.push({ provider: 'tmpfiles.org', error: e });
    }

    // Provider 2: file.io (often blocked; link may auto-delete after download)
    try {
      const formData = new FormData();
      formData.append('file', safeBlob, safeName);
      const response = await publishService._withTimeout(
        fetch('https://file.io/?expires=1d', { method: 'POST', body: formData }),
        30_000,
        'file.io'
      );
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
      const data = await response.json();
      if (!data?.success || !data?.link) throw new Error(data?.message || 'Upload failed');
      return data.link;
    } catch (e) {
      errors.push({ provider: 'file.io', error: e });
    }

    // Provider 3: transfer.sh (PUT, returns URL as plain text)
    try {
      const target = `https://transfer.sh/${encodeURIComponent(safeName)}`;
      const response = await publishService._withTimeout(
        fetch(target, { method: 'PUT', body: safeBlob }),
        30_000,
        'transfer.sh'
      );
      if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
      const url = (await response.text()).trim();
      if (!/^https?:\/\//i.test(url)) throw new Error('No URL in response');
      return url;
    } catch (e) {
      errors.push({ provider: 'transfer.sh', error: e });
    }

    const msg = errors
      .map(({ provider, error }) => `${provider}: ${error?.message || String(error)}`)
      .join(' | ');
    const agg = new Error(`All upload providers failed. ${msg}`);
    agg.cause = errors;
    console.error("Publishing error:", agg);
    throw agg;
  }
};
