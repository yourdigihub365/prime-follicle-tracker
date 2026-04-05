import { useState, useEffect, useRef } from "react";

const GOLD = "#C9A84C";
const DARK = "#0D0D0D";
const CARD = "#161616";
const CARD2 = "#1E1E1E";
const BORDER = "#2A2A2A";

const HAIR_TYPES = ["1A","1B","1C","2A","2B","2C","3A","3B","3C"];
const FACE_SHAPES = ["Oval","Round","Square","Heart","Diamond"];

const WEEKLY_TASKS = {
  "1A": ["Shampoo & Style","Dry Shampoo Refresh","Clarify & Condition","Water Refresh","Shampoo & Style","Clarify & Deep Treat","Rest Day"],
  "1B": ["Shampoo & Style","Water Refresh","Shampoo & Condition","Light Refresh","Shampoo or Refresh","Clarify","Rest Day"],
  "1C": ["Shampoo & Style","Water Reshape","Shampoo & Style","Dry Refresh","Shampoo if Needed","Deep Conditioning","Rest & Assess"],
  "2A": ["Sulphate-Free Wash & Define","Scrunch Refresh","Wash & Deep Treat","Water Scrunch","Wash & Define","Moisture Treatment","Rest Day"],
  "2B": ["Sulphate-Free Wash & Curl Cream","Argan Refresh","Wash or Assess","Water Scrunch","Wash & Style","Deep Conditioning","Rest Day"],
  "2C": ["Sulphate-Free Wash & Cream Define","Scrunch Refresh","Wash & Cream","Leave-In Refresh","Wash & Define","Deep Treatment","Rest & Note"],
  "3A": ["Sulphate-Free Wash & Define","Curl Cream Refresh","Wash or Co-Wash","Satin Pillow Night","Wash & Define","End Moisture","Rest & Assess"],
  "3B": ["Co-Wash & LOC Method","LOC Refresh","Co-Wash & Deep Treat","Water Scrunch","Co-Wash & LOC","Clarify if Due","Rest & Assess"],
  "3C": ["Co-Wash & LOC Heavy","Night Protection","Co-Wash & Deep Mask","Water Scrunch","Co-Wash & LOC Full","Scalp Care","Rest & Breakage Check"],
};

const PHOTO_DAYS = [1, 7, 14, 30];

function getTodayDayNum(startDate) {
  if (!startDate) return null;
  const start = new Date(startDate);
  const today = new Date();
  start.setHours(0,0,0,0);
  today.setHours(0,0,0,0);
  const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24)) + 1;
  if (diff < 1 || diff > 30) return null;
  return diff;
}

function initDays() {
  const days = {};
  for (let i = 1; i <= 30; i++) {
    days[i] = { done: false, score: null, note: "", photo: null, lockedAt: null };
  }
  return days;
}

function ScoreButton({ value, selected, onClick }) {
  const col = value <= 3 ? "#e74c3c" : value <= 6 ? "#f39c12" : "#27ae60";
  return (
    <button onClick={onClick} style={{
      width: 36, height: 36, borderRadius: 6,
      border: `1.5px solid ${selected ? col : BORDER}`,
      background: selected ? col + "33" : "transparent",
      color: selected ? col : "#555",
      fontSize: 13, fontWeight: 700, cursor: "pointer",
      transition: "all 0.15s"
    }}>{value}</button>
  );
}

export default function App() {
  const [setup, setSetup] = useState(false);
  const [hairType, setHairType] = useState("");
  const [faceShape, setFaceShape] = useState("");
  const [days, setDays] = useState(initDays());
  const [view, setView] = useState("grid");
  const [selectedDay, setSelectedDay] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [photoLog, setPhotoLog] = useState({ 1:"", 7:"", 14:"", 30:"" });
  const [productLog, setProductLog] = useState("");
  const [barberNotes, setBarberNotes] = useState("");
  const [activeTab, setActiveTab] = useState("tracker");
  const fileInputRef = useRef(null);
  const [uploadTargetDay, setUploadTargetDay] = useState(null);

  // Twemoji — re-parse after every render so dynamic content gets emoji images
  useEffect(() => {
    if (window.twemoji) {
      window.twemoji.parse(document.body, {
        folder: "svg",
        ext: ".svg",
        base: "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/",
      });
    }
  });

  // Load saved data from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("pf_tracker_v2");
      if (saved) {
        const d = JSON.parse(saved);
        setSetup(d.setup || false);
        setHairType(d.hairType || "");
        setFaceShape(d.faceShape || "");
        setDays(d.days || initDays());
        setStartDate(d.startDate || null);
        setPhotoLog(d.photoLog || { 1:"", 7:"", 14:"", 30:"" });
        setProductLog(d.productLog || "");
        setBarberNotes(d.barberNotes || "");
      }
    } catch(e) {}
  }, []);

  const saveAll = (updates = {}) => {
    const state = { setup, hairType, faceShape, days, startDate, photoLog, productLog, barberNotes, ...updates };
    try { localStorage.setItem("pf_tracker_v2", JSON.stringify(state)); } catch(e) {}
  };

  const updateDay = (dayNum, field, value) => {
    const updated = { ...days, [dayNum]: { ...days[dayNum], [field]: value } };
    setDays(updated);
    saveAll({ days: updated });
  };

  const getDayTask = (dayNum) => {
    if (!hairType) return "—";
    return (WEEKLY_TASKS[hairType] || [])[(dayNum - 1) % 7] || "—";
  };

  const todayDayNum = getTodayDayNum(startDate);

  const calcStreak = (daysObj) => {
    const upTo = todayDayNum || 1;
    let s = 0;
    for (let i = upTo; i >= 1; i--) {
      if (daysObj[i] && daysObj[i].done) s++;
      else break;
    }
    return s;
  };

  const completedCount = Object.values(days).filter(d => d.done).length;
  const streak = calcStreak(days);
  const avgScore = (() => {
    const scored = Object.values(days).filter(d => d.score);
    if (!scored.length) return null;
    return (scored.reduce((a, b) => a + b.score, 0) / scored.length).toFixed(1);
  })();

  const isDayLocked = (dayNum) => {
    const d = days[dayNum];
    if (!d || !d.lockedAt) return false;
    return new Date(d.lockedAt).toDateString() === new Date().toDateString();
  };

  const isDayAccessible = (dayNum) => {
    if (!todayDayNum) return dayNum === 1;
    return dayNum <= todayDayNum;
  };

  const handleStart = () => {
    if (!hairType || !faceShape) return;
    const sd = new Date().toISOString().split("T")[0];
    setSetup(true);
    setStartDate(sd);
    setSelectedDay(1);
    saveAll({ setup: true, hairType, faceShape, startDate: sd });
  };

  const handleMarkComplete = (dayNum) => {
    if (isDayLocked(dayNum) && days[dayNum].done) return;
    const updated = {
      ...days,
      [dayNum]: { ...days[dayNum], done: true, lockedAt: new Date().toISOString() }
    };
    setDays(updated);
    saveAll({ days: updated });
  };

  const handlePhotoUpload = (dayNum, e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => updateDay(dayNum, "photo", ev.target.result);
    reader.readAsDataURL(file);
  };

  const triggerUpload = (dayNum) => {
    setUploadTargetDay(dayNum);
    setTimeout(() => fileInputRef.current && fileInputRef.current.click(), 50);
  };

  const goToPrev = () => { if (selectedDay > 1) setSelectedDay(selectedDay - 1); };
  const goToNext = () => { if (selectedDay < 30 && isDayAccessible(selectedDay + 1)) setSelectedDay(selectedDay + 1); };

  // ── SETUP SCREEN ────────────────────────────────────────────────────────
  if (!setup) return (
    <div style={{ background: DARK, minHeight: "100vh", color: "#eee", fontFamily: "system-ui, sans-serif", paddingBottom: 40 }}>
      <div style={{ background: CARD, borderBottom: `1px solid ${BORDER}`, padding: "28px 24px 24px" }}>
        <div style={{ fontSize: 10, color: GOLD, letterSpacing: 3, fontWeight: 700 }}>PRIME FOLLICLE</div>
        <div style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>30-Day Tracker</div>
        <div style={{ fontSize: 13, color: "#555", marginTop: 4 }}>Set up your system before you start</div>
      </div>

      <div style={{ maxWidth: 480, margin: "32px auto", padding: "0 20px" }}>
        <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 28 }}>

          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 16 }}>YOUR HAIR TYPE</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 28 }}>
            {HAIR_TYPES.map(t => (
              <button key={t} onClick={() => setHairType(t)} style={{
                padding: "10px 18px", borderRadius: 8,
                border: `1.5px solid ${hairType === t ? GOLD : BORDER}`,
                background: hairType === t ? GOLD + "22" : "transparent",
                color: hairType === t ? GOLD : "#666",
                fontWeight: 700, fontSize: 14, cursor: "pointer",
                transition: "all 0.15s"
              }}>{t}</button>
            ))}
          </div>

          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 16 }}>YOUR FACE SHAPE</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32 }}>
            {FACE_SHAPES.map(f => (
              <button key={f} onClick={() => setFaceShape(f)} style={{
                padding: "10px 18px", borderRadius: 8,
                border: `1.5px solid ${faceShape === f ? GOLD : BORDER}`,
                background: faceShape === f ? GOLD + "22" : "transparent",
                color: faceShape === f ? GOLD : "#666",
                fontWeight: 700, fontSize: 14, cursor: "pointer",
                transition: "all 0.15s"
              }}>{f}</button>
            ))}
          </div>

          <button onClick={handleStart} disabled={!hairType || !faceShape} style={{
            width: "100%", padding: 16, borderRadius: 10,
            background: hairType && faceShape ? GOLD : "#1a1a1a",
            color: hairType && faceShape ? "#000" : "#444",
            border: "none", fontWeight: 800, fontSize: 15,
            cursor: hairType && faceShape ? "pointer" : "not-allowed",
            letterSpacing: 1, transition: "all 0.2s"
          }}>START 30-DAY TRANSFORMATION</button>
        </div>
      </div>
    </div>
  );

  // ── DAY DETAIL SCREEN ───────────────────────────────────────────────────
  if (view === "detail" && selectedDay) {
    const d = days[selectedDay];
    const task = getDayTask(selectedDay);
    const week = Math.ceil(selectedDay / 7);
    const isToday = selectedDay === todayDayNum;
    const isPhotoDay = PHOTO_DAYS.includes(selectedDay);
    const locked = isDayLocked(selectedDay) && d.done;
    const accessible = isDayAccessible(selectedDay);
    const canNext = selectedDay < 30 && isDayAccessible(selectedDay + 1);

    return (
      <div style={{ background: DARK, minHeight: "100vh", color: "#eee", fontFamily: "system-ui, sans-serif" }}>

        {/* Nav bar */}
        <div style={{ background: CARD, borderBottom: `1px solid ${BORDER}`, padding: "12px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>

            <button onClick={() => setView("grid")} style={{
              background: "none", border: `1px solid ${BORDER}`, color: "#aaa",
              padding: "8px 14px", borderRadius: 8, cursor: "pointer",
              fontSize: 13, fontWeight: 600
            }}>Back</button>

            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button onClick={goToPrev} disabled={selectedDay <= 1} style={{
                width: 38, height: 38, borderRadius: 8,
                border: `1.5px solid ${selectedDay <= 1 ? "#222" : GOLD}`,
                background: selectedDay <= 1 ? "transparent" : GOLD + "11",
                color: selectedDay <= 1 ? "#333" : GOLD,
                fontSize: 20, cursor: selectedDay <= 1 ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700
              }}>‹</button>

              <div style={{ textAlign: "center", minWidth: 80 }}>
                <div style={{ fontSize: 10, color: "#444", letterSpacing: 1 }}>WEEK {week}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: isToday ? GOLD : "#eee" }}>Day {selectedDay}</div>
                {isToday && <div style={{ fontSize: 9, color: GOLD, fontWeight: 700, letterSpacing: 1 }}>TODAY</div>}
              </div>

              <button onClick={goToNext} disabled={!canNext} style={{
                width: 38, height: 38, borderRadius: 8,
                border: `1.5px solid ${!canNext ? "#222" : GOLD}`,
                background: !canNext ? "transparent" : GOLD + "11",
                color: !canNext ? "#333" : GOLD,
                fontSize: 20, cursor: !canNext ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700
              }}>›</button>
            </div>

            <div style={{ width: 60, textAlign: "right" }}>
              {isPhotoDay && <div style={{ fontSize: 20 }}>📷</div>}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 480, margin: "0 auto", padding: 16 }}>

          {/* Locked notice */}
          {locked && (
            <div style={{
              background: "#0b220b", border: `1px solid #27ae60`,
              borderRadius: 10, padding: "14px 18px", marginBottom: 14,
              display: "flex", gap: 14, alignItems: "center"
            }}>
              <div style={{ fontSize: 26 }}>🔒</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#27ae60" }}>Day {selectedDay} submitted</div>
                <div style={{ fontSize: 12, color: "#6a6a6a" }}>Come back tomorrow for Day {selectedDay + 1}</div>
              </div>
            </div>
          )}

          {!accessible && (
            <div style={{
              background: "#111", border: `1px solid #333`,
              borderRadius: 10, padding: "14px 18px", marginBottom: 14
            }}>
              <div style={{ fontSize: 13, color: "#555" }}>
                <span style={{ fontSize: 18, marginRight: 8 }}>🔐</span>
                Day {selectedDay} unlocks when you reach it. Keep going daily.
              </div>
            </div>
          )}

          {/* Task card */}
          <div style={{
            background: CARD, border: `1px solid ${BORDER}`,
            borderRadius: 10, padding: 20, marginBottom: 14
          }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 8 }}>TODAY'S TASK</div>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{task}</div>
            <div style={{ fontSize: 12, color: "#555", marginTop: 6 }}>Type {hairType}  ·  {faceShape} face</div>
          </div>

          {/* Complete button */}
          <div style={{
            background: CARD, border: `1px solid ${BORDER}`,
            borderRadius: 10, padding: 20, marginBottom: 14
          }}>
            <div style={{ fontSize: 10, color: "#666", fontWeight: 700, letterSpacing: 2, marginBottom: 14 }}>COMPLETION</div>
            <button
              onClick={() => accessible && !locked && handleMarkComplete(selectedDay)}
              disabled={!accessible || locked}
              style={{
                width: "100%", padding: 16, borderRadius: 8,
                background: d.done ? "#0b220b" : (accessible && !locked) ? CARD2 : "#0e0e0e",
                border: `1.5px solid ${d.done ? "#27ae60" : (accessible && !locked) ? BORDER : "#1a1a1a"}`,
                color: d.done ? "#27ae60" : (accessible && !locked) ? "#888" : "#333",
                fontWeight: 800, fontSize: 15,
                cursor: (accessible && !locked) ? "pointer" : "not-allowed"
              }}>
              {d.done ? "✓  COMPLETED" : !accessible ? "NOT YET UNLOCKED" : "MARK DAY COMPLETE"}
            </button>
            {accessible && !d.done && (
              <div style={{ fontSize: 11, color: "#444", textAlign: "center", marginTop: 10 }}>
                Each day can only be marked once
              </div>
            )}
          </div>

          {/* Score */}
          <div style={{
            background: CARD, border: `1px solid ${BORDER}`,
            borderRadius: 10, padding: 20, marginBottom: 14,
            opacity: accessible ? 1 : 0.35
          }}>
            <div style={{ fontSize: 10, color: "#666", fontWeight: 700, letterSpacing: 2, marginBottom: 14 }}>
              RATE YOUR RESULT TODAY (1–10)
            </div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
              {[1,2,3,4,5,6,7,8,9,10].map(n => (
                <ScoreButton key={n} value={n} selected={d.score === n}
                  onClick={() => accessible && updateDay(selectedDay, "score", d.score === n ? null : n)} />
              ))}
            </div>
            {d.score && (
              <div style={{
                marginTop: 14, fontSize: 13, padding: "12px 16px", borderRadius: 8,
                background: d.score <= 3 ? "#250a0a" : d.score <= 6 ? "#251c00" : "#0a220a",
                color: d.score <= 3 ? "#e74c3c" : d.score <= 6 ? "#f39c12" : "#27ae60"
              }}>
                {d.score <= 3
                  ? "Something needs to change — check Chapter 7 of the ebook"
                  : d.score <= 6
                  ? "Making progress — note what could be better below"
                  : "This is working — note exactly what you did so you can repeat it"}
              </div>
            )}
          </div>

          {/* Photo upload — photo days only */}
          {isPhotoDay && accessible && (
            <div style={{
              background: CARD, border: `1.5px solid ${GOLD}55`,
              borderRadius: 10, padding: 20, marginBottom: 14
            }}>
              <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 6 }}>
                📷  PHOTO DAY
              </div>
              <div style={{ fontSize: 13, color: "#666", marginBottom: 16, lineHeight: 1.6 }}>
                Take a straight-on shot, hair styled as normal. This is your progress benchmark.
              </div>
              {d.photo ? (
                <div>
                  <img src={d.photo} alt={`Day ${selectedDay}`} style={{
                    width: "100%", borderRadius: 8, marginBottom: 10,
                    maxHeight: 280, objectFit: "cover"
                  }} />
                  <button onClick={() => updateDay(selectedDay, "photo", null)} style={{
                    width: "100%", padding: 10, borderRadius: 7,
                    background: "transparent", border: `1px solid #c0392b`,
                    color: "#c0392b", fontSize: 13, cursor: "pointer", fontWeight: 600
                  }}>Remove Photo</button>
                </div>
              ) : (
                <button onClick={() => triggerUpload(selectedDay)} style={{
                  width: "100%", padding: 18, borderRadius: 8, boxSizing: "border-box",
                  background: GOLD + "11", border: `1.5px dashed ${GOLD}`,
                  color: GOLD, fontWeight: 700, fontSize: 14, cursor: "pointer"
                }}>
                  📷  Upload Day {selectedDay} Photo
                </button>
              )}
            </div>
          )}

          {/* Notes */}
          <div style={{
            background: CARD, border: `1px solid ${BORDER}`,
            borderRadius: 10, padding: 20,
            opacity: accessible ? 1 : 0.35
          }}>
            <div style={{ fontSize: 10, color: "#666", fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>NOTES</div>
            <textarea
              value={d.note}
              onChange={e => accessible && updateDay(selectedDay, "note", e.target.value)}
              disabled={!accessible}
              placeholder="Products used  ·  What worked  ·  What didn't  ·  How long style held"
              style={{
                width: "100%", minHeight: 100, background: CARD2,
                border: `1px solid ${BORDER}`, borderRadius: 8,
                color: "#ccc", fontSize: 13, padding: 14,
                resize: "vertical", outline: "none", boxSizing: "border-box",
                fontFamily: "system-ui, sans-serif", lineHeight: 1.6
              }}
            />
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => uploadTargetDay && handlePhotoUpload(uploadTargetDay, e)}
        />
      </div>
    );
  }

  // ── MAIN GRID ───────────────────────────────────────────────────────────
  const tabs = ["tracker","photos","products","barber"];
  const tabLabels = { tracker: "Tracker", photos: "Photos", products: "Products", barber: "Barber" };

  return (
    <div style={{ background: DARK, minHeight: "100vh", color: "#eee", fontFamily: "system-ui, sans-serif" }}>

      {/* Header */}
      <div style={{ background: CARD, borderBottom: `1px solid ${BORDER}`, padding: "18px 18px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 10, color: GOLD, letterSpacing: 3, fontWeight: 700 }}>PRIME FOLLICLE</div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 2 }}>30-Day Transformation</div>
            <div style={{ fontSize: 12, color: "#444", marginTop: 3 }}>Type {hairType}  ·  {faceShape}</div>
          </div>
          {todayDayNum && (
            <div style={{
              background: GOLD + "18", border: `1px solid ${GOLD}55`,
              borderRadius: 10, padding: "8px 14px", textAlign: "center"
            }}>
              <div style={{ fontSize: 9, color: GOLD, fontWeight: 700, letterSpacing: 1 }}>TODAY</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: GOLD }}>Day {todayDayNum}</div>
            </div>
          )}
        </div>

        {/* Stats row */}
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          {[
            { label: "Completed", value: `${completedCount}/30`, color: "#27ae60" },
            { label: "Avg Score",  value: avgScore ? `${avgScore}/10` : "—", color: GOLD },
            { label: "Streak",     value: streak > 0 ? `${streak} days` : "0 days", color: "#e67e22" },
          ].map(s => (
            <div key={s.label} style={{
              flex: 1, background: CARD2, borderRadius: 8,
              padding: "11px 10px", border: `1px solid ${BORDER}`
            }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 10, color: "#444", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div style={{ marginTop: 14, background: "#1a1a1a", borderRadius: 4, height: 5, overflow: "hidden" }}>
          <div style={{
            background: `linear-gradient(90deg, ${GOLD}, #e67e22)`,
            height: "100%", borderRadius: 4,
            width: `${(completedCount / 30) * 100}%`,
            transition: "width 0.4s ease"
          }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
          <span style={{ fontSize: 10, color: "#333" }}>Day 1</span>
          <span style={{ fontSize: 10, color: "#555" }}>{Math.round((completedCount / 30) * 100)}%</span>
          <span style={{ fontSize: 10, color: "#333" }}>Day 30</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: `1px solid ${BORDER}`, background: CARD }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            flex: 1, padding: "13px 4px", border: "none",
            borderBottom: activeTab === t ? `2px solid ${GOLD}` : "2px solid transparent",
            background: "none",
            color: activeTab === t ? GOLD : "#555",
            fontWeight: 700, fontSize: 11, cursor: "pointer", letterSpacing: 0.5
          }}>{tabLabels[t]}</button>
        ))}
      </div>

      {/* ── TRACKER TAB ── */}
      {activeTab === "tracker" && (
        <div style={{ padding: 16 }}>
          {[1,2,3,4].map(week => (
            <div key={week} style={{ marginBottom: 24 }}>
              <div style={{
                fontSize: 10, color: "#3a3a3a", fontWeight: 700, letterSpacing: 2,
                marginBottom: 10, display: "flex", alignItems: "center", gap: 8
              }}>
                WEEK {week}
                {week === Math.ceil((todayDayNum || 1) / 7) && (
                  <span style={{
                    fontSize: 9, background: GOLD + "22", color: GOLD,
                    padding: "2px 8px", borderRadius: 6
                  }}>CURRENT</span>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
                {Array.from({ length: 7 }, (_, i) => {
                  const dayNum = (week - 1) * 7 + i + 1;
                  if (dayNum > 30) return <div key={i} />;
                  const d = days[dayNum];
                  const accessible = isDayAccessible(dayNum);
                  const isToday = dayNum === todayDayNum;
                  const isPhotoDay = PHOTO_DAYS.includes(dayNum);

                  let bColor = accessible ? BORDER : "#1c1c1c";
                  let bg = accessible ? "#111" : "#0a0a0a";
                  if (d.done) {
                    if (!d.score)        { bColor = "#27ae60"; bg = "#091709"; }
                    else if (d.score >= 8) { bColor = "#27ae60"; bg = "#091709"; }
                    else if (d.score >= 5) { bColor = "#e67e22"; bg = "#1a1200"; }
                    else                   { bColor = "#e74c3c"; bg = "#180808"; }
                  }
                  if (isToday) bColor = GOLD;

                  return (
                    <button key={dayNum}
                      onClick={() => { if (accessible) { setSelectedDay(dayNum); setView("detail"); } }}
                      style={{
                        aspectRatio: "1", borderRadius: 8,
                        border: `${isToday ? "2px" : "1.5px"} solid ${bColor}`,
                        background: bg,
                        cursor: accessible ? "pointer" : "default",
                        display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center",
                        gap: 1, padding: 2, position: "relative",
                        transition: "all 0.1s"
                      }}>
                      {isPhotoDay && accessible && (
                        <div style={{ position: "absolute", top: 2, right: 2, fontSize: 9, lineHeight: 1 }}>📷</div>
                      )}
                      <div style={{
                        fontSize: 14, fontWeight: 800,
                        color: isToday ? GOLD : accessible ? (d.done ? "#ccc" : "#555") : "#2a2a2a"
                      }}>
                        {dayNum}
                      </div>
                      {d.done && d.score && (
                        <div style={{
                          fontSize: 9, fontWeight: 700,
                          color: d.score >= 8 ? "#27ae60" : d.score >= 5 ? "#e67e22" : "#e74c3c"
                        }}>
                          {d.score}/10
                        </div>
                      )}
                      {d.done && !d.score && <div style={{ fontSize: 11, color: "#27ae60" }}>✓</div>}
                      {!accessible && <div style={{ fontSize: 9, color: "#2a2a2a" }}>🔐</div>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Legend */}
          <div style={{
            display: "flex", gap: 14, flexWrap: "wrap",
            paddingTop: 16, borderTop: `1px solid ${BORDER}`
          }}>
            {[
              { color: "#27ae60", label: "8–10 score" },
              { color: "#e67e22", label: "5–7 score" },
              { color: "#e74c3c", label: "1–4 score" },
              { color: GOLD,      label: "Today" },
              { color: "#2a2a2a", label: "Locked" },
            ].map(item => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color }} />
                <span style={{ fontSize: 10, color: "#444" }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── PHOTOS TAB ── */}
      {activeTab === "photos" && (
        <div style={{ padding: 16 }}>
          <div style={{ fontSize: 13, color: "#555", marginBottom: 20, lineHeight: 1.7 }}>
            Days 1, 7, 14 and 30. Progress is invisible in a daily mirror — these photos are your proof.
          </div>
          {PHOTO_DAYS.map(dayNum => {
            const d = days[dayNum];
            const accessible = isDayAccessible(dayNum);
            return (
              <div key={dayNum} style={{
                background: CARD,
                border: `1px solid ${accessible ? BORDER : "#1a1a1a"}`,
                borderRadius: 10, padding: 20, marginBottom: 14,
                opacity: accessible ? 1 : 0.45
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800 }}>Day {dayNum}</div>
                    <div style={{ fontSize: 12, color: "#555", marginTop: 2 }}>
                      {!accessible ? "Not yet reached" : d.done ? "Completed" : "Reached — not logged yet"}
                    </div>
                  </div>
                  <div style={{ fontSize: 24 }}>{d.photo ? "✅" : accessible ? "📷" : "🔐"}</div>
                </div>
                {accessible && (
                  <>
                    {d.photo ? (
                      <div style={{ marginBottom: 14 }}>
                        <img src={d.photo} alt={`Day ${dayNum}`} style={{
                          width: "100%", borderRadius: 8,
                          maxHeight: 220, objectFit: "cover"
                        }} />
                        <button onClick={() => updateDay(dayNum, "photo", null)} style={{
                          width: "100%", marginTop: 10, padding: 10, borderRadius: 6,
                          background: "transparent", border: `1px solid #c0392b`,
                          color: "#c0392b", fontSize: 13, cursor: "pointer", fontWeight: 600
                        }}>Remove</button>
                      </div>
                    ) : (
                      <label style={{
                        display: "block", width: "100%", padding: 16,
                        borderRadius: 8, boxSizing: "border-box",
                        background: GOLD + "11", border: `1.5px dashed ${GOLD}`,
                        color: GOLD, fontWeight: 700, fontSize: 14,
                        cursor: "pointer", textAlign: "center", marginBottom: 14
                      }}>
                        📷  Upload Day {dayNum} Photo
                        <input type="file" accept="image/*" style={{ display: "none" }}
                          onChange={(e) => handlePhotoUpload(dayNum, e)} />
                      </label>
                    )}
                    <textarea
                      value={photoLog[dayNum] || ""}
                      onChange={e => {
                        const updated = { ...photoLog, [dayNum]: e.target.value };
                        setPhotoLog(updated);
                        saveAll({ photoLog: updated });
                      }}
                      placeholder={`What do you notice on Day ${dayNum}?`}
                      style={{
                        width: "100%", minHeight: 70, background: CARD2,
                        border: `1px solid ${BORDER}`, borderRadius: 6,
                        color: "#ccc", fontSize: 13, padding: 12,
                        resize: "vertical", outline: "none", boxSizing: "border-box",
                        fontFamily: "system-ui, sans-serif", lineHeight: 1.6
                      }}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── PRODUCTS TAB ── */}
      {activeTab === "products" && (
        <div style={{ padding: 16 }}>
          <div style={{
            background: CARD, border: `1px solid ${GOLD}33`,
            borderRadius: 10, padding: 18, marginBottom: 18
          }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>
              TYPE {hairType} — WHAT TO USE
            </div>
            <div style={{ fontSize: 13, color: "#777", lineHeight: 2 }}>
              {hairType.startsWith("1") && (
                <>
                  <div>·  Ultra-lightweight water-based pomade (1A/1B)</div>
                  <div>·  Volumising mousse at root (1A/1B)</div>
                  <div>·  Matte clay for texture (1B/1C)</div>
                  <div>·  Argan oil serum + medium cream (1C)</div>
                </>
              )}
              {hairType.startsWith("2") && (
                <>
                  <div>·  Sulphate-free shampoo only</div>
                  <div>·  Sea salt spray for wave definition</div>
                  <div>·  Light curl cream applied wet</div>
                  <div>·  Microfibre towel — scrunch only, never rub</div>
                </>
              )}
              {hairType.startsWith("3") && (
                <>
                  <div>·  Moisture-rich curl cream</div>
                  <div>·  Weekly deep conditioning mask</div>
                  <div>·  LOC: leave-in → oil → cream</div>
                  <div>·  Castor oil scalp (3C)  ·  Satin pillowcase nightly</div>
                </>
              )}
            </div>
          </div>

          <div style={{ fontSize: 10, color: "#3a3a3a", fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>YOUR LOG</div>
          <textarea
            value={productLog}
            onChange={e => { setProductLog(e.target.value); saveAll({ productLog: e.target.value }); }}
            placeholder={"Keeping:\n\nDropping:\n\nTrying next:\n\nWeek notes:"}
            style={{
              width: "100%", minHeight: 230, background: CARD,
              border: `1px solid ${BORDER}`, borderRadius: 10,
              color: "#ccc", fontSize: 13, padding: 18,
              resize: "vertical", outline: "none", boxSizing: "border-box",
              fontFamily: "system-ui, sans-serif", lineHeight: 1.7
            }}
          />
        </div>
      )}

      {/* ── BARBER TAB ── */}
      {activeTab === "barber" && (
        <div style={{ padding: 16 }}>
          <div style={{
            background: CARD, border: `1px solid ${GOLD}44`,
            borderRadius: 10, padding: 20, marginBottom: 16
          }}>
            <div style={{ fontSize: 10, color: GOLD, fontWeight: 700, letterSpacing: 2, marginBottom: 14 }}>
              YOUR SCRIPT — SAY THIS WORD FOR WORD
            </div>
            <div style={{
              fontSize: 14, color: "#bbb", lineHeight: 2,
              background: CARD2, padding: 16, borderRadius: 8, fontStyle: "italic"
            }}>
              "I want a consistent style for my face shape. My face is{" "}
              <span style={{ color: GOLD, fontWeight: 700, fontStyle: "normal" }}>{faceShape}</span>.
              {" "}I have Type{" "}
              <span style={{ color: GOLD, fontWeight: 700, fontStyle: "normal" }}>{hairType}</span> hair.
              {(hairType === "1A" || hairType === "1B") && " I have fine hair — please avoid too short on top, I need length to style it."}
              {hairType === "1C" && " My hair is thick — remove weight, point-cut the ends, do not blunt-cut."}
              {hairType.startsWith("2") && " Do not use thinning shears. Work with the wave pattern, not against it."}
              {hairType.startsWith("3") && " Do not thin it or use thinning shears. Work with the curl pattern. No fades."}
              {" "}Can I show you a reference photo?"
            </div>
          </div>

          <div style={{
            background: CARD, border: `1px solid ${BORDER}`,
            borderRadius: 10, padding: 18, marginBottom: 16
          }}>
            <div style={{ fontSize: 10, color: "#444", fontWeight: 700, letterSpacing: 2, marginBottom: 16 }}>
              NEVER SAY — SAY THIS INSTEAD
            </div>
            {[
              ["Just clean it up",  "Keep the shape, tighten sides, split ends only"],
              ["Make it look good", "Show the reference photo. Their version of good isn't yours."],
              ["Take off a little", "Exactly half a centimetre from top — nothing from sides"],
              ["Same as usual",     "Only if the last cut was perfect — otherwise describe it"],
            ].map(([never, instead]) => (
              <div key={never} style={{
                display: "flex", gap: 12, marginBottom: 14,
                fontSize: 13, paddingBottom: 12,
                borderBottom: `1px solid ${BORDER}`
              }}>
                <div style={{ color: "#c0392b", minWidth: "42%", textDecoration: "line-through", opacity: 0.8 }}>
                  {never}
                </div>
                <div style={{ color: "#888" }}>{instead}</div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: 10, color: "#3a3a3a", fontWeight: 700, letterSpacing: 2, marginBottom: 12 }}>
            VISIT NOTES
          </div>
          <textarea
            value={barberNotes}
            onChange={e => { setBarberNotes(e.target.value); saveAll({ barberNotes: e.target.value }); }}
            placeholder={"Last visit:\nWhat they did:\nWhat worked:\nWhat to change:\nReference photo at:\nNext appointment:"}
            style={{
              width: "100%", minHeight: 200, background: CARD,
              border: `1px solid ${BORDER}`, borderRadius: 10,
              color: "#ccc", fontSize: 13, padding: 18,
              resize: "vertical", outline: "none", boxSizing: "border-box",
              fontFamily: "system-ui, sans-serif", lineHeight: 1.7
            }}
          />
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => uploadTargetDay && handlePhotoUpload(uploadTargetDay, e)}
      />
    </div>
  );
}