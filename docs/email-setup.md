# How email works on adelin.work

Two separate jobs, two separate services. They share one domain but never touch each other.

| Job | Direction | Service | Cost |
|---|---|---|---|
| Receive mail sent to `hello@adelin.work` | in | Cloudflare Email Routing | free |
| Deliver the contact form to my inbox | out (from the site) | Resend | free tier (3,000/month, 100/day) |

Cloudflare Email Routing is a **forwarder only**. It cannot send, and it has no mailbox. Resend is a **sender only**. We do not use its receiving feature (it would fight with Routing over the MX records).

---

## 1. The big picture

```mermaid
flowchart LR
  subgraph IN["Inbound: someone emails me"]
    S1[Sender's mail server] -->|"MX lookup: adelin.work"| CF[Cloudflare Email Routing]
    CF -->|"rule: hello@ → forward"| GM[(Gmail inbox)]
  end

  subgraph OUT["Outbound: contact form"]
    V[Visitor browser] -->|"POST /api/contact"| W[Cloudflare Worker]
    W -->|"HTTPS + API key"| R[Resend API]
    R -->|"SMTP, signed with DKIM"| GM2[(Gmail inbox)]
  end
```

## 2. Inbound mail, step by step

```mermaid
sequenceDiagram
  participant Sender
  participant DNS as DNS (Cloudflare)
  participant MX as Cloudflare MX servers
  participant Rule as Routing rule
  participant Gmail
  Sender->>DNS: Who handles mail for adelin.work?
  DNS-->>Sender: MX route1/2/3.mx.cloudflare.net
  Sender->>MX: SMTP: To hello@adelin.work
  MX->>Rule: Match address hello@adelin.work?
  Rule-->>MX: Yes, forward to my Gmail
  MX->>Gmail: Forward the message
  Note over MX,Rule: No rule matched means the message is dropped (catch-all is off)
```

Things to know:
- The forwarded copy arrives in Gmail from the original sender's address, so **Reply** goes to them. But you reply *as your Gmail address*, not as `hello@adelin.work`, unless you set up "Send mail as" in Gmail (needs an SMTP relay; optional, skipped).
- The destination address (Gmail) had to be **verified** once by clicking a link Cloudflare emailed.
- Catch-all is off, so typos like `helo@adelin.work` are dropped instead of reaching you.

## 3. Outbound mail (contact form), step by step

```mermaid
sequenceDiagram
  participant V as Visitor
  participant P as /contact page
  participant W as Worker (worker/contact.ts)
  participant R as Resend
  participant G as Gmail
  V->>P: Fills in name, email, message
  P->>W: POST /api/contact (FormData)
  W->>W: Honeypot filled? → pretend success, send nothing
  W->>W: Validate name, email, message (20–4000 chars)
  W->>W: Turnstile token valid? (only when configured)
  W->>R: POST api.resend.com/emails (Bearer RESEND_API_KEY)
  R->>G: SMTP from no-reply@adelin.work (DKIM-signed)
  R-->>W: 200 OK
  W-->>P: {"ok": true}
  P-->>V: "> sent. Thanks, I will reply soon."
```

The email you receive has `reply_to` set to the visitor's address, so **Reply** in Gmail answers the visitor directly.

## 4. Why DNS records are needed

Mail providers distrust mail that cannot prove it came from the domain it claims. Three checks, all stored in DNS:

```mermaid
flowchart TD
  M[Message from no-reply@adelin.work] --> SPF{"SPF: is Resend allowed<br/>to send for this domain?"}
  M --> DKIM{"DKIM: does the signature<br/>match the public key in DNS?"}
  SPF --> DMARC{"DMARC: did SPF or DKIM pass<br/>and align with the From domain?"}
  DKIM --> DMARC
  DMARC -->|pass| INBOX[Inbox]
  DMARC -->|fail| SPAM[Spam or rejected]
```

### Records on adelin.work

| Type | Name | Value | Purpose |
|---|---|---|---|
| MX | `@` | `route1.mx.cloudflare.net` (22), `route2…` (37), `route3…` (55) | Inbound: send mail to Cloudflare |
| TXT | `@` | `v=spf1 include:_spf.mx.cloudflare.net ~all` | SPF for Cloudflare forwarding |
| TXT | `resend._domainkey` | `p=MIGfMA0GCSq…` (long public key) | DKIM public key for Resend |
| CNAME | `send` | `send.forge.rmta.net` | Resend return-path / bounce handling (SPF alignment) |
| CNAME | `rsend` | `rsend-euw1.forge.rmta.net` | Resend region-specific return path |
| TXT | `_dmarc` | `v=DMARC1; p=none;` | DMARC policy: monitor only |

All mail records must stay **DNS only** (grey cloud, not proxied).

Why the root SPF has no Resend entry: Resend sends with return-path `send.adelin.work`, so SPF is evaluated on that subdomain, which the `send` CNAME handles. The root SPF only covers Cloudflare.

## 5. Configuration in the project

| Where | Name | Kind | Value |
|---|---|---|---|
| `wrangler.jsonc` `vars` | `CONTACT_TO` | variable | `adelin.ghanayem@gmail.com` |
| `wrangler.jsonc` `vars` | `CONTACT_FROM` | variable | `Adelin Work <no-reply@adelin.work>` |
| Cloudflare dashboard | `RESEND_API_KEY` | **secret** | sending-only Resend key `website-contact-form` |
| Cloudflare dashboard | `TURNSTILE_SECRET` | secret | (bot protection, not set yet) |
| Cloudflare build var | `PUBLIC_TURNSTILE_SITE_KEY` | variable | (bot protection, not set yet) |

Dashboard-set plain variables are **overwritten by every `wrangler deploy`** unless they are also in `wrangler.jsonc`. That is why the two plain ones live in the file. Secrets survive deploys.

---

## 6. Doing it all manually (from zero)

### A. Receive mail (Cloudflare Email Routing)
1. Cloudflare dashboard → **adelin.work** → **Email** → **Email Routing** → **Get started**.
2. Create an address: custom address `hello`, action **Send to an email**, destination your Gmail.
3. Gmail receives a verification email from Cloudflare. Click the link. (Rule stays inactive until verified.)
4. When asked, accept **Add records and enable**. This creates the 3 MX records and the SPF TXT.
5. **Routing rules** tab → **Catch-all** → leave **Drop** (or forward, if you want typos delivered).
6. Test: from another mail account, write to `hello@adelin.work`. It should land in Gmail within a minute.

### B. Send mail from the site (Resend)
1. Sign up at resend.com.
2. **Domains** → **Add Domain** → `adelin.work`, region closest to you (we used eu-west-1).
3. Resend shows DNS records. Add them in Cloudflare → **DNS** → **Records**:
   - TXT `resend._domainkey` with the long `p=…` value
   - CNAME `send` → value shown, **DNS only**
   - CNAME `rsend` → value shown, **DNS only** (if shown)
   - Optional TXT `_dmarc` = `v=DMARC1; p=none;`
   - Do **not** add Resend's MX or turn on "Enable receiving".
   - Shortcut: Cloudflare DNS → **Import and Export** → upload a BIND file with these lines (leave "Proxy imported DNS records" unticked).
4. Back in Resend click **Verify DNS Records**. Wait until the status says **Verified** (minutes; up to a few hours).
5. **API keys** → **Create API Key**: name `website-contact-form`, permission **Sending access**, domain `adelin.work`. Copy it immediately (shown once).
6. Cloudflare → **Workers & Pages** → `adelin-work-website` → **Settings** → **Variables and Secrets** → **Add variable**:
   - `RESEND_API_KEY`, tick **Secret**, paste the key.
   - `CONTACT_TO` and `CONTACT_FROM` (also put them in `wrangler.jsonc` `vars`).
7. Deploy (push to `main`), then submit the form on https://adelin.work/contact. Check Resend → **Emails** for status **Delivered**.

### C. Bot protection (planned, not done yet)

```mermaid
flowchart LR
  B[Bot or human] --> RL{"Cloudflare rate limit<br/>5 req / 10 min / IP"}
  RL -->|over limit| X1[Blocked at the edge]
  RL --> T{"Turnstile token valid?"}
  T -->|no| X2[400]
  T --> H{"Honeypot empty and<br/>filled in > 3 s?"}
  H -->|no| X3[Silent fake success]
  H --> OK[Send via Resend]
```

1. **Turnstile**: Cloudflare → **Turnstile** → **Add widget**, hostname `adelin.work`, mode **Managed**. Put the *site key* in the build variable `PUBLIC_TURNSTILE_SITE_KEY`, the *secret key* in the Worker secret `TURNSTILE_SECRET`. The code already supports both.
2. **Rate limit**: Cloudflare → `adelin.work` → **Security** → **WAF** → **Rate limiting rules**: path equals `/api/contact`, 5 requests per 10 minutes per IP, action Block.
3. **Time check** (needs a small code change): a hidden timestamp field; reject submissions under about 3 seconds.
4. The honeypot (`website` field) already exists.

---

## 7. Troubleshooting

| Symptom | Likely cause | Check |
|---|---|---|
| Form says "Could not send the message" (502) | Bad or missing `RESEND_API_KEY`, or domain unverified | Resend → **Logs**; Worker logs |
| Form returns `{"ok":true}` but nothing arrives | Honeypot triggered, or message went to Gmail spam | Resend → **Emails** status; Gmail spam |
| Resend says domain "Pending" for hours | DNS record typo, or proxied (orange cloud) | `nslookup -type=TXT resend._domainkey.adelin.work 1.1.1.1` |
| `hello@` mail never arrives | Destination unverified, rule disabled, or catch-all typo | Cloudflare → Email Routing → **Activity log** |
| Variables vanished after a deploy | Plain variable set only in the dashboard | Add to `wrangler.jsonc` `vars` |
| Mail lands in spam | Missing DKIM/SPF or DMARC fail | Gmail → **Show original** → look at SPF/DKIM/DMARC lines |

## 8. Rotating or revoking things

- **Leaked Resend key**: Resend → **API keys** → delete it, create a new one, replace the Worker secret.
- **Stop receiving mail**: disable the rule in Email Routing.
- **Change where the form goes**: edit `CONTACT_TO` in `wrangler.jsonc` and push.
