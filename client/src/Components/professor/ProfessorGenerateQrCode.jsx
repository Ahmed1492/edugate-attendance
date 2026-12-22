import React from "react";
import QRCode from "qrcode.react";

const WEEKS = 14;

const hasCoords = (s) => s.lat !== "" && s.lng !== "" && s.lat != null && s.lng != null;

/** The live attendance session: QR code, what it carries, and End Session. */
export const ProfessorGenerateQrCode = ({ session, onEnd }) => {
  if (!session?.data) return null;
  const { course = {}, week, issued, lat, lng } = session;
  const located = hasCoords(session);

  const facts = [
    ["Course code", course.code || "—"],
    ["Attendance Week", `Week ${week} of ${WEEKS}`],
    ["Issued", issued || "—"],
    ["Location", located ? `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}` : "Not captured"],
  ];

  return (
    <section aria-label="Active session" className="bg-ed-paper border border-ed-line rounded-[6px]">
      <div className="flex flex-wrap gap-[12px] justify-between items-center px-[22px] py-[16px] border-b border-ed-line">
        <div className="min-w-0">
          <h2 className="font-display text-[24px] font-medium leading-tight">{course.coursename}</h2>
          <p className="mt-1 text-[13px] text-ed-muted">Group: {course.group} · Session Active</p>
        </div>
        <div className="flex flex-wrap gap-[12px] items-center">
          <span className="inline-flex items-center gap-2 h-7 px-[12px] rounded-full bg-ed-success-soft text-ed-success text-xs font-bold">
            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-ed-success animate-pulse" />
            Session Active
          </span>
          <button
            type="button"
            onClick={onEnd}
            className="h-10 px-[18px] rounded-full border border-ed-danger bg-ed-danger-soft text-ed-danger text-sm font-semibold cursor-pointer hover:opacity-90"
          >
            <i className="fa-solid fa-stop mr-2" aria-hidden="true" />
            End Session
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[296px_minmax(0,1fr)] gap-[28px] p-[22px] items-center">
        <div className="justify-self-center md:justify-self-start p-2 bg-ed-paper" role="img" aria-label="Attendance QR code">
          <QRCode value={session.data} size={280} level="H" renderAs="svg" />
        </div>
        <dl className="grid grid-cols-2 gap-x-[20px] gap-y-[16px]">
          {facts.map(([l, v]) => (
            <div key={l} className="border-t border-ed-line pt-2">
              <dt className="text-xs text-ed-muted">{l}</dt>
              <dd className={`mt-1 text-[15px] font-semibold ${l === "Location" && !located ? "text-ed-warn" : ""}`}>{v}</dd>
            </div>
          ))}
          {!located && (
            <p className="col-span-2 text-[13px] text-ed-warn">
              This code carries no coordinates — your location wasn&#8217;t available when it was issued.
            </p>
          )}
          <p className="col-span-2 pt-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-ed-muted">
            Scan with EduGate Mobile to mark attendance
          </p>
        </dl>
      </div>
    </section>
  );
};
