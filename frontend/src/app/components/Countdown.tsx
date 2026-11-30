import React, { useState, useEffect, useCallback } from 'react';
import { Clock, Calendar, AlertCircle, CheckCircle2 } from 'lucide-react';

interface CountdownProps {
  targetDate?: string; // Format ISO ou YYYY-MM-DD
  targetTime?: string; // Format HH:mm
  timezone?: string; // Ex: 'Africa/Dakar'
  isActive?: boolean;
  onTargetReached?: () => void;
  className?: string;
  showCard?: boolean;
}

interface TimeRemaining {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isReached: boolean;
}

export function Countdown({
  targetDate,
  targetTime = '10:00',
  timezone = 'Africa/Dakar',
  isActive = true,
  onTargetReached,
  className = '',
  showCard = true,
}: CountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(null);
  const [hasNotifiedReached, setHasNotifiedReached] = useState(false);

  const calculateRemaining = useCallback((): TimeRemaining | null => {
    if (!targetDate || !isActive) {
      return null;
    }

    try {
      // Construction de la date cible dans le fuseau horaire (par défaut Africa/Dakar)
      // Exemple : AAAA-MM-JJTHH:MM:SSZ
      const cleanDate = targetDate.includes('T') ? targetDate.split('T')[0] : targetDate;
      const cleanTime = targetTime.includes(':') ? targetTime : '10:00';
      const targetIso = `${cleanDate}T${cleanTime}:00Z`;

      const target = new Date(targetIso).getTime();
      const now = new Date().getTime();

      if (isNaN(target)) {
        return null;
      }

      const diff = target - now;

      if (diff <= 0) {
        return {
          totalMs: 0,
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isReached: true,
        };
      }

      const seconds = Math.floor((diff / 1000) % 60);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));

      return {
        totalMs: diff,
        days,
        hours,
        minutes,
        seconds,
        isReached: false,
      };
    } catch {
      return null;
    }
  }, [targetDate, targetTime, isActive]);

  useEffect(() => {
    // Calcul initial
    const initial = calculateRemaining();
    setTimeRemaining(initial);

    if (initial?.isReached && !hasNotifiedReached) {
      setHasNotifiedReached(true);
      onTargetReached?.();
    }

    // Intervalle chaque seconde
    const timer = setInterval(() => {
      const remaining = calculateRemaining();
      setTimeRemaining(remaining);

      if (remaining?.isReached && !hasNotifiedReached) {
        setHasNotifiedReached(true);
        onTargetReached?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [calculateRemaining, hasNotifiedReached, onTargetReached]);

  // Si le compte à rebours est inactif ou la date n'est pas définie
  if (!targetDate || !isActive) {
    const title = !targetDate ? 'Date non encore définie' : 'Compte à rebours temporairement désactivé';
    const description = !targetDate
      ? 'La commission d’orientation du Club Informatique annoncera la date officielle de publication très prochainement.'
      : 'La date est configurée, mais le compte à rebours n’est pas encore activé par l’administration.';

    return (
      <div className={`text-center p-6 bg-neutral-100 rounded-2xl border border-neutral-200/80 ${className}`}>
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-neutral-200 text-neutral-600 mb-3">
          <Calendar className="w-6 h-6" />
        </div>
        <h4 className="text-base font-semibold text-neutral-900 mb-1">{title}</h4>
        <p className="text-sm text-neutral-600 max-w-md mx-auto">{description}</p>
      </div>
    );
  }

  // Si la date est atteinte
  if (timeRemaining?.isReached) {
    return (
      <div className={`text-center p-6 bg-red-50 border border-red-200 rounded-2xl ${className}`}>
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-600 text-white mb-3">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h4 className="text-lg font-bold text-red-950 mb-1">Date de publication atteinte !</h4>
        <p className="text-sm text-neutral-700">
          La date cible est arrivée à échéance. Consultez vos résultats avec votre code unique ci-dessous si la publication a été validée par la commission.
        </p>
      </div>
    );
  }

  const units = [
    { label: 'Jours', value: timeRemaining?.days ?? 0 },
    { label: 'Heures', value: timeRemaining?.hours ?? 0 },
    { label: 'Minutes', value: timeRemaining?.minutes ?? 0 },
    { label: 'Secondes', value: timeRemaining?.seconds ?? 0 },
  ];

  const content = (
    <div className={`space-y-4 ${className}`}>
      <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-xl mx-auto">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex flex-col items-center justify-center p-3 sm:p-5 rounded-2xl bg-neutral-900 text-white shadow-md border border-neutral-800"
          >
            <span className="text-2xl sm:text-4xl lg:text-5xl font-black text-red-500 font-mono tracking-tight">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-neutral-400 uppercase tracking-wider mt-1">
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      <div className="text-center text-xs text-neutral-500 flex items-center justify-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-neutral-400" />
        <span>
          Fuseau horaire officiel : <strong className="text-neutral-700 font-semibold">{timezone}</strong> (Dakar, Sénégal)
        </span>
      </div>
    </div>
  );

  if (!showCard) {
    return content;
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200/90 shadow-xl shadow-red-950/5">
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold uppercase tracking-wider mb-2">
          <Clock className="w-3.5 h-3.5" />
          Compte à rebours officiel
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
          Publication officielle des orientations
        </h3>
        <p className="text-sm text-neutral-600 mt-1">
          Date prévue : <strong className="text-neutral-900 font-semibold">{targetDate}</strong> à <strong className="text-neutral-900 font-semibold">{targetTime}</strong>
        </p>
      </div>

      {content}
    </div>
  );
}
