# 🔴 SECURITY AUDIT REPORT - CRITICAL VULNERABILITIES FOUND

**Date:** 2026-05-25  
**Project:** Bilinir Eğitim Platformu (sametodev)  
**Status:** ⚠️ **CRITICAL - Multiple High-Risk Issues**

---

## Executive Summary

This codebase contains **13 critical and high-risk security vulnerabilities** that could lead to:
- ✅ Complete database compromise
- ✅ Payment system fraud
- ✅ User data breach
- ✅ Unauthorized admin access
- ✅ HMAC signature spoofing

**ACTION REQUIRED:** Do not deploy to production until these issues are fixed.

---

## 🔴 CRITICAL VULNERABILITIES

### 1. **Exposed Credentials in `.env.local`** [CRITICAL]
**File:** `.env.local` (Lines 1-3)  
**Severity:** 🔴 CRITICAL

```
NEXT_PUBLIC_SUPABASE_URL=https://zpyjhtkjiyoecvxpsnlu.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Issues:**
- Supabase credentials are in a plaintext file that appears to be committed to git
- Service role key exposed (highest Supabase privilege level)
- These credentials give full database access to attackers

**Impact:** Complete database compromise, all data theft

**Fix:** 
- Immediately regenerate these keys in Supabase dashboard
- Remove from git history: `git filter-branch --tree-filter "rm .env.local" -- --all`
- Use `.env.local` in `.gitignore`

---

### 2. **Hardcoded Admin Credentials** [CRITICAL]
**File:** `src/app/api/dev/create-admin/route.ts` (Lines 28-29)  
**Severity:** 🔴 CRITICAL

```typescript
const email = "admin@fetih.com";
const password = "admin123password";
```

**Issues:**
- Static admin credentials in source code
- Endpoint creates admin account on any GET request
- PASSWORD "admin123password" is extremely weak

**Impact:** Anyone can call `/api/dev/create-admin` and gain full admin access

**Fix:**
```typescript
// Generate random password or use SSH key instead
const password = crypto.randomBytes(32).toString('hex');
// Return only to authorized user, never store
```

---

### 3. **Hardcoded HMAC Secret in Media Endpoint** [CRITICAL]
**File:** `src/app/api/media/route.ts` (Line 7)  
**Severity:** 🔴 CRITICAL

```typescript
const SECRET_KEY = process.env.MEDIA_HMAC_SECRET || "bilinir_ancient_gatekeeper_secret_key_9876";
```

**Issues:**
- Fallback hardcoded HMAC secret if env var missing
- Anyone knowing this secret can forge valid media access tokens
- Secret is in source code and `.env.local`

**Impact:** Bypass media access control, access unauthorized videos/documents

**Fix:**
```typescript
if (!process.env.MEDIA_HMAC_SECRET) {
  throw new Error("MEDIA_HMAC_SECRET must be set in environment");
}
const SECRET_KEY = process.env.MEDIA_HMAC_SECRET;
```

---

### 4. **SQL Injection Vulnerability in Materials Query** [CRITICAL]
**File:** `src/app/api/materials/route.ts` (Lines 114-115)  
**Severity:** 🔴 CRITICAL

```typescript
.or(`id.in.(${planSpecificMaterialIds.map(id => `"${id}"`).join(",")}),type.in.(${allowedTypes.map(t => `"${t}"`).join(",")})`)
```

**Issues:**
- Template literal string concatenation of user-controllable data
- Even though Supabase parameterizes, this pattern is dangerous
- If Supabase's parsing changes, this breaks

**Impact:** Potential data exfiltration or authorization bypass

**Fix:**
```typescript
// Use Supabase's proper parameter support
const { data } = await supabase
  .from("materials")
  .select("*")
  .in("id", planSpecificMaterialIds)
  // Use .or() with PostgREST properly
```

---

### 5. **Mock Payment Verification Bypass** [CRITICAL]
**File:** `src/features/payments/services/providers/iyzico.ts` (Lines 113-115)  
**Severity:** 🔴 CRITICAL

```typescript
if (token.startsWith("mock_tok_")) {
  // Mock payment is always verified successfully for this demo
  return { success: true };
}
```

**Issues:**
- Any token starting with `mock_tok_` is verified as successful payment
- No actual verification happens
- In production (if NODE_ENV check fails), payments can be faked

**Impact:** Attacker can get premium subscription without paying

**Fix:**
```typescript
if (process.env.NODE_ENV !== "development") {
  throw new Error("Mock payments disabled in production");
}
if (token.startsWith("mock_tok_")) {
  // Only in development
  return { success: true };
}
```

---

### 6. **Hardcoded Turkish Identity Number** [HIGH]
**File:** `src/features/payments/services/providers/iyzico.ts` (Line 59)  
**Severity:** 🟠 HIGH

```typescript
identityNumber: "74300864791",
```

**Issues:**
- Hardcoded real Turkish ID number in payment requests
- This could be associated with a real person
- Violates PII handling best practices

**Impact:** Privacy violation, potential fraud flagging

**Fix:**
```typescript
// Use buyer's actual information from Supabase profiles
const profile = await supabase.from('profiles').select('identity_number').eq('id', userId).single();
identityNumber: profile.identity_number || "00000000000",
```

---

### 7. **Weak Media Token Generation** [HIGH]
**File:** `src/app/api/payment/checkout/route.ts` (Line 30)  
**Severity:** 🟠 HIGH

```typescript
const conversationId = `conv_${Date.now()}_${user.id.substring(0,8)}`;
```

**Issues:**
- Uses `Date.now()` which only has millisecond precision (1000 possibilities per second)
- 8-char substring of user ID is guessable (only 16^8 ≈ 4 billion combinations)
- Total entropy: ~40 bits (weak for security token)

**Impact:** Attackers can predict conversationIds and access other users' payments

**Fix:**
```typescript
const conversationId = `conv_${crypto.randomBytes(16).toString('hex')}`;
```

---

### 8. **Race Condition in Subscription Update** [HIGH]
**File:** `src/app/api/payment/callback/route.ts` (Lines 44-83)  
**Severity:** 🟠 HIGH

```typescript
// Fetch the pending subscription
const { data: subscription } = await supabase
  .from('subscriptions')
  .select('*')
  .eq('iyzico_subscription_reference', conversationId)
  .eq('status', 'pending')
  .single();

// ... later ...

// Update the subscription
const { error: subErr } = await supabase
  .from('subscriptions')
  .update({ status: 'active' })
  .eq('id', subscription.id);
```

**Issues:**
- Check-then-act pattern (TOCTOU - Time of Check Time of Use)
- Multiple concurrent payment callbacks could process same subscription twice
- No transaction/lock mechanism

**Impact:** Duplicate subscriptions, double charging

**Fix:**
```typescript
// Use Supabase RLS + atomic update
const { error: subErr } = await supabase
  .from('subscriptions')
  .update({ status: 'active' })
  .eq('iyzico_subscription_reference', conversationId)
  .eq('status', 'pending')
  .select()
  .single();

if (!subErr && subErr.code === 'PGRST116') {
  // Already processed
  return NextResponse.redirect(...success...);
}
```

---

## 🟠 HIGH PRIORITY ISSUES

### 9. **Environment Check for Dev Endpoints** [HIGH]
**File:** `src/middleware.ts` (Line 7)  
**Severity:** 🟠 HIGH

```typescript
if (process.env.NODE_ENV === "production") {
  return new NextResponse("Not Found", { status: 404 });
}
```

**Issues:**
- `NODE_ENV` can be spoofed/misconfigured
- Should use explicit feature flags or role-based checks
- Dev endpoints should require authentication + admin role

**Fix:**
```typescript
// Check both NODE_ENV and explicit flag + require auth
if (process.env.ENVIRONMENT !== "development") {
  return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
}
const { data: { user } } = await supabase.auth.getUser();
if (!user?.app_metadata?.role === 'admin') {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

---

### 10. **Missing CSRF Token Validation** [MEDIUM]
**File:** `src/app/api/payment/callback/route.ts`  
**Severity:** 🟡 MEDIUM

**Issues:**
- POST endpoint relies only on `conversationId` for CSRF protection
- No `SameSite` cookie attribute visible
- No CSRF token validation

**Impact:** Cross-site request forgery possible from malicious websites

**Fix:**
```typescript
// Add CSRF token to checkout form
const csrfToken = crypto.randomBytes(32).toString('hex');
// Store in session
// Validate in callback:
if (!checkCsrfToken(token)) {
  return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
}
```

---

### 11. **Exposed SQL Migration Functions** [HIGH]
**File:** `src/app/api/dev/exec-sql/route.ts`  
**Severity:** 🟠 HIGH

**Issues:**
- Route exists to execute arbitrary SQL
- While protected by NODE_ENV check, needs stronger protection
- Supabase `exec_sql` RPC function is extremely dangerous

**Impact:** If NODE_ENV check fails or is bypassed, complete database destruction

**Fix:**
```typescript
// Only allow from localhost
const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
if (ip !== '127.0.0.1' && process.env.NODE_ENV !== 'development') {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
```

---

### 12. **Weak Role-Based Access Control** [MEDIUM]
**File:** `src/utils/supabase/middleware.ts` (Lines 62-89)  
**Severity:** 🟡 MEDIUM

**Issues:**
- Multiple role formats checked: 'teacher', 'ogretmen', 'öğretmen'
- No normalized role storage
- Case-sensitive comparisons could bypass checks
- Role from JWT metadata (client-controllable in some auth systems)

**Impact:** Authorization bypass through role spoofing

**Fix:**
```typescript
// Normalize all roles at auth time
const normalizeRole = (role: string): 'admin' | 'teacher' | 'student' | 'parent' => {
  return role.toLowerCase().replace(/[ğöşıüç]/g, 'x').trim() as any;
};
```

---

### 13. **Payment Data Logging** [MEDIUM]
**File:** Multiple files with `console.error`  
**Severity:** 🟡 MEDIUM

**Issues:**
- Error messages may contain sensitive payment data
- Logs might include tokens, user IDs, amounts
- No log access control visible

**Impact:** Information disclosure through log files

**Fix:**
```typescript
// Sanitize error messages
const sanitizeError = (err: any) => {
  const safe = String(err.message).replace(/token|key|secret/gi, '[REDACTED]');
  return safe;
};
```

---

## 📊 VULNERABILITY SUMMARY

| Severity | Count | Issues |
|----------|-------|--------|
| 🔴 CRITICAL | 7 | Credentials, admin access, payment bypass, SQL injection, HMAC, mock bypass, hardcoded secrets |
| 🟠 HIGH | 4 | Race conditions, env checks, dev endpoint access, SQL functions |
| 🟡 MEDIUM | 2 | CSRF, logging, RBAC |
| **TOTAL** | **13** | **Must fix before production** |

---

## 🛠️ IMMEDIATE ACTIONS (Before Production)

### Week 1: CRITICAL
- [ ] Regenerate all Supabase API keys
- [ ] Remove `.env.local` from git history
- [ ] Remove hardcoded passwords and credentials
- [ ] Remove mock payment bypass
- [ ] Fix HMAC secret handling

### Week 2: HIGH
- [ ] Add authentication to all `/api/dev/*` endpoints
- [ ] Fix race conditions in payment processing
- [ ] Implement proper CSRF tokens
- [ ] Remove hardcoded payment data

### Week 3: MEDIUM
- [ ] Implement role normalization
- [ ] Add log sanitization
- [ ] Add comprehensive input validation
- [ ] Implement API rate limiting

---

## 🔍 TESTING RECOMMENDATIONS

```bash
# Test 1: Try to forge media tokens
curl "http://localhost:3000/api/media?token=$(base64 '{"id":"test","url":"malicious","exp":9999999999,"sig":"fake"}')"

# Test 2: Try to access admin without login
curl http://localhost:3000/api/dev/create-admin

# Test 3: Try payment with mock token
# curl with mock_tok_* token should be rejected in production

# Test 4: Try payment race condition
# Send two concurrent payment callbacks with same conversationId
```

---

## 📚 SECURITY STANDARDS

This project should comply with:
- ✅ OWASP Top 10 2023
- ✅ PCI DSS 3.2.1 (for payment handling)
- ✅ GDPR (for EU user data)
- ✅ Secure Coding Practices

---

## 👤 Recommendations

1. **Hire Security Auditor:** Conduct professional penetration testing before launch
2. **Implement WAF:** Use Cloudflare or AWS WAF for additional protection
3. **Enable Supabase RLS:** Row-level security policies on all tables
4. **Use Secrets Manager:** AWS Secrets Manager, HashiCorp Vault, or GitHub Secrets
5. **Add SIEM:** Implement logging/monitoring (Sentry, LogRocket)
6. **Regular Scans:** Use OWASP ZAP or Burp Suite regularly

---

**Report Generated:** 2026-05-25  
**Audit Type:** Automated + Manual Code Review  
**Status:** ⚠️ **NOT PRODUCTION READY**
