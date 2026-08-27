export type CountryInfo = {
  code: string;
  name: string;
};

export async function detectClientCountry(): Promise<CountryInfo | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch("https://ipwho.is/?fields=success,country,country_code", {
      signal: controller.signal,
      cache: "no-store",
    });
    const data = (await res.json()) as {
      success?: boolean;
      country?: string;
      country_code?: string;
    };
    if (!data?.success || !data.country_code) return null;
    return {
      code: data.country_code.toUpperCase(),
      name: data.country || data.country_code.toUpperCase(),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function captureVideoFrame(video: HTMLVideoElement | null): Promise<Blob | null> {
  if (!video || video.readyState < 2 || video.videoWidth < 2) {
    return Promise.resolve(null);
  }
  const maxWidth = 720;
  const scale = Math.min(1, maxWidth / video.videoWidth);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  try {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  } catch {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.72);
  });
}
