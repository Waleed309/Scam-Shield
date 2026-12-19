import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_MESSAGES,
  SAFETY_STEPS,
  ZERO_SCORE_NOTE,
  analyzeMessage,
  containsSensitiveSecret,
  inspectUrlsAndSenders,
  redactSecrets
} from './scamEngine';
import { FALLBACK_PLAYBOOKS } from './playbooks';
import { createRedactedLogEntry } from './localLog';

const FORBIDDEN_DASHES = /[\u2013\u2014-]/;

test('zero score message produces Likely Safe verdict and caution note', () => {
  const result = analyzeMessage('Hello friend, let us meet for coffee at 5 PM tomorrow.');
  assert.equal(result.score, 0);
  assert.equal(result.level, 'Low');
  assert.equal(result.isSafe, true);
  assert.equal(result.verdict, 'Likely Safe (Verify Independently)');
  assert.ok(result.zeroScoreNote && result.zeroScoreNote.includes('voice cloning'));
  assert.ok(result.zeroScoreNote && result.zeroScoreNote.includes('QR codes'));
  assert.ok(result.zeroScoreNote && result.zeroScoreNote.includes('impersonation'));
  assert.equal(result.matchedRules.length, 0);
});

test('individual rule weights match 35, 25, 35, 30 and level boundaries', () => {
  const urgencyOnly = analyzeMessage('Final notice urgent action required within 24 hours');
  assert.equal(urgencyOnly.score, 25);
  assert.equal(urgencyOnly.level, 'Medium');
  assert.equal(urgencyOnly.verdict, 'Unsafe / Suspicious');

  const lureOnly = analyzeMessage('Join today for guaranteed profit and double your money');
  assert.equal(lureOnly.score, 30);
  assert.equal(lureOnly.level, 'Medium');

  const otpOnly = analyzeMessage('Please tell me your OTP now');
  assert.equal(otpOnly.score, 35);
  assert.equal(otpOnly.level, 'Medium');

  const linkOnly = analyzeMessage('Visit http://bit.ly/something');
  assert.equal(linkOnly.score, 35);
  assert.equal(linkOnly.level, 'Medium');

  const highCombo = analyzeMessage('Urgent final notice: send your OTP code');
  assert.equal(highCombo.score, 60);
  assert.equal(highCombo.level, 'High');

  const cappedCombo = analyzeMessage(
    'Urgent final notice: double your crypto signal profit, send OTP code, open http://bit.ly/login.verify.apk'
  );
  assert.equal(cappedCombo.rawScore, 125);
  assert.equal(cappedCombo.score, 100);
  assert.equal(cappedCombo.level, 'Critical');
});

test('all Bank OTP and WhatsApp Takeover demos trigger High or Critical risk', () => {
  for (const demo of DEMO_MESSAGES) {
    const result = analyzeMessage(demo.text);
    if (demo.category === 'Safe Sample') {
      assert.equal(result.score, 0);
      assert.equal(result.verdict, 'Likely Safe (Verify Independently)');
    } else {
      assert.ok(
        result.score >= 60,
        `Expected ${demo.id} to score at least 60, got ${result.score}`
      );
      assert.equal(result.verdict, 'Unsafe / Suspicious');
    }
  }
});

test('secret redaction removes raw OTPs, PINs, and passwords from summaries and logs', () => {
  const raw =
    'Your account is urgent suspended. Share OTP 482910 and PIN 7391 and password: MySecretPass123 right now.';
  assert.equal(containsSensitiveSecret(raw), true);

  const redacted = redactSecrets(raw);
  assert.equal(redacted.includes('482910'), false);
  assert.equal(redacted.includes('7391'), false);
  assert.equal(redacted.includes('MySecretPass123'), false);
  assert.ok(redacted.includes('[REDACTED]'));

  const result = analyzeMessage(raw);
  assert.equal(result.containedSecrets, true);
  assert.equal(result.incidentSummary.includes('482910'), false);
  assert.equal(result.incidentSummary.includes('7391'), false);
  assert.equal(result.incidentSummary.includes('MySecretPass123'), false);

  const logEntry = createRedactedLogEntry(result);
  assert.equal(logEntry.redactedPreview.includes('482910'), false);
  assert.equal(logEntry.redactedPreview.includes('7391'), false);
  assert.equal(logEntry.redactedPreview.includes('MySecretPass123'), false);
});

test('offline URL and sender inspector flags HTTP, punycode, login subdomains, shorteners, APKs, and emails', () => {
  const message =
    'Check http://login.verify.bank.example/update or https://xn--pypal-4ve.com/signin or https://bit.ly/freeapk or mail alert@verify.secure.example';
  const result = inspectUrlsAndSenders(message);

  assert.equal(result.urls.length, 3);
  const flagCodes = new Set(result.urls.flatMap((u) => u.flags.map((f) => f.code)));
  assert.ok(flagCodes.has('plain_http'));
  assert.ok(flagCodes.has('punycode'));
  assert.ok(flagCodes.has('suspicious_subdomain'));
  assert.ok(flagCodes.has('shortener'));

  const apkCheck = inspectUrlsAndSenders('Download https://files.example/bankguard.apk');
  const apkFlags = new Set(apkCheck.urls.flatMap((u) => u.flags.map((f) => f.code)));
  assert.ok(apkFlags.has('installer'));

  assert.equal(result.senders.length, 1);
  assert.equal(result.senders[0].kind, 'Email Address');
  assert.ok(result.senders[0].flags.some((f) => f.code === 'suspicious_subdomain'));
});

test('raw HTML input is never stripped into markup execution', () => {
  const payload = '<script>alert("xss")</script> Urgent OTP 123456';
  const result = analyzeMessage(payload);
  assert.equal(result.containedSecrets, true);
  assert.equal(result.incidentSummary.includes('123456'), false);
  assert.ok(result.redactedPreview.includes('<script>'));
});

test('written prose in safety steps, zero score note, summaries, and playbooks has no dashes or hyphens', () => {
  for (const step of SAFETY_STEPS) {
    assert.equal(FORBIDDEN_DASHES.test(step), false, `Found dash in safety step: ${step}`);
  }
  assert.equal(FORBIDDEN_DASHES.test(ZERO_SCORE_NOTE), false, 'Found dash in zero score note');

  const safeResult = analyzeMessage('See you at dinner tonight.');
  assert.equal(FORBIDDEN_DASHES.test(safeResult.incidentSummary), false, `Found dash in summary:\n${safeResult.incidentSummary}`);

  for (const playbook of FALLBACK_PLAYBOOKS) {
    assert.equal(FORBIDDEN_DASHES.test(playbook.title), false, `Dash in title: ${playbook.title}`);
    assert.equal(FORBIDDEN_DASHES.test(playbook.subtitle), false, `Dash in subtitle: ${playbook.subtitle}`);
    assert.equal(FORBIDDEN_DASHES.test(playbook.urgencyNote), false, `Dash in urgencyNote: ${playbook.urgencyNote}`);
    for (const step of playbook.steps) {
      assert.equal(FORBIDDEN_DASHES.test(step.title), false, `Dash in step title: ${step.title}`);
      assert.equal(FORBIDDEN_DASHES.test(step.detail), false, `Dash in step detail: ${step.detail}`);
    }
    for (const tpl of playbook.templates) {
      assert.equal(FORBIDDEN_DASHES.test(tpl.label), false, `Dash in template label: ${tpl.label}`);
      assert.equal(FORBIDDEN_DASHES.test(tpl.subject), false, `Dash in template subject: ${tpl.subject}`);
      assert.equal(FORBIDDEN_DASHES.test(tpl.body), false, `Dash in template body: ${tpl.body}`);
    }
  }
});
