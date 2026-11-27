import type { TimelineProject } from "../data/timelineProjects";
import type { Profile } from "../types/content";
import { TechnologyBadge } from "./TechnologyBadge";
import { Editable } from "./Editable";

export function ProjectLinks({ project }: { project: TimelineProject }) {
  return (
    <div className="project-links">
      {project.githubUrl && (
        <a href={project.githubUrl} target="_blank" rel="noreferrer">
          {project.slug === "sanjae-oneshot" ? "공개 데모 코드" : "GitHub"}
        </a>
      )}
      {project.demoUrl && (
        <a href={project.demoUrl} target="_blank" rel="noreferrer">
          Demo
        </a>
      )}
      {project.videoUrl && (
        <a href={project.videoUrl} target="_blank" rel="noreferrer">
          시연 영상
        </a>
      )}
    </div>
  );
}
export function ResumeFacts({
  profile,
  compact = false,
}: {
  profile: Profile;
  compact?: boolean;
}) {
  const facts = profile.biography ?? [];
  const shown = compact
    ? facts.filter((x) =>
        ["Education", "Work Experience", "Awards"].includes(x.category),
      )
    : facts;
  return (
    <section className="section resume-facts" id="resume">
      <div className="recruiter-heading">
        <div>
          <p className="eyebrow">{compact ? "BACKGROUND" : "ABOUT & RESUME"}</p>
          <h2>
            {compact ? "현장의 경험에서 서비스 개발로" : "교육·경력·수상·자격"}
          </h2>
        </div>
        <a
          className="button"
          href={profile.resumeUrl || "#/about"}
          download={!!profile.resumeUrl}
        >
          {profile.resumeUrl ? "이력서 PDF 다운로드" : "About & Resume"}
        </a>
      </div>
      {!compact && (
        <p className="section-description">
          전자 전공과 의료기기 제조 현장의 경험을 바탕으로 소프트웨어를
          배웠습니다. 지금은 화면·API·데이터·배포를 연결하는 서비스를 만듭니다.
        </p>
      )}
      <div className="resume-grid">
        {shown.map((item, i) => (
          <article key={i}>
            <span className="micro-label">{item.category}</span>
            <h3>
              <Editable value={item.title} />
            </h3>
            <p>
              <Editable value={item.detail} />
            </p>
          </article>
        ))}
      </div>
      {compact && (
        <a className="text-link" href="#/about">
          전체 이력과 자격 보기
        </a>
      )}
    </section>
  );
}
const categories = [
  [
    "Frontend",
    [
      "React",
      "TypeScript",
      "Vue",
      "Vue.js",
      "Pinia",
      "JavaScript",
      "Tailwind CSS",
    ],
  ],
  [
    "Backend",
    [
      "Python",
      "FastAPI",
      "Django",
      "Django REST Framework",
      "Pydantic",
      "SQLAlchemy",
    ],
  ],
  [
    "Database & Auth",
    ["PostgreSQL", "Supabase", "Supabase Auth", "Supabase Storage", "SQLite"],
  ],
  [
    "Infra & DevOps",
    [
      "Docker",
      "Docker Compose",
      "AWS ECS",
      "AWS Fargate",
      "Nginx",
      "GitHub Actions",
    ],
  ],
  ["Realtime & Data", ["Kafka", "WebSocket", "ksqlDB"]],
  ["AI Integration", ["OpenAI API", "OCR", "OpenCV", "PaddleOCR", "PyTorch"]],
  [
    "Desktop & Extension",
    [
      "Electron",
      "Tauri",
      "Manifest V3",
      "Chrome Extensions Manifest V3",
      "Native Messaging",
      "Windows Native Messaging",
    ],
  ],
] as const;
export function SkillsEvidence({ projects }: { projects: TimelineProject[] }) {
  return (
    <section className="section skills-evidence" id="stack">
      <p className="eyebrow">CORE SKILLS / PROJECT EXPERIENCE</p>
      <h2>기술은 사용한 맥락과 함께.</h2>
      <p className="section-description">
        개인 구현 범위가 확인된 프로젝트와 팀 저장소의 기술 경험을 구분했습니다.
        아이콘을 가리키거나 키보드로 선택하면 기술 이름을 볼 수 있습니다.
      </p>
      <div className="skills-context-grid">
        {categories.map(([category, names]) => {
          const used = projects.filter((p) =>
            p.technologyStack.some((g) =>
              g.technologies.some((t) =>
                (names as readonly string[]).includes(t),
              ),
            ),
          );
          const techs = [
            ...new Set(
              used.flatMap((p) =>
                p.technologyStack.flatMap((g) => g.technologies),
              ),
            ),
          ].filter((t) => (names as readonly string[]).includes(t));
          if (!techs.length) return null;
          return (
            <article key={category}>
              <h3>{category}</h3>
              <ul className="technology-list" aria-label={category}>
                {techs.map((t) => (
                  <TechnologyBadge key={t} name={t} />
                ))}
              </ul>
              <details className="skill-context">
                <summary>적용 프로젝트 {used.length}개 · 기여 근거</summary>
                <ul className="skill-projects">
                  {used.map((p) => (
                    <li key={p.slug}>
                      <a href={"#/projects/" + p.slug}>{p.title}</a>
                      <small>
                        {p.roles.length
                          ? "개인 구현 범위 기록"
                          : p.slug.includes("check") ||
                              p.slug === "ai-healthcare-pjt1"
                            ? "분석·실습 경험"
                            : "프로젝트 기술 · 개인 범위 미확인"}
                      </small>
                    </li>
                  ))}
                </ul>
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}
export function ProblemSolving({ projects }: { projects: TimelineProject[] }) {
  const examples = projects
    .flatMap((project) =>
      project.improvements
        .slice(0, project.slug === "sanjae-oneshot" ? 2 : 1)
        .map((item) => ({ project, item })),
    )
    .slice(0, 3);
  if (!examples.length) return null;
  return (
    <section className="section">
      <p className="eyebrow">TECHNICAL PROBLEM SOLVING</p>
      <h2>실패하는 흐름을, 다시 이어지게.</h2>
      <div className="problem-grid">
        {examples.map(({ project, item }) => (
          <article key={project.slug + item.before}>
            <a className="micro-label" href={"#/projects/" + project.slug}>
              {project.title}
            </a>
            <h3>{item.before}</h3>
            <p>{item.after}</p>
            <div className="proof-line">
              <strong>검증 근거</strong>
              <p>{item.evidence}</p>
            </div>
            <a className="text-link" href={"#/projects/" + project.slug}>
              해결 과정과 한계 보기
            </a>
          </article>
        ))}
      </div>
      <p className="evidence-caption">
        프로젝트 작업 기록의 결과입니다. 이번 포트폴리오 수정에서 해당 서비스의
        테스트를 재실행한 수치가 아닙니다.
      </p>
    </section>
  );
}
