import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChipButton, Pagination, SearchField, accountIdOf, emailOf, levelOf } from "./shared";

const COURSES_PER_PAGE = 5;

const GROUP_PREVIEW = 4; // students shown per group before "+ N more"
const IDLE_PREVIEW = 8; // not-enrolled students shown before "+ N more"

const byName = (a, b) => (a.studentname || "").localeCompare(b.studentname || "");

/** Course rosters board: one card per course, students grouped by group. */
export const ByCourseView = ({ students, courses, onAssignToCourse, onRemoveFromCourse, onAssignStudent }) => {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("all");
  const [expanded, setExpanded] = useState(() => new Set());
  const [showAllIdle, setShowAllIdle] = useState(false);

  const toggle = (key) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // Levels from the first digit of each course code (e.g. CS305 → 300 level)
  const levels = useMemo(() => {
    const set = new Set(courses.map((c) => levelOf(c.code)).filter(Boolean));
    return [...set].sort();
  }, [courses]);
  const showLevels = levels.length > 1;

  // Build each course's roster from the students' own course lists
  const rosters = useMemo(
    () =>
      courses.map((course) => {
        const enrolled = students
          .map((s) => ({ s, entry: s.courses?.find((c) => c.code === course.code) }))
          .filter((x) => x.entry);
        const groupNames = [...(course.groups || [])];
        enrolled.forEach(({ entry }) => {
          if (entry.group && !groupNames.includes(entry.group)) groupNames.push(entry.group);
        });
        const groups = groupNames.map((g) => ({
          g,
          people: enrolled.filter((x) => x.entry.group === g).map((x) => x.s).sort(byName),
        }));
        const loose = enrolled.filter((x) => !x.entry.group).map((x) => x.s);
        if (loose.length) groups.push({ g: "", people: loose.sort(byName) });
        return { course, groups, total: enrolled.length };
      }),
    [courses, students],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rosters
      .filter((r) => !showLevels || level === "all" || levelOf(r.course.code) === level)
      .map((r) => {
        if (!q) return r;
        const courseHit =
          r.course.code?.toLowerCase().includes(q) || r.course.courseName?.toLowerCase().includes(q);
        if (courseHit) return r;
        const groups = r.groups
          .map((grp) => ({
            ...grp,
            people: grp.people.filter(
              (s) => s.studentname?.toLowerCase().includes(q) || emailOf(s).toLowerCase().includes(q),
            ),
          }))
          .filter((grp) => grp.people.length);
        return groups.length ? { ...r, groups, filtered: true } : null;
      })
      .filter(Boolean);
  }, [rosters, search, level, showLevels]);

  // 5 course cards per page; back to page 1 whenever the filters change
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [search, level]);
  const pageCount = Math.max(1, Math.ceil(visible.length / COURSES_PER_PAGE));
  const safePage = Math.min(page, pageCount);
  const pageStart = (safePage - 1) * COURSES_PER_PAGE;
  const pageCourses = visible.slice(pageStart, pageStart + COURSES_PER_PAGE);

  const idle = useMemo(() => students.filter((s) => !s.courses?.length).sort(byName), [students]);
  const idleShown = showAllIdle ? idle : idle.slice(0, IDLE_PREVIEW);

  return (
    <>
      <div className="flex flex-wrap gap-4 items-end justify-between mb-[18px]">
        <div className="flex flex-wrap gap-2 items-center" role="group" aria-label="Filter by level">
          {showLevels && (
            <>
              <span className="text-[13px] text-ed-muted mr-1">Level</span>
              <ChipButton on={level === "all"} onClick={() => setLevel("all")}>
                All courses · {courses.length}
              </ChipButton>
              {levels.map((l) => (
                <ChipButton key={l} on={level === l} onClick={() => setLevel(l)}>
                  {l}00 level
                </ChipButton>
              ))}
            </>
          )}
          {!showLevels && (
            <span className="text-[13px] text-ed-muted">
              <span className="font-semibold text-ed-ink">{courses.length}</span> {courses.length === 1 ? "course" : "courses"}
            </span>
          )}
        </div>
        <SearchField
          label="Find a course or student"
          value={search}
          onChange={setSearch}
          placeholder="Find a course or student…"
          className="w-full sm:w-[18rem]"
        />
      </div>

      {courses.length === 0 ? (
        <div className="py-20 text-center border-y border-ed-line">
          <p className="m-0 font-display text-2xl text-ed-ink">No courses yet.</p>
          <p className="m-0 mt-2 text-sm text-ed-muted">Add a subject from the dashboard, then assign students here.</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="py-20 text-center border-y border-ed-line">
          <p className="m-0 font-display text-2xl text-ed-ink">Nothing matches.</p>
          <p className="m-0 mt-2 text-sm text-ed-muted">Try another course code or student name.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] xl:grid-cols-5 gap-3.5 items-start">
          {pageCourses.map(({ course, groups, total, filtered }) => (
            <section
              key={course.code}
              aria-label={`${course.code} roster`}
              className="min-w-0 bg-ed-paper border border-ed-line rounded-md flex flex-col"
            >
              <div className="px-4 pt-4 pb-3 border-b-[1.5px] border-ed-ink">
                <div className="flex justify-between items-baseline gap-2">
                  <span className="text-xs font-bold tracking-[0.06em] text-ed-ink">{course.code}</span>
                  <span className="font-display text-2xl text-ed-ink" aria-label={`${total} students`}>{total}</span>
                </div>
                <h2 className="mt-1 mb-0 font-display text-[19px] leading-[1.15] font-medium text-ed-ink break-words">
                  {course.courseName}
                </h2>
              </div>

              {groups.length === 0 ? (
                <p className="m-0 px-4 py-3 text-[13px] italic text-ed-muted border-b border-ed-line">
                  No groups or students yet
                </p>
              ) : (
                groups.map(({ g, people }) => {
                  const key = `${course.code}::${g}`;
                  const open = expanded.has(key) || filtered;
                  const shown = open ? people : people.slice(0, GROUP_PREVIEW);
                  const more = people.length - shown.length;
                  return (
                    <div key={key} className="px-4 pt-2.5 pb-2 border-b border-ed-line">
                      <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ed-muted mb-1">
                        {g ? `Group ${g}` : "No group"} · {people.length}
                      </div>
                      {people.length === 0 ? (
                        <p className="m-0 pb-1 text-[13px] italic text-ed-muted">Empty</p>
                      ) : (
                        <ul className="list-none m-0 p-0">
                          {shown.map((s) => {
                            const accId = accountIdOf(s);
                            return (
                              <li key={s._id} className="flex items-center justify-between gap-1.5 h-9">
                                {accId ? (
                                  <Link
                                    to={`/admin/profile/${accId}`}
                                    className="text-[13px] text-ed-ink no-underline hover:text-ed-accent truncate"
                                  >
                                    {s.studentname}
                                  </Link>
                                ) : (
                                  <span className="text-[13px] text-ed-ink truncate">{s.studentname}</span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onRemoveFromCourse(s, course.code)}
                                  aria-label={`Remove ${course.code} from ${s.studentname}`}
                                  title="Remove from course"
                                  className="flex-none w-[30px] h-[30px] rounded-full border border-ed-line bg-transparent text-ed-danger flex items-center justify-center cursor-pointer hover:border-ed-danger transition-colors"
                                >
                                  <i className="fa-solid fa-minus text-[11px]" aria-hidden="true" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                      {!filtered && people.length > GROUP_PREVIEW && (
                        <button
                          type="button"
                          aria-expanded={open}
                          onClick={() => toggle(key)}
                          className="bg-transparent border-0 p-0 py-1 text-xs font-semibold text-ed-muted cursor-pointer hover:text-ed-ink"
                        >
                          {open ? "Show less" : `+ ${more} more`}
                        </button>
                      )}
                    </div>
                  );
                })
              )}

              <div className="px-4 pt-3 pb-3.5 mt-auto">
                <button
                  type="button"
                  onClick={() => onAssignToCourse(course)}
                  aria-label={`Assign a student to ${course.code}`}
                  className="w-full h-[38px] rounded-full border border-ed-ink bg-transparent text-ed-ink text-[13px] font-semibold cursor-pointer hover:bg-ed-soft transition-colors"
                >
                  + Assign student
                </button>
              </div>
            </section>
          ))}
          </div>
          {pageCount > 1 && (
            <Pagination
              page={safePage}
              pageCount={pageCount}
              from={pageStart + 1}
              to={pageStart + pageCourses.length}
              total={visible.length}
              noun="courses"
              onChange={setPage}
            />
          )}
        </>
      )}

      <section
        aria-label="Not enrolled"
        className="mt-[26px] border-t-[1.5px] border-ed-ink pt-4 flex flex-wrap gap-x-6 gap-y-3.5 items-center"
      >
        <div>
          <h2 className="m-0 font-display text-2xl font-medium text-ed-ink">
            Not enrolled <em>anywhere</em>
          </h2>
          <p className="m-0 mt-0.5 text-[13px] text-ed-muted">
            {idle.length === 0
              ? "Every student has at least one course"
              : `${idle.length} ${idle.length === 1 ? "student has" : "students have"} no courses assigned`}
          </p>
        </div>
        {idle.length > 0 && (
          <ul className="list-none m-0 p-0 flex flex-wrap gap-2 flex-1 justify-end">
            {idleShown.map((s) => (
              <li
                key={s._id}
                className="inline-flex items-center gap-2.5 h-10 pl-3.5 pr-1.5 rounded-full bg-ed-paper border border-ed-line text-[13px] text-ed-ink"
              >
                {s.studentname}
                <button
                  type="button"
                  onClick={() => onAssignStudent(s)}
                  aria-label={`Assign a course to ${s.studentname}`}
                  className="h-[30px] px-3 rounded-full border-0 bg-ed-ink text-ed-bg text-xs font-semibold cursor-pointer hover:opacity-90"
                >
                  Assign
                </button>
              </li>
            ))}
            {idle.length > IDLE_PREVIEW && (
              <li>
                <button
                  type="button"
                  aria-expanded={showAllIdle}
                  onClick={() => setShowAllIdle((v) => !v)}
                  className="h-10 px-2 bg-transparent border-0 text-[13px] font-semibold text-ed-ink cursor-pointer hover:text-ed-accent"
                >
                  {showAllIdle ? "Show less" : `+${idle.length - IDLE_PREVIEW} more →`}
                </button>
              </li>
            )}
          </ul>
        )}
      </section>
    </>
  );
};
