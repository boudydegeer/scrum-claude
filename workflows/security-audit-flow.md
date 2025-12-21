# Security Audit Flow

## Overview
Security Audit is a comprehensive review of the codebase and infrastructure for vulnerabilities, compliance issues, and security best practices. The Security agent leads this process, identifying risks and recommending mitigations.

## Trigger
- User runs `/security-audit`
- User says "run a security audit" or "check security"
- Before major releases
- After security incident
- Scheduled periodic audit

## Agents Involved
- **Claude** (coordinator) - Oversees audit process
- **Security** - Leads the security assessment
- **DevOps** - Reviews infrastructure security
- **Tech Lead** - Provides codebase context

## Skills Used
- `comment-issue` - To document findings
- `create-issue` - To create security tickets

## Prerequisites
- Access to codebase
- Dependency manifest files (package.json, requirements.txt, etc.)
- Infrastructure configuration access
- GitHub repository configured

## Process

### Step 1: Start Security Audit
Claude announces: "Starting Security Audit."

Security agent defines scope:
- Full audit vs targeted audit
- Specific areas of concern
- Compliance requirements (OWASP, SOC2, etc.)

### Step 2: Dependency Vulnerability Scan

#### 2.1 Run Dependency Audit
```bash
# JavaScript/Node
npm audit --json

# Python
pip-audit

# General
snyk test
```

#### 2.2 Categorize Findings
- **Critical**: Actively exploited, immediate fix required
- **High**: Serious vulnerability, fix in current sprint
- **Medium**: Should be addressed, schedule fix
- **Low**: Minor risk, track for future

### Step 3: Static Code Analysis

#### 3.1 Security-Focused Code Review
Security agent scans for:

**Authentication Issues:**
- [ ] Hardcoded credentials
- [ ] Weak password policies
- [ ] Session management flaws
- [ ] Missing MFA considerations

**Authorization Issues:**
- [ ] Missing access controls
- [ ] Privilege escalation risks
- [ ] Insecure direct object references

**Input Validation:**
- [ ] SQL injection vectors
- [ ] XSS vulnerabilities
- [ ] Command injection risks
- [ ] Path traversal issues

**Data Protection:**
- [ ] Sensitive data exposure
- [ ] Inadequate encryption
- [ ] Insecure data storage
- [ ] PII handling issues

**Security Misconfigurations:**
- [ ] Debug mode in production
- [ ] Default credentials
- [ ] Unnecessary features enabled
- [ ] Missing security headers

### Step 4: Infrastructure Security Review
DevOps assists with:

#### 4.1 Configuration Review
- [ ] Secrets management
- [ ] Environment isolation
- [ ] Network security
- [ ] Access controls

#### 4.2 Container/Cloud Security
- [ ] Base image vulnerabilities
- [ ] Container configurations
- [ ] Cloud IAM policies
- [ ] Resource permissions

### Step 5: Compliance Check
If applicable, verify against:
- OWASP Top 10
- CIS Benchmarks
- SOC2 requirements
- GDPR requirements
- PCI-DSS (if handling payments)

### Step 6: Compile Findings Report

#### 6.1 Executive Summary
- Overall security posture
- Critical issues count
- Risk level assessment

#### 6.2 Detailed Findings
For each finding:
- **ID**: SEC-001
- **Severity**: Critical/High/Medium/Low
- **Title**: Brief description
- **Location**: File/line or infrastructure component
- **Description**: What the issue is
- **Impact**: What could happen if exploited
- **Remediation**: How to fix it
- **References**: CVE, OWASP, etc.

### Step 7: Create Action Items

#### 7.1 Critical/High Issues
Create GitHub issues immediately:
```bash
gh issue create --title "[SECURITY] [severity]: [title]" \
  --body "[detailed finding]" \
  --label "security,priority-high"
```

#### 7.2 Medium/Low Issues
Document and schedule for future sprints.

### Step 8: Present Findings
Claude presents to user:
- Summary of security posture
- Critical issues requiring immediate attention
- Recommended remediation timeline
- Compliance status

### Step 9: Follow-up Plan
Security defines:
- Remediation priorities
- Verification process for fixes
- Next audit schedule

## Severity Classification

| Severity | Response Time | Examples |
|----------|--------------|----------|
| Critical | Immediate (24h) | RCE, SQL injection, exposed secrets |
| High | This sprint | Auth bypass, sensitive data exposure |
| Medium | Next sprint | XSS, CSRF, weak encryption |
| Low | Backlog | Info disclosure, best practice violations |

## Expected Outcome
- Comprehensive security assessment complete
- All vulnerabilities identified and categorized
- Critical issues have GitHub tickets created
- Remediation plan established
- Compliance status documented
- Next audit scheduled

## Example Session

```
User: "/security-audit"

Claude: "Starting Security Audit."

Security: "Defining scope: Full application audit
           Compliance target: OWASP Top 10"

Security: "Phase 1: Dependency Scan"
Security: "Running npm audit..."

Security: "Dependency findings:
           - Critical: 0
           - High: 2
             * lodash@4.17.15 - Prototype pollution
             * axios@0.21.0 - SSRF vulnerability
           - Medium: 5
           - Low: 12"

Security: "Phase 2: Static Code Analysis"

Security: "Scanning for authentication issues..."
Security: "[!] Found: Hardcoded API key in config.js:15"
Security: "[!] Found: Session token in URL parameter (auth.js:89)"

Security: "Scanning for injection vulnerabilities..."
Security: "[!] Found: Unsanitized SQL query (db/users.js:42)"
Security: "[x] No command injection found"
Security: "[x] No XSS vectors found"

Security: "Scanning for data protection..."
Security: "[!] Found: Password logged in debug mode (login.js:28)"
Security: "[x] Encryption properly implemented"

DevOps: "Phase 3: Infrastructure Review"
DevOps: "[x] Secrets in environment variables
         [!] S3 bucket has public read access
         [x] Network properly segmented
         [!] Admin dashboard accessible without VPN"

Security: "Phase 4: OWASP Top 10 Compliance"
Security: "A01 Broken Access Control: PASS
           A02 Cryptographic Failures: PASS
           A03 Injection: FAIL (SQL injection found)
           A04 Insecure Design: PASS
           A05 Security Misconfiguration: FAIL (2 issues)
           A06 Vulnerable Components: FAIL (2 high deps)
           A07 Auth Failures: FAIL (hardcoded key)
           A08 Software Integrity: PASS
           A09 Logging Failures: FAIL (password logged)
           A10 SSRF: FAIL (axios vulnerability)"

Security: "Compiling report..."

Security: "=== SECURITY AUDIT REPORT ===

           Overall Risk Level: HIGH

           Critical Findings: 1
           - SEC-001: Hardcoded API key (config.js)

           High Findings: 4
           - SEC-002: SQL injection (db/users.js)
           - SEC-003: Session in URL (auth.js)
           - SEC-004: lodash prototype pollution
           - SEC-005: axios SSRF vulnerability

           Medium Findings: 3
           - SEC-006: Password in logs
           - SEC-007: Public S3 bucket
           - SEC-008: Admin without VPN

           OWASP Compliance: 5/10 PASS"

Security: "Creating tickets for critical/high issues..."
Security: [Creates 5 GitHub issues with security label]

Claude: "Security Audit Complete.

         Summary:
         - Risk Level: HIGH
         - Critical: 1, High: 4, Medium: 3
         - OWASP Compliance: 50%

         Immediate Actions Required:
         1. Rotate and remove hardcoded API key
         2. Fix SQL injection in user queries
         3. Update lodash and axios

         5 security tickets created in backlog.
         Recommend addressing critical/high issues
         before next deployment."
```
