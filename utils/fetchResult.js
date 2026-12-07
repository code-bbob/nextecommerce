import customFetch from "@/utils/customFetch";

// customFetch throws { response: { status, data } } on any non-2xx reply, so callers that check
// res.ok never see the server's message. This turns that throw back into a response-like object.
export default async function fetchResult(url, options) {
  try {
    return await customFetch(url, options);
  } catch (e) {
    if (e && e.response) {
      const { status, data } = e.response;
      return { ok: false, status, json: async () => data };
    }
    throw e;
  }
}
