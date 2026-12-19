export interface PlaybookStep {
  id: string;
  title: string;
  detail: string;
}

export interface ReportTemplate {
  id: string;
  label: string;
  recipient: string;
  subject: string;
  body: string;
}

export interface Playbook {
  id: 'whatsapp_takeover' | 'otp_or_link_clicked';
  title: string;
  subtitle: string;
  urgencyNote: string;
  steps: PlaybookStep[];
  templates: ReportTemplate[];
}

export interface PlaybooksLoadResult {
  playbooks: Playbook[];
  source: 'json' | 'fallback';
}

export const FALLBACK_PLAYBOOKS: Playbook[] = [
  {
    id: 'whatsapp_takeover',
    title: 'WhatsApp Takeover Recovery',
    subtitle:
      'Follow these steps if someone logged into your WhatsApp account or tricked you into sharing a registration code.',
    urgencyNote:
      'Act quickly so the attacker cannot message your contacts or request money in your name.',
    steps: [
      {
        id: 'wa_1',
        title: 'Sign back in with your own phone number',
        detail:
          'Open WhatsApp and verify your number again. Once you complete SMS verification, the attacker is automatically signed out of your account.'
      },
      {
        id: 'wa_2',
        title: 'Remove any unknown linked devices',
        detail:
          'Go to Settings, then Linked Devices, and log out of every computer, browser, or tablet session you do not recognize.'
      },
      {
        id: 'wa_3',
        title: 'Turn on two step verification',
        detail:
          'Open Settings, then Account, then Two step verification. Choose a personal six digit PIN and add a recovery email address you control.'
      },
      {
        id: 'wa_4',
        title: 'Warn your family, friends, and work groups',
        detail:
          'Use a phone call or another app to tell contacts not to send money, click links, or share codes requested by your account.'
      },
      {
        id: 'wa_5',
        title: 'Wait out any lockout timer safely',
        detail:
          'If WhatsApp shows a countdown because the attacker set a PIN, do not pay anyone to unlock it. Only official WhatsApp recovery can reset it.'
      },
      {
        id: 'wa_6',
        title: 'Save screenshots and report the incident',
        detail:
          'Keep screenshots of the scam chat, sender number, and any suspicious link, then email WhatsApp support and report to your local cybercrime helpline.'
      }
    ],
    templates: [
      {
        id: 'wa_support',
        label: 'WhatsApp Support Email Template',
        recipient: 'support@whatsapp.com',
        subject: 'Lost or stolen account takeover request',
        body:
          'Hello WhatsApp Support Team,\n\nMy WhatsApp account was accessed without my permission after a suspicious message or impersonation attempt.\n\nPhone number with country code: [ENTER NUMBER]\nApproximate date and time noticed: [ENTER DATE AND TIME]\nWhat happened in brief: [ENTER SHORT SUMMARY WITHOUT ANY CODES OR PINS]\n\nPlease help secure my account and deactivate unauthorized access.\n\nThank you,\n[YOUR NAME]'
      },
      {
        id: 'wa_contacts',
        label: 'Warning Message for Contacts',
        recipient: 'Family, friends, and group chats',
        subject: 'Important warning about my WhatsApp account',
        body:
          'Hi everyone, please note that my WhatsApp account was compromised today. If you receive any message asking for money, verification codes, gift cards, or clicking a link, please ignore it and call me directly to confirm. I am working on securing the account now.'
      }
    ]
  },
  {
    id: 'otp_or_link_clicked',
    title: 'OTP Shared or Suspicious Link Clicked',
    subtitle:
      'Use this guide if you opened a risky link, installed an unknown APK file, or accidentally shared a verification code.',
    urgencyNote:
      'Freeze money movement first, then secure your email and mobile banking logins from a clean device.',
    steps: [
      {
        id: 'otp_1',
        title: 'Disconnect and stop interacting with the page',
        detail:
          'Close the browser tab immediately. If you downloaded or installed an unknown APK or app, turn on airplane mode so it cannot read new messages or send data.'
      },
      {
        id: 'otp_2',
        title: 'Call your bank using the official number',
        detail:
          'Dial the helpline printed on the back of your debit or credit card or on the official bank website. Ask them to freeze cards, disable online transfers, and monitor recent activity.'
      },
      {
        id: 'otp_3',
        title: 'Change passwords from a separate clean device',
        detail:
          'Reset your email password first, then your banking app, social accounts, and cloud storage. Do not reuse the same password on two services.'
      },
      {
        id: 'otp_4',
        title: 'Log out all active sessions and turn on 2FA',
        detail:
          'Check security settings in your email and bank apps. Remove unfamiliar devices, revoke suspicious app permissions, and turn on authenticator based two factor security.'
      },
      {
        id: 'otp_5',
        title: 'Remove suspicious apps and check device permissions',
        detail:
          'Uninstall any newly added app, APK installer, or screen sharing tool. Check SMS, accessibility, and device admin permissions before reconnecting to the internet.'
      },
      {
        id: 'otp_6',
        title: 'Gather evidence and file a formal report',
        detail:
          'Save screenshots of the scam message, call log, suspicious URL, transaction reference numbers, and timestamps. Never include raw OTPs, PINs, or passwords in shared notes.'
      }
    ],
    templates: [
      {
        id: 'bank_fraud',
        label: 'Bank Fraud Report Template',
        recipient: 'Your bank official fraud helpline or email',
        subject: 'Urgent unauthorized access or phishing report',
        body:
          'Hello Fraud Response Team,\n\nI am reporting a suspected phishing message or unauthorized account risk involving my account.\n\nAccount holder name: [YOUR NAME]\nLast four digits of account or card: [LAST 4 DIGITS ONLY]\nDate and time of incident: [ENTER DATE AND TIME]\nSuspicious sender or link: [PASTE REDACTED LINK OR NUMBER]\nAny unauthorized transaction reference: [ENTER REFERENCE OR NONE]\n\nPlease freeze affected cards and channels temporarily, flag my account for monitoring, and share my complaint reference number.\n\nNote: I have not included any OTP, PIN, or password in this message.\n\nThank you,\n[YOUR NAME]\n[YOUR CONTACT NUMBER]'
      },
      {
        id: 'cyber_report',
        label: 'Cybercrime Complaint Summary',
        recipient: 'Local cybercrime portal or police helpdesk',
        subject: 'Phishing and scam incident report',
        body:
          'Incident summary for formal reporting:\n\nType of incident: Suspicious link clicked or verification code requested\nDate and time: [ENTER DATE AND TIME]\nPlatform used by scammer: [SMS / WHATSAPP / EMAIL / CALL]\nSender ID or phone number: [ENTER SENDER]\nSuspicious link or domain: [ENTER HOSTNAME]\nFinancial loss status: [NONE / AMOUNT AND TRANSACTION ID]\nEvidence attached: Screenshots of message, sender profile, and call history\n\nI confirm that raw OTPs, PINs, and passwords have been left out of this summary.'
      }
    ]
  }
];

function isValidPlaybook(value: unknown): value is Playbook {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  if (candidate.id !== 'whatsapp_takeover' && candidate.id !== 'otp_or_link_clicked') {
    return false;
  }
  return (
    typeof candidate.title === 'string' &&
    typeof candidate.subtitle === 'string' &&
    Array.isArray(candidate.steps) &&
    candidate.steps.length > 0 &&
    Array.isArray(candidate.templates) &&
    candidate.templates.length > 0
  );
}

export async function loadPlaybooks(): Promise<PlaybooksLoadResult> {
  try {
    const response = await fetch('/playbooks.json', { cache: 'no-cache' });
    if (!response.ok) {
      return { playbooks: FALLBACK_PLAYBOOKS, source: 'fallback' };
    }
    const data = (await response.json()) as { playbooks?: unknown };
    if (!data || !Array.isArray(data.playbooks)) {
      return { playbooks: FALLBACK_PLAYBOOKS, source: 'fallback' };
    }
    const valid = data.playbooks.filter(isValidPlaybook);
    if (valid.length < 2) {
      return { playbooks: FALLBACK_PLAYBOOKS, source: 'fallback' };
    }
    return { playbooks: valid, source: 'json' };
  } catch {
    return { playbooks: FALLBACK_PLAYBOOKS, source: 'fallback' };
  }
}
