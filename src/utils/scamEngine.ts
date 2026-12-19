export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface MatchedRule {
  id: 'otp_request' | 'urgency_fear' | 'risky_link' | 'financial_lure';
  title: string;
  weight: number;
  category: string;
  explanation: string;
  evidence: string[];
}

export interface TriageResult {
  score: number;
  rawScore: number;
  level: RiskLevel;
  verdict: 'Likely Safe (Verify Independently)' | 'Unsafe / Suspicious';
  isSafe: boolean;
  riskSummary: string;
  safetySteps: string[];
  zeroScoreNote: string | null;
  matchedRules: MatchedRule[];
  redactedPreview: string;
  containedSecrets: boolean;
  urlCount: number;
  incidentSummary: string;
  analyzedAt: string;
}

export interface UrlFlag {
  code:
    | 'plain_http'
    | 'punycode'
    | 'suspicious_subdomain'
    | 'shortener'
    | 'installer'
    | 'raw_ip'
    | 'suspicious_tld'
    | 'deep_subdomain';
  severity: 'High' | 'Medium' | 'Low';
  label: string;
  detail: string;
}

export interface InspectedUrl {
  raw: string;
  displayUrl: string;
  protocol: string;
  hostname: string;
  pathname: string;
  flags: UrlFlag[];
}

export interface InspectedSender {
  value: string;
  kind: 'Email Address' | 'Phone Number';
  hostname: string | null;
  flags: UrlFlag[];
}

export interface InspectorResult {
  urls: InspectedUrl[];
  senders: InspectedSender[];
  totalFlags: number;
  analyzedAt: string;
  sourceHadSecrets: boolean;
}

export interface DemoMessage {
  id: string;
  label: string;
  language: 'English' | 'Roman Urdu';
  category: 'Bank OTP Scam' | 'WhatsApp Takeover' | 'Safe Sample';
  text: string;
}

export const DEMO_MESSAGES: DemoMessage[] = [
  {
    id: 'bank_otp_en',
    label: 'Bank OTP Scam',
    language: 'English',
    category: 'Bank OTP Scam',
    text: 'URGENT FINAL NOTICE: Your bank account will be suspended within 24 hours. Please verify your identity immediately at http://login.verify.banksecurity.example/update or download the security apk. Reply with your 6 digit OTP code 482910 and PIN 7391 to stop blocking.'
  },
  {
    id: 'bank_otp_ur',
    label: 'Bank OTP Scam',
    language: 'Roman Urdu',
    category: 'Bank OTP Scam',
    text: 'Foran tawajju dein: Aap ka bank account 24 ghante mein band aur block kar diya jaye ga. Apna account bachane ke liye abhi http://verify.login.mybank.example/app open karein aur apna OTP code batao ya PIN share karein. Yeh aakhri notice hai.'
  },
  {
    id: 'whatsapp_en',
    label: 'WhatsApp Takeover',
    language: 'English',
    category: 'WhatsApp Takeover',
    text: 'Hi, I accidentally sent a 6 digit WhatsApp verification code to your phone by mistake. Urgent please send that code back right now so I do not lose my account! Also confirm using http://tinyurl.com/whatsappverifynow'
  },
  {
    id: 'whatsapp_ur',
    label: 'WhatsApp Takeover',
    language: 'Roman Urdu',
    category: 'WhatsApp Takeover',
    text: 'Salam dost, ghalti se mera 6 digit WhatsApp verification code aap ke number par chala gaya hai. Urgent hai please foran code bhejo warna mera account lock ho jaye ga. Check link https://bit.ly/waunlock24'
  },
  {
    id: 'safe_sample',
    label: 'Clean Message',
    language: 'English',
    category: 'Safe Sample',
    text: 'Hi Sara, are we still meeting at the library at 4 PM today? Let me know if you want me to bring the printed class notes.'
  }
];

export const SAFETY_STEPS: string[] = [
  'Never share OTPs, verification codes, PINs, or passwords with anyone, even if they claim to be bank staff or family.',
  'Check every alert independently through an official app, website, or phone number printed on your card.',
  'Turn on two factor authentication using an authenticator app or personal PIN on WhatsApp, email, and banking.',
  'Log out of unfamiliar active sessions and linked devices right away if anything looks unusual.',
  'Take screenshots of suspicious chats, links, and sender numbers so you can report them to official support.'
];

export const ZERO_SCORE_NOTE =
  'Even when no text rules match, voice cloning, QR codes, or trusted friend impersonation can still slip past an automated scan. Always confirm unusual requests on a second official channel.';

const SECRET_PATTERNS: RegExp[] = [
  /\b(password|passcode|passwd|pwd|mpin|tpin|pin|otp|cvv|cvc|verification\s*code|tasdeeqi\s*code|security\s*code|code)\b(\s*(?:is|hai|was|ko|:|=|number|no\.?)?\s*)([A-Za-z0-9@#$%^&*!_]{4,16})/gi,
  /\b(\d{4,8})\b(?=\s*(?:is\s+your\s+|aap\s+ka\s+)?(?:otp|pin|verification\s*code|code)\b)/gi
];

const KEYWORD_VALUE_PASSWORD = /\b(password|passcode|passwd|pwd)\s*[:=]\s*([^\s,;]+)/gi;

export function containsSensitiveSecret(input: string): boolean {
  if (!input) return false;
  if (/\b(password|passcode|passwd|pwd)\s*[:=]\s*[^\s,;]+/i.test(input)) {
    return true;
  }
  if (
    /\b(otp|mpin|tpin|pin|cvv|cvc|verification\s*code|tasdeeqi\s*code|security\s*code)\b\s*(?:is|hai|was|code|:|=)?\s*\d{3,8}\b/i.test(
      input
    )
  ) {
    return true;
  }
  if (/\b\d{4,8}\b\s*(?:is\s+your\s+)?(?:otp|pin|verification\s*code|security\s*code)\b/i.test(input)) {
    return true;
  }
  if (/\b(?:otp|pin|code)\s+(?:is|hai|:|=)?\s*\d{4,8}\b/i.test(input)) {
    return true;
  }
  return false;
}

export function redactSecrets(input: string): string {
  if (!input) return '';
  let output = input;

  output = output.replace(KEYWORD_VALUE_PASSWORD, (_match, key: string) => {
    return `${key}: [REDACTED]`;
  });

  for (const pattern of SECRET_PATTERNS) {
    const fresh = new RegExp(pattern.source, pattern.flags);
    output = output.replace(fresh, (match, g1: string, g2: string, g3: string) => {
      if (typeof g3 === 'string' && /\d/.test(g3)) {
        return `${g1}${g2}[REDACTED]`;
      }
      if (typeof g1 === 'string' && /^\d{4,8}$/.test(g1) && g2 === undefined) {
        return '[REDACTED]';
      }
      return match;
    });
  }

  return output;
}

export function sanitizeSingleLine(input: string, maxLength = 140): string {
  const redacted = redactSecrets(input);
  const collapsed = redacted.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= maxLength) {
    return collapsed;
  }
  return `${collapsed.slice(0, maxLength - 3)}...`;
}

function uniqueStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

function findPatternMatches(input: string, patterns: { label: string; regex: RegExp }[]): string[] {
  const hits: string[] = [];
  for (const entry of patterns) {
    const regex = new RegExp(entry.regex.source, entry.regex.flags);
    if (regex.test(input)) {
      hits.push(entry.label);
    }
  }
  return uniqueStrings(hits);
}

const OTP_PATTERNS = [
  { label: 'OTP request', regex: /\botp\b/i },
  { label: 'Verification code', regex: /\bverification\s*code\b|\bverify\s*code\b|\bconfirm\s*code\b/i },
  { label: 'PIN request', regex: /\b(pin|mpin|tpin|atm\s*pin)\b/i },
  { label: 'Card security code', regex: /\b(cvv|cvc)\b/i },
  { label: 'Password request', regex: /\b(password|passcode|passwd|login\s*details)\b/i },
  { label: 'Six digit or four digit code', regex: /\b(6|4)\s*digit\s*code\b/i },
  { label: 'Code request in Roman Urdu', regex: /\b(code\s*batao|code\s*bhejo|code\s*share|code\s*send|tasdeeqi\s*code|pin\s*share|pin\s*batao|otp\s*batao|otp\s*bhejo)\b/i }
];

const URGENCY_PATTERNS = [
  { label: 'Urgent language', regex: /\b(urgent|urgently|immediate|immediately|right\s*now)\b/i },
  { label: 'Suspended account threat', regex: /\b(suspend|suspended|suspension|deactivate|deactivated|terminated)\b/i },
  { label: 'Blocked or locked threat', regex: /\b(block|blocked|blocking|locked|lockout|freeze|frozen)\b/i },
  { label: '24 hour deadline', regex: /\b(within\s*24\s*hours?|24\s*ghante|24\s*hrs|today\s*only|expires?\s*soon|last\s*chance)\b/i },
  { label: 'Final notice pressure', regex: /\b(final\s*notice|action\s*required|aakhri\s*notice|foran|band\s*kar|account\s*band|lock\s*ho\s*jaye)\b/i }
];

const RISKY_LINK_PATTERNS = [
  { label: 'bit.ly short link', regex: /\bbit\.ly\b/i },
  { label: 'tinyurl short link', regex: /\btinyurl(\.com)?\b/i },
  { label: 'ngrok tunnel link', regex: /\bngrok(\.(io|app|free\.app))?\b/i },
  { label: 'Other shortener link', regex: /\b(t\.co|is\.gd|cutt\.ly|rb\.gy|shorturl\.at|ow\.ly)\b/i },
  { label: 'Login or verify link word', regex: /(https?:\/\/[^\s]*\b(login|verify|signin|kyc|update|secure|auth)\b|\b(login|verify|signin)\.[a-z0-9.-]+)/i },
  { label: 'APK or installer file', regex: /(\.apk\b|\.exe\b|\.msi\b|\.scr\b|\bsecurity\s*apk\b|\bdownload\s+app\b|\binstall\s+apk\b)/i },
  { label: 'Plain HTTP link', regex: /http:\/\/[^\s]+/i },
  { label: 'Punycode lookalike host', regex: /\bxn--[a-z0-9-]+/i }
];

const FINANCIAL_LURE_PATTERNS = [
  { label: 'Guaranteed profit claim', regex: /\b(guaranteed\s*profit|sure\s*profit|fixed\s*return|pakka\s*munafa)\b/i },
  { label: 'Double your money claim', regex: /\b(double\s*your|paisa\s*double|double\s*money|triple\s*your)\b/i },
  { label: 'Crypto signal lure', regex: /\b(crypto\s*signal|trading\s*signal|vip\s*signal|forex\s*group|guaranteed\s*crypto)\b/i },
  { label: 'Easy or instant loan lure', regex: /\b(easy\s*loan|instant\s*loan|quick\s*loan|no\s*credit\s*check\s*loan|aasan\s*qarz|fori\s*qarz)\b/i },
  { label: 'Lottery or prize claim', regex: /\b(lottery|jackpot|inaam|lucky\s*draw|won\s*a\s*prize|free\s*cash|daily\s*income)\b/i }
];

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'ow.ly',
  'tiny.cc'
]);

const SUSPICIOUS_SUBDOMAIN_TOKENS = [
  'login',
  'verify',
  'signin',
  'secure',
  'security',
  'auth',
  'account',
  'update',
  'confirm',
  'kyc',
  'wallet',
  'otp',
  'support',
  'billing',
  'unlock'
];

const SUSPICIOUS_TLDS = new Set(['xyz', 'top', 'click', 'zip', 'rest', 'buzz', 'tk', 'ml', 'ga', 'cf']);

function buildRiskSummary(matchedIds: Set<MatchedRule['id']>): string {
  if (matchedIds.size === 0) {
    return 'No known scam phrases or risky link markers matched. Stay careful because impersonation, QR codes, and cloned voices can still bypass simple checks.';
  }
  const outcomes: string[] = [];
  if (matchedIds.has('otp_request')) {
    outcomes.push('account takeover');
    outcomes.push('credential theft');
  }
  if (matchedIds.has('risky_link')) {
    if (!outcomes.includes('credential theft')) outcomes.push('credential theft');
    outcomes.push('malware');
  }
  if (matchedIds.has('financial_lure')) {
    outcomes.push('money loss');
  }
  if (matchedIds.has('urgency_fear') && outcomes.length === 0) {
    outcomes.push('account takeover');
    outcomes.push('money loss');
  }

  if (outcomes.length === 1) {
    return `This message carries a risk of ${outcomes[0]}. Pause and verify before replying or clicking anything.`;
  }
  const last = outcomes[outcomes.length - 1];
  const initial = outcomes.slice(0, -1).join(', ');
  return `This message carries risks of ${initial}, and ${last}. Pause and verify before replying or clicking anything.`;
}

function getRiskLevel(score: number): RiskLevel {
  if (score >= 70) return 'Critical';
  if (score >= 40) return 'High';
  if (score >= 1) return 'Medium';
  return 'Low';
}

function cleanTrailingPunctuation(raw: string): string {
  return raw.replace(/[),.;!?'"]+$/g, '');
}

function containsNonAsciiLetter(host: string): boolean {
  for (let i = 0; i < host.length; i += 1) {
    if (host.charCodeAt(i) > 127) {
      return true;
    }
  }
  return false;
}

function isRawIpv4(host: string): boolean {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255);
}

function evaluateHostFlags(protocol: string, hostname: string, pathname: string, raw: string): UrlFlag[] {
  const flags: UrlFlag[] = [];
  const lowerHost = hostname.toLowerCase();
  const lowerPath = pathname.toLowerCase();
  const labels = lowerHost.split('.').filter(Boolean);

  if (protocol === 'http:') {
    flags.push({
      code: 'plain_http',
      severity: 'High',
      label: 'Plain HTTP connection',
      detail: 'Traffic on plain HTTP is not encrypted and is common on disposable phishing pages.'
    });
  }

  if (lowerHost.includes('xn--') || containsNonAsciiLetter(lowerHost)) {
    flags.push({
      code: 'punycode',
      severity: 'High',
      label: 'Punycode lookalike domain',
      detail: 'This hostname contains encoded international characters that scammers use to imitate real brands.'
    });
  }

  if (SHORTENER_HOSTS.has(lowerHost) || lowerHost.includes('ngrok')) {
    flags.push({
      code: 'shortener',
      severity: 'Medium',
      label: 'Shortened or tunnel link',
      detail: 'Short links and temporary tunnels hide the final destination until you open them.'
    });
  }

  if (isRawIpv4(lowerHost)) {
    flags.push({
      code: 'raw_ip',
      severity: 'High',
      label: 'Raw IP address host',
      detail: 'Official banks and apps rarely send login links pointing directly to a numeric IP address.'
    });
  }

  const subdomainLabels = labels.length > 2 ? labels.slice(0, -2) : [];
  const matchingSubTokens = uniqueStrings(
    subdomainLabels.flatMap((label) =>
      SUSPICIOUS_SUBDOMAIN_TOKENS.filter((token) => label.includes(token))
    )
  );
  const pathHit = /\b(login|verify|signin|kyc|otp|unlock|update|password)\b/i.test(lowerPath);

  if (matchingSubTokens.length > 0 || (pathHit && lowerHost !== 'example.com')) {
    const shown = matchingSubTokens.length > 0 ? matchingSubTokens.join(', ') : 'login or verify path';
    flags.push({
      code: 'suspicious_subdomain',
      severity: 'High',
      label: 'Login or verify style subdomain',
      detail: `Found account action keywords (${shown}) often used to mimic official sign in screens.`
    });
  }

  if (/\.(apk|exe|msi|bat|scr)(\?|#|$)/i.test(raw) || /\.(apk|exe|msi|bat|scr)$/i.test(lowerPath)) {
    flags.push({
      code: 'installer',
      severity: 'High',
      label: 'Installer or APK file',
      detail: 'Side loaded apps and executable files can steal messages, banking codes, or device control.'
    });
  }

  const tld = labels.length > 0 ? labels[labels.length - 1] : '';
  if (SUSPICIOUS_TLDS.has(tld)) {
    flags.push({
      code: 'suspicious_tld',
      severity: 'Medium',
      label: 'Uncommon domain ending',
      detail: `The ending .${tld} is frequently used for short lived scam sites.`
    });
  }

  if (labels.length >= 4 && !isRawIpv4(lowerHost)) {
    flags.push({
      code: 'deep_subdomain',
      severity: 'Low',
      label: 'Multiple nested subdomains',
      detail: 'Long subdomain chains are sometimes used to hide the true parent domain on small phone screens.'
    });
  }

  return flags;
}

export function inspectUrlsAndSenders(input: string): InspectorResult {
  const source = input || '';
  const sourceHadSecrets = containsSensitiveSecret(source);
  const urlCandidates = new Set<string>();

  const emailRegex = /\b[A-Za-z0-9._%+-]+@([A-Za-z0-9\u0080-\uFFFF.-]+\.[A-Za-z]{2,})\b/g;
  const emailSpans: Array<{ start: number; end: number; value: string; host: string }> = [];
  for (const match of source.matchAll(emailRegex)) {
    const start = match.index ?? 0;
    const value = match[0];
    emailSpans.push({
      start,
      end: start + value.length,
      value,
      host: match[1].toLowerCase()
    });
  }

  const explicitUrlRegex = /\bhttps?:\/\/[^\s<>"{}|\\^`]+/gi;
  for (const match of source.matchAll(explicitUrlRegex)) {
    const candidate = cleanTrailingPunctuation(match[0]);
    if (candidate) urlCandidates.add(candidate);
  }

  const bareDomainRegex =
    /(?<![@\w/])(?:www\.)?(?:(?:[a-z0-9\u0080-\uFFFF](?:[a-z0-9\u0080-\uFFFF-]{0,61}[a-z0-9\u0080-\uFFFF])?)\.)+(?:com|net|org|edu|gov|io|app|ly|co|gd|gy|at|xyz|top|click|zip|rest|buzz|tk|ml|ga|cf|pk|in|uk|example|me|info)(?:\/[^\s<>"{}|\\^`]*)?/gi;

  for (const match of source.matchAll(bareDomainRegex)) {
    const start = match.index ?? 0;
    const raw = cleanTrailingPunctuation(match[0]);
    if (!raw) continue;
    const end = start + raw.length;
    const insideEmail = emailSpans.some((span) => start >= span.start && end <= span.end);
    if (insideEmail) continue;
    const alreadyCovered = Array.from(urlCandidates).some((existing) => existing.includes(raw));
    if (!alreadyCovered) {
      urlCandidates.add(raw);
    }
  }

  const urls: InspectedUrl[] = [];
  for (const raw of urlCandidates) {
    const hasScheme = /^https?:\/\//i.test(raw);
    const parseTarget = hasScheme ? raw : `https://${raw}`;
    try {
      const parsed = new URL(parseTarget);
      const protocol = hasScheme ? parsed.protocol.toLowerCase() : 'unspecified';
      const hostname = parsed.hostname || raw;
      const pathname = parsed.pathname || '/';
      const flags = evaluateHostFlags(protocol, hostname, pathname, raw);
      urls.push({
        raw,
        displayUrl: redactSecrets(raw),
        protocol,
        hostname,
        pathname,
        flags
      });
    } catch {
      const fallbackHost = raw.replace(/^https?:\/\//i, '').split('/')[0] || raw;
      const protocol = raw.toLowerCase().startsWith('http://') ? 'http:' : 'unspecified';
      const flags = evaluateHostFlags(protocol, fallbackHost, '/', raw);
      urls.push({
        raw,
        displayUrl: redactSecrets(raw),
        protocol,
        hostname: fallbackHost,
        pathname: '/',
        flags
      });
    }
  }

  const senders: InspectedSender[] = [];
  const seenSenders = new Set<string>();

  for (const span of emailSpans) {
    const email = span.value;
    const host = span.host;
    if (seenSenders.has(email.toLowerCase())) continue;
    seenSenders.add(email.toLowerCase());
    const flags = evaluateHostFlags('unspecified', host, '/', email).filter(
      (f) => f.code !== 'plain_http' && f.code !== 'shortener' && f.code !== 'installer'
    );
    senders.push({
      value: email,
      kind: 'Email Address',
      hostname: host,
      flags
    });
  }

  const phoneRegex = /(?:\+?\d[\d\s]{8,15}\d)/g;
  for (const match of source.matchAll(phoneRegex)) {
    const digitsOnly = match[0].replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) continue;
    const label = match[0].trim();
    if (seenSenders.has(digitsOnly)) continue;
    seenSenders.add(digitsOnly);
    senders.push({
      value: label,
      kind: 'Phone Number',
      hostname: null,
      flags: []
    });
  }

  const totalFlags =
    urls.reduce((sum, item) => sum + item.flags.length, 0) +
    senders.reduce((sum, item) => sum + item.flags.length, 0);

  return {
    urls,
    senders,
    totalFlags,
    analyzedAt: new Date().toISOString(),
    sourceHadSecrets
  };
}

export function buildIncidentSummary(result: Omit<TriageResult, 'incidentSummary'>): string {
  const ruleLine =
    result.matchedRules.length === 0
      ? 'Matched rules: None'
      : `Matched rules: ${result.matchedRules.map((rule) => `${rule.title} (${rule.weight} pts)`).join(', ')}`;

  const lines = [
    'ScamShield Incident Summary',
    `Date: ${new Date(result.analyzedAt).toLocaleString('en-US')}`,
    `Verdict: ${result.verdict}`,
    `Risk Score: ${result.score} out of 100 (${result.level})`,
    `Risk Summary: ${result.riskSummary}`,
    ruleLine,
    `Links Found: ${result.urlCount}`,
    `Redacted Message Preview: ${result.redactedPreview || 'No text provided'}`,
    'Privacy Note: Raw OTPs, PINs, and passwords are never included in this summary.',
    'Recommended Steps: Never share OTPs, PINs, or passwords. Verify on an official channel. Turn on 2FA. Log out unknown sessions. Report with screenshots.'
  ];

  return lines.join('\n');
}

export function analyzeMessage(input: string): TriageResult {
  const cleanedInput = (input || '').trim();
  const containedSecrets = containsSensitiveSecret(cleanedInput);
  const redactedPreview = sanitizeSingleLine(cleanedInput, 180);
  const inspected = inspectUrlsAndSenders(cleanedInput);

  const matchedRules: MatchedRule[] = [];

  const otpHits = findPatternMatches(cleanedInput, OTP_PATTERNS);
  if (otpHits.length > 0) {
    matchedRules.push({
      id: 'otp_request',
      title: 'OTP, verification code, or PIN request',
      weight: 35,
      category: 'Credential Theft',
      explanation: 'Attackers ask for one time codes or PINs to take over bank, email, or chat accounts.',
      evidence: otpHits
    });
  }

  const urgencyHits = findPatternMatches(cleanedInput, URGENCY_PATTERNS);
  if (urgencyHits.length > 0) {
    matchedRules.push({
      id: 'urgency_fear',
      title: 'Urgency or fear words',
      weight: 25,
      category: 'Pressure Tactics',
      explanation: 'Short deadlines and account closure threats push you to act before verifying.',
      evidence: urgencyHits
    });
  }

  const linkHits = findPatternMatches(cleanedInput, RISKY_LINK_PATTERNS);
  const inspectorFlagLabels = inspected.urls.flatMap((u) =>
    u.flags
      .filter((f) => f.code === 'plain_http' || f.code === 'punycode' || f.code === 'suspicious_subdomain' || f.code === 'shortener' || f.code === 'installer' || f.code === 'raw_ip')
      .map((f) => f.label)
  );
  const rawCombinedLinkHits = uniqueStrings([...linkHits, ...inspectorFlagLabels]);
  const hasHttpFlag = rawCombinedLinkHits.includes('Plain HTTP connection');
  const hasSubdomainFlag = rawCombinedLinkHits.includes('Login or verify style subdomain');
  const hasPunycodeFlag = rawCombinedLinkHits.includes('Punycode lookalike domain');
  const hasShortenerFlag = rawCombinedLinkHits.includes('Shortened or tunnel link');
  const hasInstallerFlag = rawCombinedLinkHits.includes('Installer or APK file');
  const combinedLinkHits = rawCombinedLinkHits.filter((label) => {
    if (hasHttpFlag && label === 'Plain HTTP link') return false;
    if (hasSubdomainFlag && label === 'Login or verify link word') return false;
    if (hasPunycodeFlag && label === 'Punycode lookalike host') return false;
    if (hasShortenerFlag && (label === 'bit.ly short link' || label === 'tinyurl short link' || label === 'Other shortener link')) return false;
    if (hasInstallerFlag && label === 'APK or installer file') return false;
    return true;
  });
  if (combinedLinkHits.length > 0) {
    matchedRules.push({
      id: 'risky_link',
      title: 'Risky links or installers',
      weight: 35,
      category: 'Phishing or Malware',
      explanation: 'Shortened URLs, plain HTTP, fake login subdomains, or APK files often steal logins or install malware.',
      evidence: combinedLinkHits
    });
  }

  const financialHits = findPatternMatches(cleanedInput, FINANCIAL_LURE_PATTERNS);
  if (financialHits.length > 0) {
    matchedRules.push({
      id: 'financial_lure',
      title: 'Financial lure or fast money promise',
      weight: 30,
      category: 'Money Loss',
      explanation: 'Promises of guaranteed profit, doubled cash, crypto signals, or easy loans are common fraud hooks.',
      evidence: financialHits
    });
  }

  const rawScore = matchedRules.reduce((sum, rule) => sum + rule.weight, 0);
  const score = Math.min(100, rawScore);
  const level = getRiskLevel(score);
  const isSafe = score === 0;
  const verdict: TriageResult['verdict'] = isSafe
    ? 'Likely Safe (Verify Independently)'
    : 'Unsafe / Suspicious';

  const matchedIdSet = new Set<MatchedRule['id']>(matchedRules.map((rule) => rule.id));
  const partial: Omit<TriageResult, 'incidentSummary'> = {
    score,
    rawScore,
    level,
    verdict,
    isSafe,
    riskSummary: buildRiskSummary(matchedIdSet),
    safetySteps: SAFETY_STEPS,
    zeroScoreNote: isSafe ? ZERO_SCORE_NOTE : null,
    matchedRules,
    redactedPreview,
    containedSecrets,
    urlCount: inspected.urls.length,
    analyzedAt: new Date().toISOString()
  };

  return {
    ...partial,
    incidentSummary: buildIncidentSummary(partial)
  };
}
