<div align="center">
  <img src="banner.svg" alt="Gowtham M S — AI engineering and backend systems. Animated terminal showing real work across project repositories." width="100%" />

[![Portfolio](https://img.shields.io/badge/EXPLORE-PORTFOLIO-5B7CFF?style=for-the-badge&labelColor=0A1020)](https://gowtham232004.github.io/Gowtham232004/)
[![GitHub](https://img.shields.io/badge/GITHUB-Gowtham232004-5B7CFF?style=for-the-badge&labelColor=0A1020&logo=github&logoColor=white)](https://github.com/Gowtham232004)
[![SkillProof](https://img.shields.io/badge/FLAGSHIP-SkillProof-5B7CFF?style=for-the-badge&labelColor=0A1020)](https://github.com/Gowtham232004/Skill_Proof)
[![GitHub Auditor](https://img.shields.io/badge/PROJECT-GitHub_Auditor-5B7CFF?style=for-the-badge&labelColor=0A1020)](https://github.com/Gowtham232004/github-auditor)

<!--START_STATS-->
**6** original repositories · **11** languages · **1,279 KB** of code · refreshed `28 Dec 2026` (UTC)
<!--END_STATS-->

</div>

## 👨‍💻 About

B.Tech Computer Science student at **REVA University (2027)**, focused on **AI engineering and backend systems**. I build software that makes its engineering decisions inspectable: repository-grounded evaluation, API security, isolated execution, and evidence-backed analysis.

My main projects are **[SkillProof](https://github.com/Gowtham232004/Skill_Proof)** and **[GitHub Auditor](https://github.com/Gowtham232004/github-auditor)**. I enjoy working across Java/Spring Boot and Python/FastAPI, with TypeScript on the product side.

**Currently sharpening:** LLM applications, retrieval-augmented generation, system design, and cloud fundamentals.

---

## ⚡ Proof in 60 seconds

Each row is a claim and the exact place in the code where you can check it.

| I claim | Check it yourself |
|---|---|
| Untrusted code runs with **no network, a read-only filesystem, 1 CPU, a 128-process cap** | [`DockerExecutionService.java`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/service/DockerExecutionService.java#L165-L190) |
| Badges are **HMAC-SHA256** tokens over `userId : repo : score : timestamp`, so editing any field invalidates them | [`HmacUtil.java`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/util/HmacUtil.java#L14-L40) |
| Auth is **GitHub OAuth + JWT** with role enforcement | [`JwtAuthFilter.java`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/config/JwtAuthFilter.java) · [`SecurityConfig.java`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/config/SecurityConfig.java) |
| Candidate answers carry **integrity telemetry**: tab switches, paste count, answer timing, stored with the badge | [`SubmitAnswersRequest.java`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/dto/request/SubmitAnswersRequest.java) · [`Badge.java`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/model/Badge.java) |
| I **test** the trust logic: badges, verification, live sessions, confidence tiers, recruiter endpoints | [`src/test`](https://github.com/Gowtham232004/Skill_Proof/tree/main/backend-core/src/test/java/com/skillproof/backend_core) (8 test classes) |
| I found hard-coded secrets in my own config on day 3 and removed them | [commit `8be4efa`](https://github.com/Gowtham232004/Skill_Proof/commit/8be4efa) |
| A second system detects **7 kinds of suspicious commit patterns** | [`git_analyzer.py`](https://github.com/Gowtham232004/github-auditor/blob/main/git_analyzer.py#L195-L277) |
| Public endpoints are **rate limited per IP** | [`rate_limiter.py`](https://github.com/Gowtham232004/github-auditor/blob/main/rate_limiter.py) |

---

## 🗄️ Case files

Each case lists the problem, what I built, my role and an honest status.

### 🛡️ Case 001 · SkillProof `WORKING` `FLAGSHIP`

<div align="center">
  <img src=".github/skillproof.svg" alt="Terminal session for SkillProof" width="100%" />
</div>

> **Resumes are claims. SkillProof makes them evidence.**

| | |
|---|---|
| **Problem** | Resumes and portfolios are easy to inflate, and once AI evaluates answers, generic AI-written answers can look convincing. In my first version they scored too high. |
| **What it does** | GitHub OAuth → repo ingestion → questions grounded in *your* code → AI evaluation with a rubric and guardrails → confidence tier → signed badge. Recruiters get a dashboard with evidence, decisions (`VERIFIED`, `NEEDS_LIVE_INTERVIEW`, `REJECT`), candidate compare, live validation sessions and Jitsi video rooms. Coding challenges run against hidden tests in a Docker sandbox. |
| **Size** | About 13,000 lines of Java across 101 files, 2,000 lines of Python, 9,000 lines of TypeScript, 43 REST endpoints (by mapping annotation count), 92 commits |
| **My role** | Team of 3. I wrote the large majority of `backend-core`, `backend-ai` and the frontend (`git shortlog` shows it). Teammates handled documentation, weekly reports and parts of the frontend. |
| **Stack** | Java 21 · Spring Boot 3 · FastAPI (Python 3.11) · Groq Llama 3.1 · Next.js 14 · TypeScript · MySQL 8 · Docker |
| **Timeline** | 19 Mar 2026 → 25 Apr 2026 |
| **Status** | Runs locally across three services. No public deployment linked, no CI yet. See [what's next](#-whats-next). |

```mermaid
flowchart LR
    A[Candidate] -->|GitHub OAuth| B[Next.js 14]
    B -->|JWT| C[Spring Boot 3<br/>auth, orchestration, RBAC]
    C -->|repo-aware questions,<br/>evaluation| D[FastAPI AI service<br/>Groq Llama 3.1]
    C -->|hidden tests| E[Docker sandbox<br/>no network, read-only]
    C --> F[(MySQL 8)]
    C -->|HMAC-SHA256| G[Signed badge<br/>public badge page]
    H[Recruiter] -->|dashboard, live sessions| C
```

**The real badge token logic**, straight from [`HmacUtil.java`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/util/HmacUtil.java):

```java
// Token = HMAC-SHA256(secret, userId + repoName + score + timestamp)
// Any tampering with badge data invalidates this token.
String data = userId + ":" + repoName + ":" + score + ":" + timestamp;
return "sp_" + hmacSha256(data);
```

**Attack → defense map**

| Attack | Defense | Where |
|---|---|---|
| Generic AI-written answers | Questions generated from the candidate's own repo, mixed code-grounded and conceptual, weighted scoring, rubric guardrails | `backend-ai`, `VerificationService` |
| Pasting or outsourcing answers | Integrity telemetry (tab switches, paste count, answer timing) sent with every submission and stored on the badge for recruiter review | `SubmitAnswersRequest`, `Badge` |
| Hostile or cheating code | Hidden tests in a container with `--network none --read-only --pids-limit 128` and a memory cap | `DockerExecutionService` |
| Forged or edited badge | HMAC-SHA256 signed token verified server-side | `HmacUtil`, `BadgeService` |

[![Repo](https://img.shields.io/badge/Source-Skill__Proof-19d3c5?style=for-the-badge&labelColor=0b1a24&logo=github&logoColor=white)](https://github.com/Gowtham232004/Skill_Proof)

> 🧨 **Think you can get a generic answer past it?** Open an issue on [Skill_Proof](https://github.com/Gowtham232004/Skill_Proof/issues).

---

### 🔎 Case 002 · GitHub Auditor `WORKING`

<div align="center">
  <img src=".github/auditor.svg" alt="Terminal session for GitHub Auditor" width="100%" />
</div>

| | |
|---|---|
| **Problem** | A GitHub profile can look impressive without the work behind it. Commit history shows patterns that a green contribution graph hides. |
| **What it does** | Clones a user's repositories, analyses commit behaviour and scores authenticity from 0 to 100. Seven red-flag detectors: `bulk_upload`, `burst_activity`, `dominated_repo`, `generic_messages`, `low_activity`, `no_collaboration`, `suspicious_timing`. AI-written insights with a rule-based fallback if the AI call fails. Emailed reports. |
| **Backend** | FastAPI · about 2,800 lines of Python · 14 distinct API routes · SQLite history · per-IP rate limiting · health monitor · structured logging · Docker |
| **Frontend** | [`github-auditor-frontend`](https://github.com/Gowtham232004/github-auditor-frontend): Next.js 16 · React 19 · Tailwind 4 · Recharts · Framer Motion. Pages: analyze, results, compare, history, shareable badge. |
| **My role** | Built both repos (21 of 23 backend commits and 17 of 17 frontend commits are mine). |
| **Real-world lesson** | SMTP email wasn't compatible with my host (Render). Over one day of commits I moved from Gmail SMTP to Resend, hit domain-verification errors, and ended on SendGrid. |
| **Status** | Working. Frontend [deployed on Vercel](https://github-auditor-frontend.vercel.app); backend ships with Docker and Railway configuration. |

[![Backend](https://img.shields.io/badge/Backend-github--auditor-19d3c5?style=for-the-badge&labelColor=0b1a24&logo=github&logoColor=white)](https://github.com/Gowtham232004/github-auditor) [![Frontend](https://img.shields.io/badge/Frontend-github--auditor--frontend-19d3c5?style=for-the-badge&labelColor=0b1a24&logo=github&logoColor=white)](https://github.com/Gowtham232004/github-auditor-frontend)

---

### 🧪 Case 003 · Smaller builds

<div align="center">
  <img src=".github/tracker.svg" alt="Terminal session for the Salesforce Internship Tracker" width="100%" />
</div>

<div align="center">
  <img src=".github/dish.svg" alt="Terminal session for the Dish Management System" width="100%" />
</div>

| Build | What's actually there | Status |
|---|---|---|
| [**Salesforce Internship Tracker**](https://github.com/Gowtham232004/Salesforce_Internship_Tracker) | Tracks companies, internship positions, applications and interview rounds. 4 custom objects, 3 Apex triggers, 5 Apex classes (including an offer-expiration batch job), 3 validation rules. | Built and documented |
| [**Dish Management System**](https://github.com/Gowtham232004/Dish_Management_System) | Starter layout: Spring Boot 3.2 backend with Security, JPA and JWT dependencies, React 19 client, Express prototype. | Scaffold only. No business logic yet. |

---

### 📐 Case 004 · Designed, not built

<div align="center">
  <img src=".github/designed.svg" alt="Terminal session for the designed projects" width="100%" />
</div>

| Design | Idea | Status |
|---|---|---|
| **PipelineIQ** | Developer productivity intelligence for CI/CD: pipeline health score, failure pattern intelligence, commit risk scoring, repository fragility index, weekly AI digest. | Fully documented, not implemented |
| **RentSahay** | AI analysis of rental agreements against state-specific Indian rent law, using RAG with ChromaDB and Google Gemini. | Documented, not implemented |

---

## 🧭 Build log

Dates come from first commits in git history.

```mermaid
timeline
    title What I shipped, in order
    2025-10 : GitHub Auditor backend : Authenticity score from commit patterns
    2025-11 : Auditor dashboard : Compare, history, badges, email reports
    2026-03 : SkillProof : Repo-grounded assessment, sandbox, signed badges
    2026-06 : Salesforce Internship Tracker : Dish Management starter
```

Both flagship projects ask the same question from two angles: **does this developer's profile match what they can actually do?** The Auditor reads the history. SkillProof tests the understanding.

---

## 🧰 Stack with receipts

| Technology | Where I used it | Proof |
|---|---|---|
| Java 21 · Spring Boot 3 | SkillProof core service: auth, orchestration, recruiter APIs, challenge execution | [`backend-core`](https://github.com/Gowtham232004/Skill_Proof/tree/main/backend-core) |
| Spring Security · JWT | Role-based access in SkillProof, JWT dependencies in the Dish starter | [`config/`](https://github.com/Gowtham232004/Skill_Proof/tree/main/backend-core/src/main/java/com/skillproof/backend_core/config) |
| Python · FastAPI | SkillProof AI service, GitHub Auditor API | [`backend-ai`](https://github.com/Gowtham232004/Skill_Proof/tree/main/backend-ai) · [`main.py`](https://github.com/Gowtham232004/github-auditor/blob/main/main.py) |
| Next.js · TypeScript · React | SkillProof UI (Next 14), Auditor dashboard (Next 16, React 19) | [`frontend`](https://github.com/Gowtham232004/Skill_Proof/tree/main/frontend) · [`src/app`](https://github.com/Gowtham232004/github-auditor-frontend/tree/main/src/app) |
| MySQL 8 | SkillProof persistence | [`setup-db.sql`](https://github.com/Gowtham232004/Skill_Proof/blob/main/setup-db.sql) |
| SQLite | Auditor analysis history | [`database.py`](https://github.com/Gowtham232004/github-auditor/blob/main/database.py) |
| Docker | SkillProof code sandbox, Auditor container config | [`DockerExecutionService`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/service/DockerExecutionService.java) · [`Dockerfile`](https://github.com/Gowtham232004/github-auditor/blob/main/Dockerfile) |
| Groq (Llama 3.1) | SkillProof question generation and evaluation | [`backend-ai/app/main.py`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-ai/app/main.py) |
| OpenAI API | Auditor AI insights, with a rule-based fallback | [`ai_insights.py`](https://github.com/Gowtham232004/github-auditor/blob/main/ai_insights.py) |
| Recharts · Framer Motion · Tailwind 4 | Auditor dashboard charts, animation, styling | [`package.json`](https://github.com/Gowtham232004/github-auditor-frontend/blob/main/package.json) |
| Salesforce Apex | Triggers, handlers and a batch job in the Internship Tracker | [repo](https://github.com/Gowtham232004/Salesforce_Internship_Tracker) |

---

## 📡 Live from my GitHub

Everything in this section is regenerated by a GitHub Action every 6 hours. Forks, duplicates and other people's projects are excluded.

### 🗂️ Every repo I built

<!--START_PROJECTS-->
| Project | What it is | Stack | Last push |
|---|---|---|---|
| [**github-auditor**](https://github.com/Gowtham232004/github-auditor) | FastAPI service that scores how authentic a GitHub profile looks from its commit history, with 7 red-flag detectors and AI insights. | Python | `2026-12-27` |
| [**github-auditor-frontend**](https://github.com/Gowtham232004/github-auditor-frontend) | Next.js 16 dashboard for GitHub Auditor: results, profile compare, history and shareable badge pages. | TypeScript | `2026-12-27` |
| [**aegis-demo-target**](https://github.com/Gowtham232004/aegis-demo-target) | Python project, last updated 2026-12-26. | Python | `2026-12-26` |
| [**Dish_Management_System**](https://github.com/Gowtham232004/Dish_Management_System) | Starter layout for a dish and menu platform: Spring Boot 3.2 backend (Security, JPA, JWT dependencies) and a React 19 client. Business logic not built yet. | HTML | `2026-10-23` |
| [**Salesforce_Internship_Tracker**](https://github.com/Gowtham232004/Salesforce_Internship_Tracker) | Salesforce internship tracker: 4 custom objects, 3 Apex triggers, 5 Apex classes and 3 validation rules. | Apex | `2026-06-06` |
| [**Skill_Proof**](https://github.com/Gowtham232004/Skill_Proof) | Developer credibility platform: repo-grounded assessment, Docker-sandboxed challenges, HMAC-signed badges. Team of 3. | Java | `2026-06-06` |
<!--END_PROJECTS-->

### 🧬 Code DNA

<!--START_DNA-->
```text
TypeScript   █████████░░░░░░░░░░░ 44.5%
Java         ████████░░░░░░░░░░░░ 39.7%
Python       ██░░░░░░░░░░░░░░░░░░ 12.4%
Apex         ░░░░░░░░░░░░░░░░░░░░  2.1%
PowerShell   ░░░░░░░░░░░░░░░░░░░░  0.4%
Shell        ░░░░░░░░░░░░░░░░░░░░  0.3%
```
<!--END_DNA-->

### 🧾 My latest commits

<!--START_COMMITS-->
| Date | Repo | Commit | What changed |
|---|---|---|---|
| `2026-12-27` | github-auditor | [`58f881f`](https://github.com/Gowtham232004/github-auditor/commit/58f881f178416234cf1ea60f6ca942add5a16695) | fix: point API metadata to the actual repository |
| `2026-12-27` | github-auditor-frontend | [`1075daf`](https://github.com/Gowtham232004/github-auditor-frontend/commit/1075daf397b9a211765f674219a5d2367b89e443) | fix: replace placeholder repository link and unsupported product claims |
| `2026-12-27` | github-auditor-frontend | [`50e32cb`](https://github.com/Gowtham232004/github-auditor-frontend/commit/50e32cbbbb30bce1b0549f005f61d5635377d565) | docs: clarify dashboard architecture, setup and interpretation |
| `2026-12-27` | github-auditor | [`bcb142d`](https://github.com/Gowtham232004/github-auditor/commit/bcb142d190ba3d36b2a5d135f83431ad3b4f8459) | docs: rewrite GitHub Auditor README with verified architecture and setup |
| `2026-12-24` | aegis-demo-target | [`14de6bb`](https://github.com/Gowtham232004/aegis-demo-target/commit/14de6bb10dc7d66657cc8f8e5ba0db4414490553) | Aegis fix: The CI failure is caused by a misspelled package name in requ |
| `2026-12-11` | aegis-demo-target | [`d3ed4c9`](https://github.com/Gowtham232004/aegis-demo-target/commit/d3ed4c90da22148fa1357b2cafcfa460ff455fe4) | Add newline at end of README.md |
<!--END_COMMITS-->

---

## 🔭 What's next

I'd rather list my gaps than have you find them.

| Gap | Why it matters | Status |
|---|---|---|
| CI for SkillProof | No automated build or test run on push yet | Next |
| Containerise all three SkillProof services | `docker-compose.yml` runs MySQL only today | Next |
| Tests for the Docker execution service | The 8 test classes cover badges, verification, live sessions, tiers and recruiter endpoints, not the sandbox runner | Next |
| Deploy SkillProof | It runs locally only | Planned |
| Build out the Dish Management domain layer | Currently a scaffold | Planned |

---

## 🏆 Milestones

| | |
|---|---|
| 🏁 **Hackathons** | RNSIT Grand Hackathon: built a developer-focused security and tooling project in a 24-hour team challenge. REVA 24-hour AutoML Hackathon: built an automated machine-learning pipeline prototype. |
| 🌍 **Open source** | Selected as a GSSoC 2026 contributor |
| 🦈 **GitHub** | Pull Shark achievement, awarded by GitHub for merged pull requests |
| 🎓 **Academics** | B.Tech Computer Science, REVA University (2023-2027), CGPA 8.42 / 10 |
| 🎯 **Looking for** | AI engineering and backend development internships and entry-level roles |

---

## 🤝 Let's talk

If you read one thing, read [`DockerExecutionService.java`](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/service/DockerExecutionService.java#L165-L190) and implementation right here. Let's see what you've built.

<div align="center">

[![GitHub](https://img.shields.io/badge/GitHub-Gowtham232004-181717?style=for-the-badge&logo=github)](https://github.com/Gowtham232004)
[![Issues](https://img.shields.io/badge/Break_SkillProof-open_an_issue-19d3c5?style=for-the-badge&labelColor=0b1a24&logo=github)](https://github.com/Gowtham232004/Skill_Proof/issues)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-gowthamm--s-19d3c5?style=for-the-badge&labelColor=0b1a24&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/gowtham-m-s-82b758294/)
[![Email](https://img.shields.io/badge/Email-gowthamms034@gmail.com-19d3c5?style=for-the-badge&labelColor=0b1a24&logo=gmail&logoColor=white)](mailto:gowthamms034@gmail.com)

</div>
