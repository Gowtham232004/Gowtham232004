<div align="center">
  <img src="banner.svg" alt="Gowtham M S — Engineering with evidence: AI systems, backend engineering and software craft." width="100%" />

  <a href="https://gowtham232004.github.io/Gowtham232004/"><img src="https://img.shields.io/badge/PORTFOLIO-OPEN_THE_CANVAS-203bd5?style=for-the-badge&labelColor=171b24" alt="Portfolio" /></a>
  <a href="https://www.linkedin.com/in/gowtham-m-s-82b758294/"><img src="https://img.shields.io/badge/LINKEDIN-CONNECT-176b51?style=for-the-badge&labelColor=171b24&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>
  <a href="mailto:gowthamms034@gmail.com"><img src="https://img.shields.io/badge/EMAIL-GET_IN_TOUCH-f47a38?style=for-the-badge&labelColor=171b24&logo=gmail&logoColor=white" alt="Email" /></a>
</div>

<p align="center"><em>Software is more convincing when its decisions can be inspected.</em></p>

## The engineer

I'm a final-year **B.Tech Computer Science student at REVA University (2027)**, building backend applications and AI-enabled engineering tools.

My work sits where **Java/Spring Boot**, **Python/FastAPI**, and **LLM-powered workflows** meet. I care about more than a successful demo: I want the system's boundaries, evidence, failure modes and trade-offs to be understandable.

**Current direction:** backend engineering · applied AI / agentic workflows · cloud fundamentals.

---

## Selected work

### 01 — SkillProof
<div align="center">
  <img src=".github/skillproof.svg" alt="SkillProof system study: repository-grounded assessment, Docker challenge execution and signed evidence." width="100%" />
</div>

**A developer-credibility platform that checks whether someone understands the code they present.**

- GitHub OAuth → repository ingestion → code-grounded questions → rubric-based AI evaluation → confidence tier → signed badge.
- Spring Boot core service, FastAPI AI service, Next.js client and MySQL persistence.
- Docker-based hidden-test execution with network disabled, read-only filesystem and process/resource limits.
- HMAC-SHA256 badge signing; JUnit/Mockito coverage for core verification and recruiter flows.

**My contribution:** team of 3; primary implementation across backend core, AI service and substantial frontend work.  
**Status:** runs locally across its services; no public deployment or automated CI currently linked.

[Open source](https://github.com/Gowtham232004/Skill_Proof) · [Testing guide](https://github.com/Gowtham232004/Skill_Proof/blob/main/TESTING_GUIDE.md)

### 02 — GitHub Auditor
<div align="center">
  <img src=".github/auditor.svg" alt="GitHub Auditor system study: commit-history analysis, explainable signals and AI-assisted findings." width="100%" />
</div>

**A repository-analysis tool that turns Git history patterns into reviewable signals.**

- FastAPI backend analyses repository history and identifies seven categories of unusual commit patterns.
- AI-assisted explanations include a rule-based fallback.
- Rate limiting, SQLite analysis history, health monitoring and structured logging.
- Companion Next.js dashboard supports analysis, comparison, history and shareable results.

**Status:** working project; the [dashboard is deployed](https://github-auditor-frontend.vercel.app/). Findings are heuristic signals, not proof of misconduct or developer ability.

[Backend](https://github.com/Gowtham232004/github-auditor) · [Frontend](https://github.com/Gowtham232004/github-auditor-frontend)

### 03 — Salesforce Internship Tracker
<div align="center">
  <img src=".github/tracker.svg" alt="Salesforce Internship Tracker system illustration." width="100%" />
</div>

A Salesforce application-tracking build covering companies, internship positions, applications, interview rounds and offer deadlines. The repository documents **four custom objects, Apex triggers, Apex classes, validation rules and batch processing**.

[Explore the repository](https://github.com/Gowtham232004/Salesforce_Internship_Tracker)

### 04 — Dish Management System
<div align="center">
  <img src=".github/dish.svg" alt="Dish Management System project illustration." width="100%" />
</div>

A **starter repository**, not a completed product: React client scaffold, Spring Boot security/JPA dependencies and an experimental Express prototype. The domain workflows still need implementation.

[Explore the repository](https://github.com/Gowtham232004/Dish_Management_System)

---

## Engineering receipts

A few implementation details you can inspect directly:

| Area | Evidence |
|---|---|
| Container execution boundaries | [DockerExecutionService.java](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/service/DockerExecutionService.java) |
| Signed badge integrity | [HmacUtil.java](https://github.com/Gowtham232004/Skill_Proof/blob/main/backend-core/src/main/java/com/skillproof/backend_core/util/HmacUtil.java) |
| Authentication and authorization | [SkillProof security config](https://github.com/Gowtham232004/Skill_Proof/tree/main/backend-core/src/main/java/com/skillproof/backend_core/config) |
| Commit-pattern analysis | [git_analyzer.py](https://github.com/Gowtham232004/github-auditor/blob/main/git_analyzer.py) |
| Request rate control | [rate_limiter.py](https://github.com/Gowtham232004/github-auditor/blob/main/rate_limiter.py) |

## Tools I use in real projects

**Languages**  
Java · Python · TypeScript · JavaScript · SQL

**Backend & application development**  
Spring Boot · Spring Security · Spring Data JPA · Hibernate · FastAPI · REST APIs · Next.js · React

**AI & retrieval**  
LLM integration · LangGraph · ChromaDB · BM25 · hybrid retrieval

**Cloud & delivery**  
AWS EC2 · Docker · Linux · Bash · GitHub Actions · CI/CD

**Data & security**  
MySQL · PostgreSQL · SQLite · Kafka · JWT · OAuth 2.0 · RBAC · HMAC-SHA256

**Testing & build**  
JUnit · Mockito · Maven

---

## Live repository notes

<!--START_STATS-->
**5** original repositories · **11** languages · **1,278 KB** of code · refreshed `31 Dec 2026` (UTC)
<!--END_STATS-->

### Public project index

<!--START_PROJECTS-->
| Project | What it is | Stack | Last push |
|---|---|---|---|
| [**Salesforce_Internship_Tracker**](https://github.com/Gowtham232004/Salesforce_Internship_Tracker) | Salesforce internship tracker: 4 custom objects, 3 Apex triggers, 5 Apex classes and 3 validation rules. | Apex | `2026-12-31` |
| [**Skill_Proof**](https://github.com/Gowtham232004/Skill_Proof) | Developer credibility platform: repo-grounded assessment, Docker-sandboxed challenges, HMAC-signed badges. Team of 3. | Java | `2026-12-31` |
| [**github-auditor**](https://github.com/Gowtham232004/github-auditor) | FastAPI service that scores how authentic a GitHub profile looks from its commit history, with 7 red-flag detectors and AI insights. | Python | `2026-12-27` |
| [**github-auditor-frontend**](https://github.com/Gowtham232004/github-auditor-frontend) | Next.js 16 dashboard for GitHub Auditor: results, profile compare, history and shareable badge pages. | TypeScript | `2026-12-27` |
| [**Dish_Management_System**](https://github.com/Gowtham232004/Dish_Management_System) | Starter layout for a dish and menu platform: Spring Boot 3.2 backend (Security, JPA, JWT dependencies) and a React 19 client. Business logic not built yet. | HTML | `2026-10-23` |
<!--END_PROJECTS-->

### Language distribution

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

### Recent commits

<!--START_COMMITS-->
| Date | Repo | Commit | What changed |
|---|---|---|---|
| `2026-12-31` | Salesforce_Internship_Tracker | [`724acff`](https://github.com/Gowtham232004/Salesforce_Internship_Tracker/commit/724acff6c9ba783dfd2efec75bb069f85d61dabb) | docs: use canonical repository clone URL |
| `2026-12-31` | Skill_Proof | [`03b8c2e`](https://github.com/Gowtham232004/Skill_Proof/commit/03b8c2ea8fdcd6b8d8dcb6b037b626c9ab6b05f5) | docs: replace weak sample database password |
| `2026-12-27` | github-auditor | [`58f881f`](https://github.com/Gowtham232004/github-auditor/commit/58f881f178416234cf1ea60f6ca942add5a16695) | fix: point API metadata to the actual repository |
| `2026-12-27` | github-auditor-frontend | [`1075daf`](https://github.com/Gowtham232004/github-auditor-frontend/commit/1075daf397b9a211765f674219a5d2367b89e443) | fix: replace placeholder repository link and unsupported product claims |
| `2026-12-27` | github-auditor-frontend | [`50e32cb`](https://github.com/Gowtham232004/github-auditor-frontend/commit/50e32cbbbb30bce1b0549f005f61d5635377d565) | docs: clarify dashboard architecture, setup and interpretation |
| `2026-12-27` | github-auditor | [`bcb142d`](https://github.com/Gowtham232004/github-auditor/commit/bcb142d190ba3d36b2a5d135f83431ad3b4f8459) | docs: rewrite GitHub Auditor README with verified architecture and setup |
<!--END_COMMITS-->

---

## Milestones

- **GirlScript Summer of Code 2026:** top 18% of 47,924 participants; merged a UI bug-fix pull request.
- **Hackathons:** RNSIT Grand Hackathon and REVA AutoML Hackathon (24-hour prototypes).
- **Education:** B.Tech Computer Science, REVA University · 2023–2027 · CGPA 8.42/10.

## Contact

If a project raises a technical question, open an issue in its repository. For opportunities and collaboration, reach me through [LinkedIn](https://www.linkedin.com/in/gowtham-m-s-82b758294/) or [email](mailto:gowthamms034@gmail.com).

<div align="center">
  <sub>Built with curiosity, reviewed with evidence. · Bengaluru, India</sub>
</div>
