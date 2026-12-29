export interface MusicLightTransport {
  sendLampState: (ch0On: boolean, ch1On: boolean) => Promise<boolean>;
  ping: () => Promise<{ online: boolean; latencyMs: number | null }>;
  lastLatencyMs: () => number | null;
}

export class MusicLightQueue {
  private transport: MusicLightTransport;
  private isDemoMode: () => boolean;
  private isPlaybackActive: () => boolean;
  private onConnectionStateChanged: (reconnecting: boolean, latencyMs: number | null) => void;
  private onCommandOutcome: (ok: boolean, latencyMs: number | null) => void;

  private active = false;
  private inFlight = false;
  private pending: { c0: boolean; c1: boolean; force: boolean } | null = null;
  private lastSent: { c0: boolean; c1: boolean } | null = null;
  private lastSendAtMs = 0;
  private consecutiveFails = 0;
  private reconnecting = false;
  private reconnectTimer: number | null = null;

  constructor(opts: {
    transport: MusicLightTransport;
    isDemoMode: () => boolean;
    isPlaybackActive: () => boolean;
    onConnectionStateChanged: (reconnecting: boolean, latencyMs: number | null) => void;
    onCommandOutcome: (ok: boolean, latencyMs: number | null) => void;
  }) {
    this.transport = opts.transport;
    this.isDemoMode = opts.isDemoMode;
    this.isPlaybackActive = opts.isPlaybackActive;
    this.onConnectionStateChanged = opts.onConnectionStateChanged;
    this.onCommandOutcome = opts.onCommandOutcome;
  }

  public startSession(): void {
    this.active = true;
    this.consecutiveFails = 0;
    this.reconnecting = false;
    this.clearReconnectTimer();
  }

  public resetSentCache(): void {
    this.lastSent = null;
  }

  public submit(c0: boolean, c1: boolean, force = false): void {
    if (!this.active && !force) return;
    if (
      !force &&
      this.lastSent &&
      this.lastSent.c0 === c0 &&
      this.lastSent.c1 === c1
    ) {
      return;
    }
    this.pending = { c0, c1, force };
    this.pump();
  }

  public forceResync(c0: boolean, c1: boolean): void {
    this.lastSent = null;
    this.submit(c0, c1, true);
  }

  public pauseAndTurnOff(sendStopCommand = false): void {
    this.active = false;
    this.pending = null;
    this.clearReconnectTimer();
    this.reconnecting = false;
    if (sendStopCommand) {
      this.lastSent = { c0: false, c1: false };
      void this.transport.sendLampState(false, false);
    }
  }

  public notifyNetworkAvailable(): void {
    if (this.reconnecting && this.isPlaybackActive()) {
      this.clearReconnectTimer();
      void this.attemptReconnect();
    }
  }

  public close(): void {
    this.active = false;
    this.pending = null;
    this.clearReconnectTimer();
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private pump(): void {
    if (this.inFlight || !this.pending) return;
    if (this.reconnecting && !this.isDemoMode()) return;

    const now = performance.now();
    const minIntervalMs = this.isDemoMode() ? 20 : 55;
    if (!this.pending.force && now - this.lastSendAtMs < minIntervalMs) {
      window.setTimeout(() => this.pump(), Math.max(8, minIntervalMs - (now - this.lastSendAtMs)));
      return;
    }

    const job = this.pending;
    this.pending = null;
    this.inFlight = true;
    this.lastSendAtMs = now;

    void this.transport
      .sendLampState(job.c0, job.c1)
      .then((ok) => {
        this.inFlight = false;
        if (ok) {
          this.lastSent = { c0: job.c0, c1: job.c1 };
          this.consecutiveFails = 0;
          if (!this.isDemoMode()) {
            this.onCommandOutcome(true, this.transport.lastLatencyMs());
          }
          if (this.pending) this.pump();
        } else if (!this.isDemoMode()) {
          this.consecutiveFails += 1;
          this.onCommandOutcome(false, null);
          if (this.consecutiveFails >= 4 && this.active && this.isPlaybackActive()) {
            this.enterReconnectLoop();
          } else if (this.pending) {
            this.pump();
          }
        }
      })
      .catch(() => {
        this.inFlight = false;
      });
  }

  private enterReconnectLoop(): void {
    if (this.reconnecting) return;
    this.reconnecting = true;
    this.onConnectionStateChanged(true, null);
    this.scheduleReconnect(800);
  }

  private scheduleReconnect(delayMs: number): void {
    this.clearReconnectTimer();
    this.reconnectTimer = window.setTimeout(() => {
      void this.attemptReconnect();
    }, delayMs);
  }

  private async attemptReconnect(): Promise<void> {
    if (!this.active || !this.isPlaybackActive() || this.isDemoMode()) {
      this.reconnecting = false;
      return;
    }
    const { online, latencyMs } = await this.transport.ping();
    if (online) {
      this.reconnecting = false;
      this.consecutiveFails = 0;
      this.lastSent = null;
      this.onConnectionStateChanged(false, latencyMs);
      if (this.pending) this.pump();
    } else if (this.active && this.isPlaybackActive()) {
      this.scheduleReconnect(1800);
    }
  }
}
