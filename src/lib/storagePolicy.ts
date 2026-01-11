export type StoragePolicy = "none" | "settings" | "last7";

export type Settings = {
  planId: string;
  rounds: number;
  restBetween: number;
  restAfterRound: number;
  mode: "guided" | "manual";
  includeFinisher: boolean;
};

export type Session = { 
    id: string; 
    dateISO: string; 
    planId: string; 
    effort: number; 
    note?: string 
};

const K_POLICY = "w.policy.v1";
const K_SETTINGS = "w.settings.v1";
const K_HISTORY = "w.history.v1";

const parse = <T,>(s: string | null) => { 
    try { 
        return s ? (JSON.parse(s) as T) : null; 
    } catch { 
        return null; 
    } 
};

export function getPolicy(): StoragePolicy {
  if (typeof window === "undefined") {
    return "settings";
  }
  return (localStorage.getItem(K_POLICY) as StoragePolicy) || "settings";
}

export function setPolicy(policy: StoragePolicy) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(K_POLICY, policy);
  
  if (policy === "none") { 
    localStorage.removeItem(K_SETTINGS); localStorage.removeItem(K_HISTORY); 
  }
  
  if (policy === "settings") {
    localStorage.removeItem(K_HISTORY);
  }
}

export function loadSettings(defaults: Settings): Settings {
  if (typeof window === "undefined") {
    return defaults;
  }

  const policy = getPolicy();
  
  if (policy === "none") {
    return defaults;
  }

  return { 
    ...defaults, 
    ...(parse<Partial<Settings>>(localStorage.getItem(K_SETTINGS)) || {}) 
  };
}

export function saveSettings(s: Settings) {
  if (typeof window === "undefined") {
    return;
  }

  const policy = getPolicy();
  
  if (policy === "none") {
    return;
  }

  localStorage.setItem(K_SETTINGS, JSON.stringify(s));
}

export function loadHistory(): Session[] {
  if (typeof window === "undefined") {
    return [];
  }

  if (getPolicy() !== "last7") {
    return [];
  }

  return parse<Session[]>(localStorage.getItem(K_HISTORY)) 
    || [];
}

export function addSession(x: Session) {
  if (typeof window === "undefined") {
    return;
  }

  if (getPolicy() !== "last7") {
    return;
  }

  const next = [...loadHistory(), x].slice(-7);

  localStorage.setItem(K_HISTORY, JSON.stringify(next));
}

export function clearHistory() {
  if (typeof window === "undefined") {
    return;
  }
  
  localStorage.removeItem(K_HISTORY);
}
