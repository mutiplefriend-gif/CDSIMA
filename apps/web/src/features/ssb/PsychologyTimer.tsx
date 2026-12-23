import { useEffect, useRef, useState } from 'react';
import { formatTimerSeconds } from '@cdsima/shared';
import { Clock } from 'lucide-react';
import { Badge } from '../../components/ui/index.js';

interface PsychologyTimerProps {
  /** Authoritative server timestamp when the attempt was fetched. */
  serverNow: string;
  /** Authoritative server deadline timestamp. */
  expiresAt: string;
  /** Optional label prefix, e.g., "Time Remaining". */
  label?: string;
  /** Fired once when the timer reaches 0. */
  onExpire?: () => void;
  /** Pauses visual countdown once submitted/locked. */
  stopped?: boolean;
}

/**
 * Displays remaining time anchored to server-authoritative `serverNow` and
 * `expiresAt` timestamps so client clock skew or browser refreshes cannot reset it.
 */
export function PsychologyTimer({
  serverNow,
  expiresAt,
  label = 'Time Left',
  onExpire,
  stopped = false,
}: PsychologyTimerProps) {
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;
  const expiredFiredRef = useRef(false);

  const computeRemaining = (serverIso: string, deadlineIso: string, mountClientMs: number) => {
    const serverMs = Date.parse(serverIso);
    const deadlineMs = Date.parse(deadlineIso);
    if (!Number.isFinite(serverMs) || !Number.isFinite(deadlineMs)) return 0;
    const elapsedSinceFetch = Date.now() - mountClientMs;
    const estimatedServerNow = serverMs + Math.max(0, elapsedSinceFetch);
    return Math.max(0, Math.ceil((deadlineMs - estimatedServerNow) / 1000));
  };

  const mountClientRef = useRef(Date.now());
  const [remaining, setRemaining] = useState(() =>
    computeRemaining(serverNow, expiresAt, mountClientRef.current),
  );

  useEffect(() => {
    mountClientRef.current = Date.now();
    expiredFiredRef.current = false;
    setRemaining(computeRemaining(serverNow, expiresAt, mountClientRef.current));
  }, [serverNow, expiresAt]);

  useEffect(() => {
    if (stopped) return;
    if (remaining <= 0) {
      if (!expiredFiredRef.current) {
        expiredFiredRef.current = true;
        onExpireRef.current?.();
      }
      return;
    }

    const id = window.setInterval(() => {
      const next = computeRemaining(serverNow, expiresAt, mountClientRef.current);
      setRemaining(next);
      if (next <= 0 && !expiredFiredRef.current) {
        expiredFiredRef.current = true;
        onExpireRef.current?.();
      }
    }, 1000);

    return () => window.clearInterval(id);
  }, [serverNow, expiresAt, stopped, remaining]);

  const tone = remaining === 0 ? 'danger' : remaining <= 60 ? 'saffron' : 'navy';

  return (
    <Badge tone={tone} className="font-mono text-xs gap-1.5" aria-live="polite">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      <span>
        {label}: {formatTimerSeconds(remaining)}
      </span>
    </Badge>
  );
}
