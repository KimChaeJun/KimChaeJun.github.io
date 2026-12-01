import { featuredProjects } from "../shared/presentation";
import {
  ProjectLinks,
  ResumeFacts,
  SkillsEvidence,
  ProblemSolving,
} from "./components/RecruiterSections";
import { ProjectIntro, ProjectShowcase } from "./components/ProjectShowcase";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { fallbackContent } from "./data/fallback";
import { technologyStack, type TechnologyGroup } from "./data/engineering";
import { TechnologyBadge } from "./components/TechnologyBadge";
import {
  AIWorkbench,
  AICollaborationDetail,
  AICollaborationSummary,
} from "./components/AICollaboration";
import { getRoleTags } from "./data/roleTags";
import { type TimelineProject } from "./data/timelineProjects";
import {
  getPortfolioContent,
  subscribePortfolio,
  getSnapshotTime,
} from "./lib/sanity";
import { EditorBridge, Editable, Copy } from "./components/Editable";
import type { PortfolioContent, Profile } from "./types/content";

type IconName =
  | "arrow"
  | "external"
  | "github"
  | "code"
  | "layers"
  | "check"
  | "back"
  | "mail"
  | "terminal"
  | "search"
  | "file"
  | "branch"
  | "download"
  | "close"
  | "menu"
  | "database"
  | "cloud"
  | "spark"
  | "shield"
  | "compass"
  | "copy";
function Icon({
  name,
  className = "",
}: {
  name: IconName;
  className?: string;
}) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    external: (
      <>
        <path d="M14 3h7v7m0-7L10 14" />
        <path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5" />
      </>
    ),
    github: (
      <path
        d="M9 19c-4 1-4-2-6-2m12 5v-4a3.5 3.5 0 0 0-1-2.7c3.3-.4 6.8-1.6 6.8-7.3A5.7 5.7 0 0 0 19.3 4 5.3 5.3 0 0 0 19.2.1S18 0 15 1.6a14 14 0 0 0-6 0C6 0 4.8.1 4.8.1A5.3 5.3 0 0 0 4.7 4 5.7 5.7 0 0 0 3.2 8c0 5.7 3.5 6.9 6.8 7.3A3.5 3.5 0 0 0 9 18v4"
        transform="translate(0 1) scale(1 .9)"
      />
    ),
    code: <path d="m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16" />,
    layers: (
      <path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    back: <path d="M20 12H4m7-7-7 7 7 7" />,
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    terminal: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="m7 9 3 3-3 3m6 0h4" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 12h8m-8 4h6" />
      </>
    ),
    branch: (
      <>
        <circle cx="6" cy="5" r="2" />
        <circle cx="6" cy="19" r="2" />
        <circle cx="18" cy="6" r="2" />
        <path d="M6 7v10m0-4c9 0 12-1 12-5" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    database: (
      <>
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" />
      </>
    ),
    cloud: (
      <>
        <path d="M6 18a5 5 0 1 1 .6-10A7 7 0 0 1 20 11a3.5 3.5 0 0 1-1 7M12 12v10m-4-6 4-4 4 4" />
      </>
    ),
    spark: (
      <path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z" />
    ),
    shield: (
      <>
        <path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Z" />
        <path d="m8 11 3 3 5-5" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m16 8-2 6-6 2 2-6Z" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M16 8V3H3v13h5" />
      </>
    ),
  };
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

const navigation = [
  { title: "Home", href: "#/", icon: "compass" },
  { title: "Projects", href: "#/projects", icon: "layers" },
  { title: "Engineering Notes", href: "#/timeline", icon: "branch" },
  { title: "Resume", href: "#/about", icon: "file" },
  { title: "Contact", href: "#/contact", icon: "mail" },
] as const;

function useRoute() {
  const [hash, setHash] = useState(() => window.location.hash.slice(1) || "/");
  useEffect(() => {
    const update = () => setHash(window.location.hash.slice(1) || "/");
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const aliases: Record<string, string> = {
    work: "/projects",
    "featured-projects": "/",
    about: "/about",
    stack: "/about",
    contact: "/contact",
  };
  const route = aliases[hash] || hash;
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = ["stack", "featured-projects"].includes(hash)
        ? document.getElementById(hash)
        : null;
      if (target)
        target.scrollIntoView({ block: "start", behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  return route;
}

function Badge({
  children,
  mint = false,
}: {
  children: ReactNode;
  mint?: boolean;
}) {
  return (
    <span className={`badge${mint ? " badge-mint" : ""}`}>
      <i />
      {children}
    </span>
  );
}

function Roles({ role, tags }: { role: string; tags?: string[] }) {
  return (
    <div className="role-tags">
      {getRoleTags(role, tags).map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </div>
  );
}

function Header({
  profile,
  route,
  onCommand,
}: {
  profile: Profile;
  route: string;
  onCommand: () => void;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  const active = (href: string) =>
    href === "#/" ? route === "/" : route.startsWith(href.slice(1));
  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          className="wordmark"
          href="#/"
          aria-label={`${profile.name} 포트폴리오 홈`}
        >
          <span className="logo-icon">
            <Icon name="terminal" />
          </span>
          <span>
            KimChaeJun<span className="brand-prompt">:~$</span>
            <small>fullstack.portfolio</small>
          </span>
        </a>
        <span className="header-build">
          <i />
          GITHUB PAGES
          <br />& PROJECT NOTES
        </span>
        <nav
          className={`navigation${open ? " is-open" : ""}`}
          aria-label="주요 메뉴"
        >
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active(item.href) ? "page" : undefined}
            >
              {item.title}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="command-trigger"
            onClick={onCommand}
            aria-label="빠른 메뉴 열기"
          >
            <Icon name="search" />
            <span>Command menu</span>
            <kbd>⌘ K</kbd>
          </button>
          <a
            className="icon-button header-github"
            href={profile.github || "https://github.com/KimChaeJun"}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub 프로필 새 창에서 열기"
          >
            <Icon name="github" />
          </a>
          <button
            className="icon-button mobile-toggle"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}

function CommandMenu({
  projects,
  onClose,
}: {
  projects: TimelineProject[];
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    element?.showModal();
    return () => {
      element?.close();
      previous?.focus();
    };
  }, []);
  const entries = [
    ...navigation,
    ...projects.map((p) => ({
      title: `${p.title} · ${p.subtitle}`,
      href: `#/projects/${p.slug}`,
      icon: "code" as const,
    })),
  ];
  const filtered = entries.filter((e) =>
    e.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <dialog
      className="command-dialog"
      ref={dialog}
      aria-labelledby="command-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="command-heading">
        <Icon name="search" />
        <h2 id="command-title">어디로 이동할까요?</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="빠른 메뉴 닫기"
        >
          <Icon name="close" />
        </button>
      </div>
      <input
        autoFocus
        placeholder="페이지 또는 프로젝트 검색…"
        aria-label="페이지 또는 프로젝트 검색"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && filtered[0]) {
            window.location.hash = filtered[0].href;
            onClose();
          }
        }}
      />
      <div className="command-results">
        {filtered.map((entry) => (
          <a href={entry.href} onClick={onClose} key={entry.href}>
            <Icon name={entry.icon} />
            <span>{entry.title}</span>
            <Icon name="arrow" />
          </a>
        ))}
        {!filtered.length && (
          <p className="empty-state">
            일치하는 결과가 없습니다. 다른 이름으로 검색해 주세요.
          </p>
        )}
      </div>
      <div className="command-hint">
        <kbd>Enter</kbd> 첫 결과로 이동{" "}
        <span>
          <kbd>Esc</kbd> 닫기
        </span>
      </div>
    </dialog>
  );
}

function Terminal({ route }: { route: string }) {
  const [command, setCommand] = useState("");
  const [message, setMessage] = useState(
    "help · projects · about · stack · timeline · contact",
  );
  const current = route === "/" ? "overview" : route.split("/")[1];
  return (
    <div className="terminal-window">
      <div className="window-bar">
        <div className="window-caption">
          <span className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <Icon name="terminal" />
          <span>bash · portfolio: ~/{current}</span>
        </div>
        <span className="terminal-status">
          <span className="status-dot" />
          interactive navigation
        </span>
      </div>
      <form
        className="terminal-form"
        onSubmit={(event) => {
          event.preventDefault();
          const value = command
            .trim()
            .toLowerCase()
            .replace(/^\$\s*/, "");
          const routes: Record<string, string> = {
            projects: "#/projects",
            about: "#/about",
            stack: "#stack",
            timeline: "#/timeline",
            contact: "#/contact",
            home: "#/",
          };
          if (routes[value]) {
            window.location.hash = routes[value];
            setMessage(`→ ${value} 페이지로 이동했습니다.`);
            setCommand("");
          } else
            setMessage(
              value === "help" || !value
                ? "help · projects · about · stack · timeline · contact · home"
                : `알 수 없는 명령어입니다. help로 이동할 수 있는 페이지를 확인하세요.`,
            );
        }}
      >
        <label htmlFor="portfolio-command">
          chaejun<span>@dev</span>:~$
        </label>
        <input
          id="portfolio-command"
          autoComplete="off"
          spellCheck={false}
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="help — 탐색할 페이지를 입력하세요"
        />
        <button className="terminal-run" type="submit">
          Run <span aria-hidden="true">↵</span>
        </button>
      </form>
      <div className="terminal-output" aria-live="polite">
        <span className="terminal-output-label">NAVIGATE</span>
        {message}
      </div>
    </div>
  );
}

function SectionTitle({
  label,
  title,
  icon = "code",
  children,
}: {
  label: string;
  title: ReactNode;
  icon?: IconName;
  children?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">
          <Icon name={icon} />
          {label}
        </p>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Hero({
  profile,
  projects,
  about = false,
}: {
  profile: Profile;
  projects: TimelineProject[];
  about?: boolean;
}) {
  const main = projects.find((p) => p.slug === "sanjae-oneshot");
  const stats = [
    main?.award ? { value: "최우수상", label: main.award } : null,
    ...["UI LANGUAGES", "BACKEND TESTS"].map((label) => {
      const metric = main?.metrics.find((m) => m.label === label);
      return metric
        ? {
            value: metric.value + (label === "UI LANGUAGES" ? "개 언어" : "건"),
            label:
              label === "UI LANGUAGES"
                ? "사용자 UI 지원"
                : "백엔드 테스트 통과 기록",
          }
        : null;
    }),
  ].filter((x): x is { value: string; label: string } => x !== null);
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-content">
        <div className="hero-badges">
          {profile.availability && (
            <Badge mint>
              <Editable
                value={profile.availability}
                path={["profile", "availability"]}
              />
            </Badge>
          )}
          <span className="mono subtle">
            <Icon name="branch" />
            {about
              ? "about / resume"
              : "FULL STACK · AI INTEGRATION · CLOUD DEPLOYMENT"}
          </span>
        </div>
        <h1 id="hero-title">
          {about ? (
            <>
              <Copy name="aboutLead" />
              <br />
              <Copy name="aboutMiddle" />
              <br />
              <em>
                <Copy name="aboutAccent" />
              </em>
            </>
          ) : (
            <>
              <Copy name="heroLead" />
              <br />
              <Copy name="heroMiddle" />
              <br />
              <em>
                <Copy name="heroAccent" />
              </em>
            </>
          )}
        </h1>
        <p className="hero-core">
          React · TypeScript · Python · FastAPI · PostgreSQL · Docker · AWS
        </p>
        <p className="hero-description">
          <Editable value={profile.intro} path={["profile", "intro"]} />
        </p>
        <Roles role={profile.role} tags={profile.roleTags} />
        <div className="button-row">
          <a
            className="button primary"
            href={
              about
                ? profile.github || "https://github.com/KimChaeJun"
                : "#featured-projects"
            }
            target={about ? "_blank" : undefined}
            rel={about ? "noreferrer" : undefined}
          >
            <Icon name={about ? "github" : "layers"} />
            {about ? "GitHub 프로필" : "대표 프로젝트 보기"}
            <Icon name="arrow" />
          </a>
          {profile.resumeUrl && (
            <a className="button" href={profile.resumeUrl} download>
              <Icon name="download" />
              이력서 PDF
            </a>
          )}
          {!about && (
            <a
              className="button quiet"
              href={profile.github || "https://github.com/KimChaeJun"}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="github" />
              GitHub
            </a>
          )}
          <a className="button quiet" href="#/contact">
            <Icon name="mail" />
            Contact
          </a>
        </div>
      </div>
      <aside className="snapshot">
        <div className="snapshot-heading">
          <span>
            <Icon name="layers" />
            AT A GLANCE
          </span>
          <Badge mint>PROJECT RECORDS</Badge>
        </div>
        <div className="snapshot-grid">
          {stats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
        <div className="snapshot-bottom">
          <span>
            <i />
            Web · API · AI · Infra
          </span>
          <span>
            <Editable value={profile.location} path={["profile", "location"]} />
          </span>
        </div>
        <p>산재원샷 작업 기록 기준 · 테스트는 2026.08.09 기록</p>
      </aside>
    </section>
  );
}

const pillars: {
  icon: IconName;
  title: string;
  english: string;
  text: string;
  caption: string;
}[] = [
  {
    icon: "compass",
    title: "문제에서 출발",
    english: "Start with the problem",
    text: "산재 신청의 복잡한 절차부터 노래를 따라 부를 때의 불편함까지. 일상에서 발견한 문제를 구현 가능한 흐름으로 정리합니다.",
    caption: "문제 정의 → 사용자 흐름",
  },
  {
    icon: "spark",
    title: "경계를 잇는 구현",
    english: "Connect the whole product",
    text: "화면과 API, 데이터와 AI, 배포 환경을 연결합니다. 한 기능을 넘어 사용자가 경험하는 서비스 전체를 생각합니다.",
    caption: "Frontend → Backend → Infra",
  },
  {
    icon: "shield",
    title: "실패까지 설계",
    english: "Build for the unexpected",
    text: "외부 AI 호출 실패, 재접속, 늦게 도착한 응답처럼 정상 경로 밖의 상황에서도 사용자의 작업이 이어지도록 만듭니다.",
    caption: "복구 · 멱등 처리 · 상태 보존",
  },
  {
    icon: "check",
    title: "근거로 확인",
    english: "Verify, then improve",
    text: "기능 구현 후에는 테스트와 E2E로 흐름을 확인합니다. 개선 전후와 검증 근거를 남겨 다음 작업으로 이어갑니다.",
    caption: "구현 → 검증 → 개선 → 기록",
  },
];

function Pillars() {
  return (
    <section className="section">
      <SectionTitle
        label="CORE PILLARS & ATTRIBUTES"
        title="코드에 담는 생각과 일하는 방식"
        icon="compass"
      />
      <div className="pillar-grid">
        {pillars.map((pillar, i) => (
          <article
            className={`pillar-card${i === 1 ? " mint-card" : ""}`}
            key={pillar.title}
          >
            <div className="pillar-top">
              <span className="square-icon">
                <Icon name={pillar.icon} />
              </span>
              <span className="micro-label">
                0{i + 1} /{" "}
                {["DISCOVERY", "CONNECTION", "RESILIENCE", "CRAFT"][i]}
              </span>
            </div>
            <h3>
              <Copy name={"pillar" + i + "Title"} />
            </h3>
            <p className="pillar-english">
              <Copy name={"pillar" + i + "English"} />
            </p>
            <p>
              <Copy name={"pillar" + i + "Text"} />
            </p>
            <div className="pillar-caption">
              <Icon name="check" />
              <Copy name={"pillar" + i + "Caption"} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Stack({
  groups = technologyStack,
  compact = false,
}: {
  groups?: TechnologyGroup[];
  compact?: boolean;
}) {
  const shown = compact
    ? [
        groups[0],
        {
          category: "Backend & Data",
          description: "API, 데이터베이스와 인증을 연결해요",
          technologies: [...groups[1].technologies, ...groups[2].technologies],
        },
        groups[3],
        {
          category: "DevOps & Infra",
          description: "배포부터 운영·회귀 검증까지",
          technologies: [...groups[4].technologies, ...groups[5].technologies],
        },
      ]
    : groups;
  const icons: IconName[] = [
    "code",
    "database",
    "spark",
    "cloud",
    "layers",
    "terminal",
  ];
  return (
    <div className={`stack-grid${compact ? " stack-grid-four" : ""}`}>
      {shown.map((group, index) => (
        <article className="stack-card" key={group.category}>
          <div className="stack-heading">
            <h3>
              <Icon name={icons[index % icons.length]} />
              {group.category}
            </h3>
            <span>{group.technologies.length} STACKS</span>
          </div>
          <p>{group.description}</p>
          <ul
            className="technology-list"
            aria-label={group.category + " 기술 스택"}
          >
            {group.technologies.map((tech) => (
              <TechnologyBadge key={tech} name={tech} />
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

function Architecture({ project }: { project: TimelineProject }) {
  if (!project.pipeline.length) return null;
  if (!["sanjae-oneshot", "lyrikana"].includes(project.slug))
    return (
      <div className="architecture generic-architecture">
        <div className="architecture-heading">
          <span>
            <Icon name="branch" />
            Project flow
          </span>
          <span className="mono">구성 요약</span>
        </div>
        <ol>
          {project.pipeline.map((step, index) => (
            <li key={index}>
              <span className="micro-label">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <strong>
                  <Editable scope={project.slug} value={step.label} />
                </strong>
                <p>
                  <Editable scope={project.slug} value={step.description} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  const lyric = project.slug === "lyrikana";
  const nodes = lyric
    ? [
        [
          "Browser Extension",
          "TypeScript · Manifest V3",
          "곡 정보 / 재생 상태",
        ],
        [
          "Desktop Overlay",
          "Electron · Native Messaging",
          "가사 / 읽기 / 재생 제어",
        ],
        ["Lyrics API", "Python · FastAPI", "조회 · 캐시 · 분석 작업"],
        ["Reading & Audio", "SudachiPy · PyTorch", "읽기 변환 / 선택적 분석"],
        ["Local Storage", "SQLAlchemy · SQLite", "작품 / 녹음본 / 교정"],
      ]
    : [
        ["User Application", "React · TypeScript", "신청 위저드 / 8개 언어"],
        ["Admin Application", "Tauri · React", "권한 / 승인 / 활동 이력"],
        ["Application API", "Python · FastAPI", "신청 상태 · 처리 흐름"],
        ["AI & Documents", "OCR · OpenAI · ReportLab", "증빙 / 초안 / PDF"],
        ["Data & Storage", "PostgreSQL · Supabase", "신청 / 스냅샷 / 파일"],
      ];
  return (
    <div className="architecture">
      <div className="architecture-heading">
        <span>
          <Icon name="branch" />
          {lyric
            ? "Lyrics & playback architecture"
            : "Application & document architecture"}
        </span>
        <span className="mono">구성 요약</span>
      </div>
      <div className="architecture-canvas">
        <svg
          className="architecture-lines"
          viewBox="0 0 500 270"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M120 65V110H250V135M380 65V110H250M250 160v50H120v35M250 210h130v35" />
        </svg>
        {nodes.map(([title, tech, description], i) => (
          <div className={`architecture-node node-${i}`} key={title}>
            <strong>
              <i />
              {title}
            </strong>
            <span>{tech}</span>
            <small>{description}</small>
          </div>
        ))}
      </div>
      <div className="architecture-footer">
        <Icon name="cloud" />
        {lyric
          ? "Browser extension ↔ Local services ↔ Desktop"
          : "Docker · Nginx · GitHub Actions → AWS ECS"}
      </div>
    </div>
  );
}

function ProjectSummary({ project }: { project: TimelineProject }) {
  return (
    <article
      className={
        "summary-card " + (project.slug === "lyrikana" ? "mint-card" : "")
      }
    >
      <a
        className="summary-cover"
        href={"#/projects/" + project.slug}
        aria-label={project.title + " 상세 보기"}
      >
        {project.media?.[0] ? (
          project.media[0].kind === "image" ? (
            <img
              src={project.media[0].src}
              alt={project.media[0].alt}
              loading="lazy"
              decoding="async"
              width="960"
              height="540"
            />
          ) : (
            <video
              src={project.media[0].src}
              muted
              playsInline
              preload="metadata"
              aria-label={project.media[0].alt}
            />
          )
        ) : (
          <div className="summary-placeholder">
            <span>PROJECT ENGINEERING</span>
            <strong>{project.title}</strong>
            <small>작동 화면 준비 중 · 구현 기록 보기</small>
          </div>
        )}
      </a>
      <div className="summary-top">
        <span className="micro-label">
          <Editable scope={project.slug} value={project.category} />
        </span>
        {project.year && <span className="mono">{project.year}</span>}
      </div>
      <h3>
        <a href={"#/projects/" + project.slug}>
          <Editable scope={project.slug} value={project.title} />
          <Icon name="external" />
        </a>
      </h3>
      <p>
        <Editable scope={project.slug} value={project.subtitle} />
      </p>
      <p className="card-period">
        {project.period ||
          (project.timelineBasis === "code"
            ? "코드 변경 기록 기준 · 참여 기간 미확인"
            : "기간 미확인")}{" "}
        · {project.teamSize || "팀 구성 미확인"}
      </p>
      {project.award && <p className="award-label">{project.award}</p>}
      <div className="card-contribution">
        <span className="micro-label">
          {project.roles.length ? "MY CONTRIBUTIONS" : "CONTRIBUTION SCOPE"}
        </span>
        <p>
          <Editable
            scope={project.slug}
            value={
              project.contributionScope ||
              project.roles.map((r) => r.title).join(" · ") ||
              "개인 담당 범위 확인 중"
            }
          />
        </p>
      </div>
      {project.metrics.length > 0 && (
        <div className="summary-evidence">
          {project.metrics.slice(0, 3).map((metric) => (
            <div key={metric.label}>
              <span>
                <Editable scope={project.slug} value={metric.label} />
              </span>
              <strong>
                <Editable scope={project.slug} value={metric.value} />
              </strong>
            </div>
          ))}
        </div>
      )}
      <ul
        className="technology-list technology-list-compact"
        aria-label={project.title + " 기술 스택"}
      >
        {project.tags.slice(0, 6).map((tag) => (
          <TechnologyBadge key={tag} name={tag} />
        ))}
      </ul>
      <div className="summary-bottom">
        <span>{project.role}</span>
        <a className="text-link" href={"#/projects/" + project.slug}>
          상세 보기 <Icon name="arrow" />
        </a>
      </div>
      <ProjectLinks project={project} />
    </article>
  );
}
function ProjectCard({
  project,
  index,
}: {
  project: TimelineProject;
  index: number;
}) {
  return (
    <article
      className={
        "engineering-card" +
        (project.slug === "lyrikana" ? " engineering-card-mint" : "")
      }
    >
      <div className="engineering-card-bar">
        <div>
          <Badge mint={project.slug === "lyrikana"}>PROJECT WORKSPACE</Badge>
          <span className="mono">
            project / {String(index + 1).padStart(2, "0")}
          </span>
          {project.award && (
            <span className="award-label">
              <Editable scope={project.slug} value={project.award} />
            </span>
          )}
        </div>
        <span className="mono card-category">{project.category}</span>
      </div>
      <div className="engineering-card-grid">
        <div className="project-system">
          <div className="project-name">
            <h2>
              <a href={"#/projects/" + project.slug}>
                <Editable scope={project.slug} value={project.title} />
              </a>
            </h2>
          </div>
          <p className="project-subtitle">
            <Editable scope={project.slug} value={project.subtitle} />
          </p>
          <Architecture project={project} />
          <div className="project-facts">
            {project.role && (
              <div>
                <span>ROLE & CONTRIBUTION</span>
                <Roles role={project.role} tags={project.roleTags} />
              </div>
            )}
            <div>
              <span>
                {project.period ? "DEVELOPMENT WINDOW" : "PROJECT RECORDS"}
              </span>
              <strong>
                {project.period || project.timeline.length + " milestones"}
              </strong>
              {!project.period && <small>코드 변경 기록 기준</small>}
            </div>
          </div>
          <ul
            className="technology-list technology-list-compact"
            aria-label={project.title + " 기술 스택"}
          >
            {project.tags.map((tag) => (
              <TechnologyBadge key={tag} name={tag} />
            ))}
          </ul>
        </div>
        <div className="project-contributions">
          <h3>
            <Icon name="layers" />
            {project.roles.length
              ? "직접 구현하고 해결한 것"
              : "프로젝트에서 다루는 것"}
            <span>
              {project.roles.length ? "WHAT I DID" : "PROJECT OVERVIEW"}
            </span>
          </h3>
          <div className="contribution-list">
            {project.roles.length
              ? project.roles.slice(0, 3).map((role, i) => (
                  <div className="contribution" key={i}>
                    <span className="contribution-icon">
                      <Icon name="code" />
                    </span>
                    <div>
                      <h4>
                        <Editable scope={project.slug} value={role.title} />
                      </h4>
                      <p>
                        <Editable
                          scope={project.slug}
                          value={role.description}
                        />
                      </p>
                    </div>
                  </div>
                ))
              : project.overviewLines.slice(0, 4).map((line, i) => (
                  <div className="contribution" key={i}>
                    <span className="contribution-icon">
                      <Icon name="file" />
                    </span>
                    <p>
                      <Editable scope={project.slug} value={line} />
                    </p>
                  </div>
                ))}
          </div>
          {project.improvements[0] && (
            <div className="project-callout">
              <Icon name="check" />
              <div>
                <strong>개선 기록</strong>
                <p>
                  <Editable
                    scope={project.slug}
                    value={project.improvements[0].after}
                  />
                </p>
              </div>
            </div>
          )}
          <a
            className="button primary project-inspect"
            href={"#/projects/" + project.slug}
          >
            <Icon name="file" />
            기술 구성과 프로젝트 기록 살펴보기
            <Icon name="arrow" />
          </a>
        </div>
      </div>
    </article>
  );
}

type Milestone = TimelineProject["timeline"][number] & {
  project: TimelineProject;
  normalizedDate: string;
};
function getMilestones(projects: TimelineProject[]): Milestone[] {
  return projects
    .flatMap((project) =>
      project.timeline.map((item) => ({
        ...item,
        project,
        normalizedDate:
          item.date.length <= 5
            ? `${project.year}-${item.date.replace(".", "-")}`
            : item.date,
      })),
    )
    .sort((a, b) => b.normalizedDate.localeCompare(a.normalizedDate));
}

function notesMarkdown(project: TimelineProject) {
  const sections = [
    "# " + project.title + "\n\n" + project.subtitle,
    "## Overview\n" + project.overviewLines.map((x) => "- " + x).join("\n"),
    project.role || project.roleTags.length
      ? "## Role\n" + getRoleTags(project.role, project.roleTags).join(" · ")
      : "",
    project.roles.length
      ? "## Contributions\n" +
        project.roles
          .map((x) => "### " + x.title + "\n" + x.description)
          .join("\n\n")
      : "",
    "## Technology\n" +
      project.technologyStack
        .map((g) => "- " + g.category + ": " + g.technologies.join(", "))
        .join("\n"),
    project.aiCollaboration?.length
      ? "## AI collaboration\n" +
        project.aiCollaboration
          .map(
            (item) =>
              `### ${item.title}\n- 도구: ${item.tools}\n- 활용 단계: ${item.stage}\n- 문제 상황: ${item.problem}\n- AI와 진행한 작업: ${item.approach}\n- 나의 판단·검토: ${item.humanReview}\n- 결과와 한계: ${item.outcome}\n- 확인 근거: ${item.evidence}`,
          )
          .join("\n\n")
      : "",
    project.metrics.length
      ? "## Evidence\n" +
        project.metrics
          .map((x) => "- " + x.label + ": " + x.value + " — " + x.note)
          .join("\n")
      : "",
    project.improvements.length
      ? "## Improvements\n" +
        project.improvements
          .map(
            (x) =>
              "- Before: " +
              x.before +
              "\n- After: " +
              x.after +
              "\n- Evidence: " +
              x.evidence,
          )
          .join("\n\n")
      : "",
    "## Timeline\n" +
      project.timeline
        .map((x) => "- " + x.date + " · " + x.title + ": " + x.description)
        .join("\n"),
    project.timelineBasis === "code"
      ? "날짜는 코드 변경 기록일이며 참여 기간이나 실제 배포일을 뜻하지 않습니다."
      : "",
    "포트폴리오 공개용 프로젝트 기록입니다.",
  ];
  return sections.filter(Boolean).join("\n\n") + "\n";
}

function downloadNotes(project: TimelineProject) {
  const url = URL.createObjectURL(
    new Blob([notesMarkdown(project)], { type: "text/markdown;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `${project.slug}-notes.md`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function NotesPanel({ project }: { project: TimelineProject }) {
  const [copyStatus, setCopyStatus] = useState("");
  useEffect(() => setCopyStatus(""), [project.slug]);
  return (
    <article className="notes-panel">
      <div className="window-bar">
        <div className="window-caption">
          <span className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <Icon name="file" />
          <span>{project.slug}/project-notes.md</span>
        </div>
        <button
          className="icon-button"
          aria-label="프로젝트 기록 복사"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(notesMarkdown(project));
              setCopyStatus("복사했습니다.");
            } catch {
              setCopyStatus(
                "복사할 수 없습니다. 아래 다운로드 버튼을 이용해 주세요.",
              );
            }
          }}
        >
          <Icon name="copy" />
        </button>
      </div>
      <div className="notes-content">
        <span className="micro-label">PUBLIC PROJECT NOTES</span>
        <h3>
          # <Editable scope={project.slug} value={project.title} />
        </h3>
        <p>{project.summaryLines[0]}</p>
        <blockquote>{project.summaryLines[1]}</blockquote>
        <div className="code-note">
          <div>
            project.config <span>READ ONLY</span>
          </div>
          <pre>
            <code>
              {JSON.stringify(
                {
                  name: project.title,
                  ...(project.role ? { role: project.role } : {}),
                  technologies: project.tags,
                },
                null,
                2,
              )}
            </code>
          </pre>
        </div>
        {project.improvements.length > 0 && (
          <>
            <h4>## 구현과 검증의 기록</h4>
            <ul className="check-list">
              {project.improvements.map((item, index) => (
                <li key={index}>
                  <Icon name="check" />
                  <span>
                    <Editable scope={project.slug} value={item.evidence} />
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="notes-actions">
          <button
            className="button small"
            onClick={() => downloadNotes(project)}
          >
            <Icon name="download" />
            공개 기록 .md
          </button>
          <a className="text-link" href={`#/projects/${project.slug}`}>
            전체 내용 <Icon name="arrow" />
          </a>
        </div>
        <p className="copy-status" role="status">
          {copyStatus}
        </p>
      </div>
    </article>
  );
}

function Timeline({
  projects,
  full = false,
}: {
  projects: TimelineProject[];
  full?: boolean;
}) {
  const [selected, setSelected] = useState("all");
  const [documentSlug, setDocumentSlug] = useState(projects[0]?.slug ?? "");
  const activeFilter = projects.some((p) => p.slug === selected)
    ? selected
    : "all";
  const filtered =
    activeFilter === "all"
      ? projects
      : projects.filter((p) => p.slug === activeFilter);
  const milestones = getMilestones(filtered);
  const visible = full ? milestones : milestones.slice(0, 4);
  const documentProject =
    projects.find((p) => p.slug === documentSlug) || projects[0];
  if (!projects.length)
    return (
      <section className="timeline-area">
        <div className="page-width">
          <p className="empty-state">아직 공개된 프로젝트가 없습니다.</p>
        </div>
      </section>
    );
  return (
    <section className={`timeline-area${full ? " timeline-full" : ""}`}>
      <div className="page-width">
        <SectionTitle
          label="CHRONOLOGICAL PROJECT RECORDS"
          title="Project Milestones & Engineering Notes"
          icon="branch"
        >
          <a className="button small" href={full ? "#/projects" : "#/timeline"}>
            <Icon name={full ? "layers" : "file"} />
            {full ? "프로젝트 목록" : "전체 기록 보기"}
            <Icon name="arrow" />
          </a>
        </SectionTitle>
        {full && (
          <div className="filter-row" aria-label="타임라인 프로젝트 필터">
            {[{ slug: "all", title: "All projects" }, ...projects].map((p) => (
              <button
                key={p.slug}
                aria-pressed={activeFilter === p.slug}
                onClick={() => {
                  setSelected(p.slug);
                  if (p.slug !== "all") setDocumentSlug(p.slug);
                }}
              >
                {p.title}
              </button>
            ))}
          </div>
        )}
        <div className="timeline-layout">
          <div>
            <ol className="milestone-list">
              {visible.map((item, index) => (
                <li key={item.project.slug + "-" + index}>
                  <div className="milestone-meta">
                    <time dateTime={item.normalizedDate}>
                      {item.normalizedDate.replaceAll("-", ".")}
                    </time>
                    {item.project.timelineBasis === "code" && (
                      <span className="micro-label">코드 변경</span>
                    )}
                    <button
                      className={`micro-label${documentSlug === item.project.slug ? " selected" : ""}`}
                      onClick={() => setDocumentSlug(item.project.slug)}
                      aria-label={`${item.project.title} 공개 기록 보기`}
                    >
                      {item.project.title}
                    </button>
                  </div>
                  <h3>
                    <a href={`#/projects/${item.project.slug}`}>{item.title}</a>
                  </h3>
                  <p>{item.description}</p>
                </li>
              ))}
            </ol>
            {!visible.length && (
              <p className="empty-state">등록된 연혁이 없습니다.</p>
            )}
            <p className="timeline-caption">
              코드 변경 기록으로 표시된 날짜는 참여 기간이나 실제 배포일을
              뜻하지 않습니다.
            </p>
          </div>
          <div>
            <div className="document-tabs" aria-label="프로젝트 공개 기록 선택">
              {projects.map((p) => (
                <button
                  key={p.slug}
                  aria-pressed={documentProject.slug === p.slug}
                  onClick={() => setDocumentSlug(p.slug)}
                >
                  {p.title}
                </button>
              ))}
            </div>
            <NotesPanel project={documentProject} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Home({
  profile,
  projects,
}: {
  profile: Profile;
  projects: TimelineProject[];
}) {
  const selected = featuredProjects(projects);
  const other = projects.filter(
    (p) => !selected.some((s) => s.slug === p.slug),
  );
  return (
    <div className="page-width">
      <Hero profile={profile} projects={projects} />
      <section className="section" id="featured-projects">
        <SectionTitle
          label="SELECTED PROJECTS"
          title={<Copy name="projectHeading" />}
          icon="layers"
        >
          <a className="text-link" href="#/projects">
            전체 프로젝트 보기
          </a>
        </SectionTitle>
        <div className="summary-grid">
          {selected.map((p) => (
            <ProjectSummary key={p.slug} project={p} />
          ))}
        </div>
        {!selected.length && (
          <a className="button" href="#/projects">
            프로젝트 살펴보기
          </a>
        )}
      </section>
      <SkillsEvidence projects={projects} />
      <ProblemSolving projects={projects} />
      <AIWorkbench projects={projects} />
      <ResumeFacts profile={profile} compact />
      {other.length > 0 && (
        <section className="section other-projects">
          <SectionTitle label="MORE PROJECTS" title="더 넓게 탐구한 경험">
            <a className="text-link" href="#/projects">
              전체 목록과 필터
            </a>
          </SectionTitle>
          <div className="other-project-grid">
            {other.map((p) => (
              <a key={p.slug} href={"#/projects/" + p.slug}>
                <h3>{p.title}</h3>
                <p>{p.subtitle}</p>
              </a>
            ))}
          </div>
        </section>
      )}
      <ContactBanner profile={profile} />
    </div>
  );
}

function About({
  content,
  projects,
}: {
  content: PortfolioContent;
  projects: TimelineProject[];
}) {
  const experiences = content.experiences.filter(
    (e) => !fallbackContent.experiences.some((sample) => sample._id === e._id),
  );
  return (
    <div className="page-width about-page">
      <Hero profile={content.profile} projects={projects} about />
      <Pillars />
      <ResumeFacts profile={content.profile} />
      <SkillsEvidence projects={projects} />
      <section className="section">
        <SectionTitle
          label="EXPERIENCE & PROJECT HISTORY"
          title="프로젝트로 쌓아온 경험"
          icon="branch"
        />
        <div className="experience-grid">
          {projects
            .filter((project) => project.roles.length > 0)
            .map((project) => (
              <article className="experience-card" key={project.slug}>
                <div className="experience-meta">
                  <span className="micro-label">
                    {project.period || `${project.year} · 코드 변경 기록 기준`}
                  </span>
                  {project.award && (
                    <span>
                      <Editable scope={project.slug} value={project.award} />
                    </span>
                  )}
                </div>
                <h3>
                  <Editable scope={project.slug} value={project.title} />{" "}
                  <span> / {project.role}</span>
                </h3>
                <p>{project.summaryLines[0]}</p>
                <div className="tag-list">
                  {project.tags.slice(0, 5).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <a className="text-link" href={`#/projects/${project.slug}`}>
                  기여와 검증 기록 <Icon name="arrow" />
                </a>
              </article>
            ))}
          {experiences.map((e) => (
            <article className="experience-card" key={e._id}>
              <span className="micro-label">
                {e.startDate} — {e.current ? "현재" : e.endDate}
              </span>
              <h3>
                {e.company} / {e.position}
              </h3>
              <p>{e.summary}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section">
        <SectionTitle
          label="PORTFOLIO SHOWCASE"
          title="대표 프로젝트 요약"
          icon="layers"
        >
          <a className="text-link" href="#/projects">
            전체 프로젝트 보기 <Icon name="arrow" />
          </a>
        </SectionTitle>
        <div className="summary-grid">
          {featuredProjects(projects).map((p) => (
            <ProjectSummary key={p.slug} project={p} />
          ))}
        </div>
      </section>
      <div className="record-banner">
        <span className="square-icon">
          <Icon name="file" />
        </span>
        <div>
          <strong>만들어온 과정과 확인한 근거를 함께 기록합니다.</strong>
          <p>Project notes · Contributions · Technology · Milestones</p>
        </div>
        <a className="button small" href="#/timeline">
          작업 기록 보기 <Icon name="arrow" />
        </a>
      </div>
    </div>
  );
}

function Projects({ projects }: { projects: TimelineProject[] }) {
  const [filter, setFilter] = useState("All Projects");
  const filters = [
    "All Projects",
    "Full Stack",
    "AI & Data",
    "Realtime",
    "Desktop & Audio",
  ];
  const matches = (p: TimelineProject, value: string) =>
    value === "All Projects" ||
    (value === "Full Stack" &&
      getRoleTags(p.role, p.roleTags).includes("Full Stack Developer")) ||
    (value === "AI & Data" &&
      p.technologyStack.some((g) =>
        g.technologies.some((t) =>
          [
            "OpenAI API",
            "PyTorch",
            "PaddleOCR",
            "scikit-learn",
            "Chart.js",
          ].includes(t),
        ),
      )) ||
    (value === "Realtime" &&
      p.technologyStack.some((g) =>
        g.technologies.some((t) =>
          ["WebSocket", "WebRTC", "Kafka"].includes(t),
        ),
      )) ||
    (value === "Desktop & Audio" &&
      p.technologyStack.some((g) => g.technologies.includes("Electron")));
  const shown = projects.filter((p) => matches(p, filter));
  return (
    <>
      <section className="projects-intro page-width">
        <div className="projects-heading">
          <div>
            <p className="eyebrow">
              <Icon name="layers" />
              PRODUCTION ARTIFACTS & PROJECT RECORDS
            </p>
            <h1>
              Projects &<br className="mobile-break" /> Engineering Logs
              <span className="blue-dot">.</span>
            </h1>
          </div>
          <div className="intro-note">
            <Icon name="file" />
            <p>
              문제를 어떻게 정의하고, 무엇을 구현하고, 어떻게 검증했는지.
              <br />
              <strong>코드 너머의 만드는 과정을 기록합니다.</strong>
            </p>
          </div>
        </div>
        <div className="projects-filter-line">
          <div className="filter-row" aria-label="프로젝트 필터">
            {filters.map((value) => (
              <button
                key={value}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {value}
                <span>{projects.filter((p) => matches(p, value)).length}</span>
              </button>
            ))}
          </div>
          <p className="mono" aria-live="polite">
            Showing {shown.length} projects / verified notes
          </p>
        </div>
      </section>
      <div className="project-list page-width">
        {shown.map((p) => (
          <ProjectCard key={p.slug} project={p} index={projects.indexOf(p)} />
        ))}
        {!shown.length && (
          <p className="empty-state">이 분류에 해당하는 프로젝트가 없습니다.</p>
        )}
      </div>
      <Timeline projects={projects} />
    </>
  );
}

function ProjectDetail({ project }: { project: TimelineProject }) {
  return (
    <div
      className={`page-width detail-page project-story${project.slug === "lyrikana" ? " detail-mint" : ""}`}
    >
      <a className="back-link" href="#/projects">
        <Icon name="back" />
        프로젝트 목록
      </a>

      <ProjectIntro
        project={project}
        architecture={<Architecture project={project} />}
        onDownload={() => downloadNotes(project)}
      />
      <ProjectShowcase project={project} />
      <section className="story-overview" id="project-problem">
        <div>
          <p className="eyebrow">PROBLEM & APPROACH</p>
          <h2>
            어떤 문제를
            <br />
            해결했나요?
          </h2>
        </div>
        <div className="story-overview-copy">
          {project.overviewLines.map((line) => (
            <p key={line}>
              <Editable scope={project.slug} value={line} />
            </p>
          ))}
        </div>
      </section>
      {!project.roles.length && (
        <section className="section" id="project-contributions">
          <SectionTitle label="MY CONTRIBUTIONS" title="개인 담당 범위" />
          <p className="section-description">
            {project.contributionScope ||
              "개인 담당 기능과 검증 결과를 확인 중입니다. 현재 소개는 저장소에서 확인한 프로젝트 구현 범위입니다."}
          </p>
        </section>
      )}
      {project.roles.length > 0 && (
        <section className="section" id="project-contributions">
          <SectionTitle
            label="MY CONTRIBUTIONS"
            title="직접 맡아 구현한 부분"
            icon="layers"
          />
          {project.contributionScope && (
            <p className="section-description">
              <Editable
                scope={project.slug}
                value={project.contributionScope}
              />
            </p>
          )}
          <div className="detail-role-grid">
            {project.roles.map((role, i) => (
              <article key={role.title}>
                <span className="micro-label">
                  CONTRIBUTION / {String(i + 1).padStart(2, "0")}
                </span>
                <h3>
                  <Editable scope={project.slug} value={role.title} />
                </h3>
                <p>
                  <Editable scope={project.slug} value={role.description} />
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
      {project.technologyStack.length > 0 && (
        <section className="section" id="project-architecture">
          <SectionTitle
            label="ARCHITECTURE & TECHNOLOGY CHOICES"
            title="구성의 연결과 기술 선택"
          />
          <div className="story-technical">
            <Architecture project={project} />
          </div>
          {!!project.architectureNotes?.length && (
            <div className="deep-dive-grid">
              {project.architectureNotes.map((item) => (
                <article key={item.title}>
                  <h3>
                    <Editable scope={project.slug} value={item.title} />
                  </h3>
                  <p>
                    <Editable scope={project.slug} value={item.description} />
                  </p>
                </article>
              ))}
            </div>
          )}
          <Stack groups={project.technologyStack} />
        </section>
      )}
      {!!project.technicalDetails?.length && (
        <section className="section" id="project-technology">
          <SectionTitle
            label="TECHNICAL DEEP DIVE"
            title="핵심 기능의 구현 구조"
          />
          <div className="deep-dive-grid">
            {project.technicalDetails.map((item) => (
              <article key={item.title}>
                <h3>
                  <Editable scope={project.slug} value={item.title} />
                </h3>
                <p>
                  <Editable scope={project.slug} value={item.description} />
                </p>
              </article>
            ))}
          </div>
          <ProjectLinks project={project} />
        </section>
      )}
      {project.improvements.length > 0 && (
        <section className="section">
          <SectionTitle
            label="TROUBLESHOOTING"
            title="문제에서 해결, 검증까지"
            icon="shield"
          />
          <div className="improvements">
            {project.improvements.map((item) => (
              <article key={item.after}>
                <div className="before">
                  <span className="micro-label">문제·원인</span>
                  <p>
                    <Editable scope={project.slug} value={item.before} />
                  </p>
                </div>
                <div className="improvement-arrow">
                  <Icon name="arrow" />
                </div>
                <div className="after">
                  <span className="micro-label">해결·검증</span>
                  <h3>
                    <Editable scope={project.slug} value={item.after} />
                  </h3>
                  <p>
                    <Icon name="check" />
                    <Editable scope={project.slug} value={item.evidence} />
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {project.metrics.length > 0 && (
        <section className="section">
          <SectionTitle
            label="EVIDENCE / IN NUMBERS"
            title="성과와 테스트 기록"
            icon="check"
          />
          <div className="metric-grid">
            {project.metrics.map((metric) => (
              <figure key={metric.label}>
                <figcaption>
                  <Editable scope={project.slug} value={metric.label} />
                </figcaption>
                <strong>
                  <Editable scope={project.slug} value={metric.value} />
                </strong>
                <p>
                  <Editable scope={project.slug} value={metric.note} />
                </p>
              </figure>
            ))}
          </div>
          <p className="section-description metric-note">
            프로젝트 당시의 작업·검증 기록입니다. 이번 사이트 수정에서 재측정한
            결과가 아니며, 서로 다른 테스트 집합의 수치는 합산하지 않았습니다.
          </p>
        </section>
      )}
      {project.pipeline.length > 0 && (
        <section className="section">
          <SectionTitle
            label="HOW IT WORKS"
            title="사용자 경험을 연결하는 처리 흐름"
            icon="branch"
          />
          <ol className="pipeline">
            {project.pipeline.map((step, i) => (
              <li key={step.label}>
                <span className="micro-label">
                  STEP {String(i + 1).padStart(2, "0")}
                </span>
                <h3>
                  <Editable scope={project.slug} value={step.label} />
                </h3>
                <p>
                  <Editable scope={project.slug} value={step.description} />
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
      <div id="project-ai">
        <AICollaborationDetail project={project} />
      </div>
      {project.timeline.length > 0 && (
        <section className="section detail-timeline" id="project-history">
          <SectionTitle
            label="PROJECT MILESTONES"
            title="만들고, 확인하고, 다시 다듬은 기록"
            icon="branch"
          />
          {project.timelineBasis === "code" && (
            <p className="section-description">
              날짜는 코드 변경 기록일이며, 참여 기간이나 실제 배포일을 뜻하지
              않습니다.
            </p>
          )}
          {project.timelineBasis && project.timelineBasis !== "code" && (
            <p className="section-description">
              <Editable scope={project.slug} value={project.timelineBasis} />
            </p>
          )}
          <ol className="milestone-list">
            {getMilestones([project])
              .reverse()
              .map((item, index) => (
                <li key={index}>
                  <div className="milestone-meta">
                    <time dateTime={item.normalizedDate}>
                      {item.normalizedDate.replaceAll("-", ".")}
                    </time>
                  </div>
                  <h3>
                    <Editable scope={project.slug} value={item.title} />
                  </h3>
                  <p>
                    <Editable scope={project.slug} value={item.description} />
                  </p>
                </li>
              ))}
          </ol>
        </section>
      )}
      <div className="record-banner">
        <Icon name="file" />
        <div>
          <strong>결과만큼, 만드는 과정도 중요하니까요.</strong>
          <p>포트폴리오 공개용 프로젝트 기록</p>
        </div>
        <a className="button primary" href="#/projects">
          다른 프로젝트 보기 <Icon name="arrow" />
        </a>
      </div>
    </div>
  );
}

function ContactBanner({ profile }: { profile: Profile }) {
  return (
    <section className="contact-banner">
      <div>
        <p className="eyebrow">
          <Icon name="mail" />
          LET'S BUILD SOMETHING
        </p>
        <h2>
          <Copy name="contactLead" />
          <br />
          <Copy name="contactAccent" />
        </h2>
        <p>
          <Copy name="contactDescription" />
        </p>
      </div>
      <a
        className="button primary"
        href={
          profile.email
            ? `mailto:${profile.email}`
            : profile.github || "https://github.com/KimChaeJun"
        }
        target={profile.email ? undefined : "_blank"}
        rel={profile.email ? undefined : "noreferrer"}
      >
        <Icon name={profile.email ? "mail" : "github"} />
        {profile.email ? "메일로 이야기 나누기" : "GitHub에서 만나요"}
        <Icon name="external" />
      </a>
    </section>
  );
}

function Contact({ profile }: { profile: Profile }) {
  return (
    <section className="page-width contact-page">
      <p className="eyebrow">
        <Icon name="mail" />
        CONTACT / NEW CONNECTIONS
      </p>
      <h1>
        <Copy name="contactPageLead" />
        <br />
        <em>
          <Copy name="contactPageAccent" />
        </em>
      </h1>
      <p className="hero-description">
        <Copy name="contactPageDescription" />
      </p>
      <div className="contact-links">
        <a
          href={profile.github || "https://github.com/KimChaeJun"}
          target="_blank"
          rel="noreferrer"
        >
          <span className="square-icon">
            <Icon name="github" />
          </span>
          <div>
            <span className="micro-label">GITHUB</span>
            <strong>KimChaeJun</strong>
            <p>프로젝트와 코드를 살펴보세요.</p>
          </div>
          <Icon name="external" />
        </a>
        {profile.email && (
          <a href={`mailto:${profile.email}`}>
            <span className="square-icon">
              <Icon name="mail" />
            </span>
            <div>
              <span className="micro-label">EMAIL</span>
              <strong>
                <Editable value={profile.email} path={["profile", "email"]} />
              </strong>
              <p>협업과 기회에 관한 이야기를 기다립니다.</p>
            </div>
            <Icon name="arrow" />
          </a>
        )}
        {profile.linkedin && (
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            <span className="square-icon">
              <Icon name="external" />
            </span>
            <div>
              <span className="micro-label">LINKEDIN</span>
              <strong>
                <Editable value={profile.name} path={["profile", "name"]} />
              </strong>
            </div>
            <Icon name="external" />
          </a>
        )}
      </div>
      <div className="contact-location">
        <Badge mint>{profile.availability || "LET’S CONNECT"}</Badge>
        <span className="mono">
          <Editable value={profile.location} path={["profile", "location"]} />
        </span>
      </div>
    </section>
  );
}

function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="site-footer">
      <div className="page-width footer-inner">
        <span>
          © {new Date().getFullYear()}{" "}
          <Editable value={profile.name} path={["profile", "name"]} />. Built
          with care.
        </span>
        <a
          href={profile.github || "https://github.com/KimChaeJun"}
          target="_blank"
          rel="noreferrer"
        >
          <Icon name="github" />
          github.com/KimChaeJun
        </a>
        <a href="/admin/" className="admin-link">
          관리자 모드
        </a>
        <span className="footer-note">
          <Icon name="branch" />
          <Copy name="footer" />
        </span>
      </div>
    </footer>
  );
}

function App() {
  const [content, setContent] = useState<PortfolioContent>({
    ...fallbackContent,
    projects: [],
  });
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [snapshotTime, setSnapshotTime] = useState<number | null>(null);
  const acceptContent = useCallback((next: PortfolioContent) => {
    setContent(next);
    setSnapshotTime(getSnapshotTime());
    setLoadState("ready");
  }, []);
  const [commandOpen, setCommandOpen] = useState(false);
  const route = useRoute();
  useEffect(() => {
    if (
      window.parent !== window &&
      new URLSearchParams(location.search).get("edit") === "1"
    )
      return;
    let active = true;
    let generation = 0;
    const refresh = () => {
      const request = ++generation;
      return getPortfolioContent()
        .then((next) => {
          if (active && request === generation) acceptContent(next);
        })
        .catch(() => {
          if (active && request === generation) setLoadState("error");
        });
    };
    void refresh();
    const unsubscribe = subscribePortfolio(refresh);
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [acceptContent]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const projects = content.projects;
  const slug = route.match(/^\/projects\/([^/]+)$/)?.[1];
  const project = projects.find((p) => p.slug === slug);
  const knownRoute =
    ["/", "/projects", "/about", "/timeline", "/contact"].includes(route) ||
    !!project;
  useEffect(() => {
    const description = project?.subtitle || content.profile.intro;
    for (const [kind, name, value] of [
      ["name", "description", description],
      [
        "property",
        "og:title",
        project?.title || "김채준 · Full Stack Developer",
      ],
      ["property", "og:description", description],
      ["property", "og:url", `https://kimchaejun.github.io/#${route}`],
      ["property", "og:type", "website"],
    ]) {
      let meta = document.head.querySelector<HTMLMetaElement>(
        `meta[${kind}="${name}"]`,
      );
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(kind, name);
        document.head.appendChild(meta);
      }
      meta.content = value;
    }
    const image =
      project?.media?.find((m) => m.kind === "image")?.src || "/og-image.png";
    let ogImage = document.head.querySelector<HTMLMetaElement>(
      'meta[property="og:image"]',
    );
    if (!ogImage) {
      ogImage = document.createElement("meta");
      ogImage.setAttribute("property", "og:image");
      document.head.appendChild(ogImage);
    }
    ogImage.content = new URL(image, "https://kimchaejun.github.io").href;
    document.title = `${project?.title || navigation.find((n) => n.href === `#${route}`)?.title || "Portfolio"} | ${content.profile.name}`;
  }, [route, project, content.profile.name, content.profile.intro]);
  return (
    <EditorBridge content={content} onPreview={acceptContent}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        본문으로 바로 가기
      </a>
      <Header
        profile={content.profile}
        route={route}
        onCommand={() => setCommandOpen(true)}
      />
      <main id="main-content" tabIndex={-1}>
        {snapshotTime && (
          <div role="status" className="cms-snapshot-notice">
            연결이 불안정해 이 탭에서 최근 확인한 발행본을 표시합니다. 확인
            시각: {new Date(snapshotTime).toLocaleTimeString("ko-KR")}
            <button onClick={() => location.reload()}>다시 연결</button>
          </div>
        )}

        {loadState !== "ready" ? (
          <section className="page-width not-found" role="status">
            <p>
              {loadState === "loading"
                ? "포트폴리오를 불러오는 중입니다."
                : "콘텐츠를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."}
            </p>
            {loadState === "error" && (
              <button className="button" onClick={() => location.reload()}>
                다시 불러오기
              </button>
            )}
          </section>
        ) : project ? (
          <ProjectDetail project={project} />
        ) : route === "/projects" ? (
          <Projects projects={projects} />
        ) : route === "/about" ? (
          <About content={content} projects={projects} />
        ) : route === "/timeline" ? (
          <>
            <div className="page-width standalone-heading">
              <p className="eyebrow">
                <Icon name="branch" />
                ENGINEERING NOTES
              </p>
              <h1>
                작업의 흐름을,
                <br />
                <em>기록으로 남깁니다.</em>
              </h1>
              <p>프로젝트별 구현 과정과 검증 근거를 한곳에서 살펴보세요.</p>
            </div>
            <Timeline projects={projects} full />
          </>
        ) : route === "/contact" ? (
          <Contact profile={content.profile} />
        ) : knownRoute ? (
          <Home profile={content.profile} projects={projects} />
        ) : (
          <section className="page-width not-found">
            <p className="eyebrow">404 / PAGE NOT FOUND</p>
            <h1>페이지를 찾을 수 없습니다.</h1>
            <a className="button primary" href="#/projects">
              프로젝트 목록으로 <Icon name="arrow" />
            </a>
          </section>
        )}
      </main>
      <details className="page-width terminal-secondary">
        <summary>개발자 도구 · 터미널</summary>
        <Terminal route={route} />
      </details>
      <Footer profile={content.profile} />
      {commandOpen && (
        <CommandMenu
          projects={projects}
          onClose={() => setCommandOpen(false)}
        />
      )}
    </EditorBridge>
  );
}

export default App;
