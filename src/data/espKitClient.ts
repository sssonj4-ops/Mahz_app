export interface PingResult {
  online: boolean;
  wifiConnected: boolean;
  latencyMs: number | null;
  endpoint: string;
}

export interface FxSendResult {
  ok: boolean;
  estimatedDeviceStartMs: number;
  latencyMs: number | null;
}

export interface WifiConfigResult {
  ok: boolean;
  errorMessage: string | null;
}

function normalizeHost(ip: string): string {
  const trimmed = ip.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  return trimmed || "192.168.4.1";
}

function baseUrl(ip: string): string {
  return `http://${normalizeHost(ip)}`;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      mode: "cors",
      cache: "no-store",
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export class EspKitClient {
  public consecutiveFailures = 0;
  public lastCommandLatencyMs: number | null = null;
  public lastRequestAtMs = 0;
  public lastErrorReason: string | null = null;

  public isWifiConnected(): boolean {
    return typeof navigator === "undefined" ? true : navigator.onLine;
  }

  private recordOk(latency: number) {
    this.consecutiveFailures = 0;
    this.lastCommandLatencyMs = Math.round(latency);
    this.lastErrorReason = null;
  }

  private recordFail(reason: string) {
    this.consecutiveFailures += 1;
    this.lastErrorReason = reason;
  }

  private friendlyError(err: unknown): string {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "عدم پاسخ از برد (تایم‌اوت)";
    }
    if (
      typeof window !== "undefined" &&
      window.location.protocol === "https:"
    ) {
      return "محدودیت امنیتی مرورگر (HTTPS → HTTP روی IP محلی)";
    }
    return "خطا در ارتباط با کیت (بررسی وای‌فای و CORS)";
  }

  public async ping(ip: string, timeoutMs = 1500): Promise<PingResult> {
    const host = normalizeHost(ip);
    const endpoint = `${baseUrl(host)}/ping`;
    const wifiConnected = this.isWifiConnected();
    this.lastRequestAtMs = performance.now();

    const start = performance.now();
    try {
      const res = await fetchWithTimeout(endpoint, { method: "GET" }, timeoutMs);
      const latency = performance.now() - start;
      if (res.ok) {
        this.recordOk(latency);
        return { online: true, wifiConnected, latencyMs: Math.round(latency), endpoint };
      }
      this.recordFail(`کد پاسخ HTTP ${res.status}`);
      return { online: false, wifiConnected, latencyMs: null, endpoint };
    } catch (err) {
      this.recordFail(this.friendlyError(err));
      return { online: false, wifiConnected, latencyMs: null, endpoint };
    }
  }

  public async pingReconnect(ip: string): Promise<PingResult> {
    return this.ping(ip, 1200);
  }

  public async setChannel(
    ip: string,
    hwChannel: number,
    on: boolean,
    demoMode: boolean,
    timeoutMs = 1200
  ): Promise<boolean> {
    if (demoMode) {
      this.lastCommandLatencyMs = 8;
      this.consecutiveFailures = 0;
      return true;
    }
    const url = `${baseUrl(ip)}/set?c=${hwChannel === 0 ? 0 : 1}&v=${on ? 1 : 0}`;
    this.lastRequestAtMs = performance.now();
    const start = performance.now();
    try {
      const res = await fetchWithTimeout(url, { method: "GET" }, timeoutMs);
      if (res.ok) {
        this.recordOk(performance.now() - start);
        return true;
      }
      this.recordFail(`HTTP ${res.status}`);
      return false;
    } catch (err) {
      this.recordFail(this.friendlyError(err));
      return false;
    }
  }

  public async setBothChannels(
    ip: string,
    on: boolean,
    demoMode: boolean,
    stopActiveEffectFirst = false
  ): Promise<boolean> {
    if (demoMode) {
      this.lastCommandLatencyMs = 8;
      this.consecutiveFailures = 0;
      return true;
    }
    if (!on) {
      return this.stop(ip, false);
    }
    if (stopActiveEffectFirst) {
      await this.stop(ip, false);
      await new Promise((r) => setTimeout(r, 70));
    }
    const fxOk = await this.sendEffectCsv(ip, "1000\n1,1", false);
    if (fxOk) return true;
    const ok0 = await this.setChannel(ip, 0, true, false);
    const ok1 = await this.setChannel(ip, 1, true, false);
    return ok0 && ok1;
  }

  public async sendMusicState(
    ip: string,
    hw0On: boolean,
    hw1On: boolean,
    demoMode: boolean
  ): Promise<boolean> {
    if (demoMode) {
      this.lastCommandLatencyMs = 5;
      return true;
    }
    if (!hw0On && !hw1On) {
      return this.stop(ip, false, 650);
    }
    const csv = `1000\n${hw0On ? 1 : 0},${hw1On ? 1 : 0}`;
    return this.sendEffectCsv(ip, csv, false, 650);
  }

  public async sendEffectCsv(
    ip: string,
    csv: string,
    demoMode: boolean,
    timeoutMs = 1500
  ): Promise<boolean> {
    const res = await this.sendEffectCsvWithTiming(ip, csv, demoMode, timeoutMs);
    return res.ok;
  }

  public async sendEffectCsvWithTiming(
    ip: string,
    csv: string,
    demoMode: boolean,
    timeoutMs = 1500
  ): Promise<FxSendResult> {
    const now = performance.now();
    if (demoMode) {
      this.lastCommandLatencyMs = 6;
      this.consecutiveFailures = 0;
      return { ok: true, estimatedDeviceStartMs: now, latencyMs: 6 };
    }
    const url = `${baseUrl(ip)}/fx?d=${encodeURIComponent(csv)}`;
    this.lastRequestAtMs = now;
    try {
      const res = await fetchWithTimeout(url, { method: "GET" }, timeoutMs);
      const finished = performance.now();
      const latency = finished - now;
      if (res.ok) {
        this.recordOk(latency);
        // Estimate device execution start at midpoint of RTT
        return {
          ok: true,
          estimatedDeviceStartMs: now + latency * 0.5,
          latencyMs: Math.round(latency),
        };
      }
      this.recordFail(`HTTP ${res.status}`);
      return { ok: false, estimatedDeviceStartMs: now, latencyMs: null };
    } catch (err) {
      this.recordFail(this.friendlyError(err));
      return { ok: false, estimatedDeviceStartMs: now, latencyMs: null };
    }
  }

  public async stop(
    ip: string,
    demoMode: boolean,
    timeoutMs = 1000
  ): Promise<boolean> {
    if (demoMode) {
      this.lastCommandLatencyMs = 5;
      this.consecutiveFailures = 0;
      return true;
    }
    const url = `${baseUrl(ip)}/stop`;
    this.lastRequestAtMs = performance.now();
    const start = performance.now();
    try {
      const res = await fetchWithTimeout(url, { method: "GET" }, timeoutMs);
      if (res.ok) {
        this.recordOk(performance.now() - start);
        return true;
      }
      this.recordFail(`HTTP ${res.status}`);
      return false;
    } catch (err) {
      this.recordFail(this.friendlyError(err));
      return false;
    }
  }

  public async setWifiConfig(
    ip: string,
    ssid: string,
    password: string,
    maxUsers: number,
    demoMode: boolean
  ): Promise<WifiConfigResult> {
    if (demoMode) {
      return { ok: true, errorMessage: null };
    }
    const params = new URLSearchParams({
      ssid,
      pass: password,
      max: String(Math.max(1, Math.min(8, maxUsers))),
    });
    const host = baseUrl(ip);
    const urls = [
      `${host}/wifi?${params.toString()}`,
      `${host}/setwifi?${params.toString()}`,
    ];
    let lastErr: string | null = null;
    for (const url of urls) {
      try {
        const res = await fetchWithTimeout(url, { method: "GET" }, 2500);
        if (res.ok) {
          return { ok: true, errorMessage: null };
        }
        lastErr = `HTTP ${res.status}`;
      } catch (err) {
        lastErr = this.friendlyError(err);
      }
    }
    return { ok: false, errorMessage: lastErr ?? "عدم پاسخ از کیت" };
  }
}
