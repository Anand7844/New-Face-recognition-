import { useState, useEffect, useRef } from "react";

const STUDENTS = [
  { id: "S001", name: "Aarav Sharma", roll: "CS-101", dept: "Computer Science", photo: "AS" },
  { id: "S002", name: "Priya Mehta", roll: "CS-102", dept: "Computer Science", photo: "PM" },
  { id: "S003", name: "Rohan Verma", roll: "EC-201", dept: "Electronics", photo: "RV" },
  { id: "S004", name: "Sneha Gupta", roll: "ME-301", dept: "Mechanical", photo: "SG" },
  { id: "S005", name: "Vikram Singh", roll: "CS-103", dept: "Computer Science", photo: "VS" },
  { id: "S006", name: "Ananya Das", roll: "EC-202", dept: "Electronics", photo: "AD" },
];

const COLORS = ["#00f5a0", "#00d9f5", "#f500d0", "#f5a000", "#7b00f5", "#f50000"];

const today = new Date().toISOString().split("T")[0];

function generateInitialAttendance() {
  const dates = [];
  for (let i = 6; i >= 1; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  const records = {};
  dates.forEach(date => {
    records[date] = {};
    STUDENTS.forEach(s => {
      records[date][s.id] = Math.random() > 0.25 ? "present" : "absent";
    });
  });
  records[today] = {};
  return records;
}

function ScanAnimation({ scanning, detected, studentName }) {
  return (
    <div style={{
      position: "relative", width: "100%", height: "320px",
      background: "#050a0e", borderRadius: "16px", overflow: "hidden",
      border: "1px solid #0d2233", display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      {/* Grid overlay */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "linear-gradient(rgba(0,245,160,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,160,0.04) 1px, transparent 1px)",
        backgroundSize: "32px 32px"
      }} />

      {/* Camera frame */}
      <div style={{ position: "relative", width: "200px", height: "200px" }}>
        {/* Corner brackets */}
        {[
          { top: 0, left: 0, borderTop: "3px solid #00f5a0", borderLeft: "3px solid #00f5a0" },
          { top: 0, right: 0, borderTop: "3px solid #00f5a0", borderRight: "3px solid #00f5a0" },
          { bottom: 0, left: 0, borderBottom: "3px solid #00f5a0", borderLeft: "3px solid #00f5a0" },
          { bottom: 0, right: 0, borderBottom: "3px solid #00f5a0", borderRight: "3px solid #00f5a0" },
        ].map((style, i) => (
          <div key={i} style={{ position: "absolute", width: "24px", height: "24px", ...style }} />
        ))}

        {/* Face placeholder */}
        <div style={{
          position: "absolute", inset: "20px",
          borderRadius: "50%",
          background: detected ? "rgba(0,245,160,0.12)" : "rgba(255,255,255,0.04)",
          border: detected ? "2px solid rgba(0,245,160,0.6)" : "2px solid rgba(255,255,255,0.08)",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.4s ease",
          boxShadow: detected ? "0 0 40px rgba(0,245,160,0.2)" : "none"
        }}>
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
            <circle cx="30" cy="22" r="14" fill={detected ? "rgba(0,245,160,0.3)" : "rgba(255,255,255,0.1)"} />
            <path d="M8 52c0-12 10-20 22-20s22 8 22 20" stroke={detected ? "#00f5a0" : "rgba(255,255,255,0.2)"} strokeWidth="2" fill="none" />
            {detected && (
              <>
                <circle cx="23" cy="20" r="2.5" fill="#00f5a0" />
                <circle cx="37" cy="20" r="2.5" fill="#00f5a0" />
                <path d="M23 28 Q30 34 37 28" stroke="#00f5a0" strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            )}
          </svg>
        </div>

        {/* Scan line */}
        {scanning && !detected && (
          <div style={{
            position: "absolute", left: "20px", right: "20px", height: "2px",
            background: "linear-gradient(90deg, transparent, #00f5a0, transparent)",
            animation: "scanLine 1.5s ease-in-out infinite",
            boxShadow: "0 0 8px rgba(0,245,160,0.8)"
          }} />
        )}

        {/* Detection points */}
        {detected && [
          { top: "30%", left: "28%" }, { top: "30%", right: "28%" },
          { top: "45%", left: "35%" }, { top: "55%", left: "42%" },
          { top: "55%", right: "42%" }
        ].map((pos, i) => (
          <div key={i} style={{
            position: "absolute", width: "5px", height: "5px",
            borderRadius: "50%", background: "#00f5a0",
            boxShadow: "0 0 6px #00f5a0",
            animation: "pulse 1.5s ease-in-out infinite",
            animationDelay: `${i * 0.1}s`,
            ...pos
          }} />
        ))}
      </div>

      {/* Status text */}
      <div style={{
        position: "absolute", bottom: "20px", left: 0, right: 0,
        textAlign: "center", fontFamily: "'Space Mono', monospace", fontSize: "12px",
        letterSpacing: "2px"
      }}>
        {detected ? (
          <span style={{ color: "#00f5a0" }}>✓ IDENTITY CONFIRMED — {studentName?.toUpperCase()}</span>
        ) : scanning ? (
          <span style={{ color: "rgba(0,245,160,0.5)", animation: "blink 1s step-end infinite" }}>
            SCANNING...
          </span>
        ) : (
          <span style={{ color: "rgba(255,255,255,0.2)" }}>CAMERA STANDBY</span>
        )}
      </div>

      <style>{`
        @keyframes scanLine { 0%,100% { top: 20px; opacity:0 } 10%,90% { opacity:1 } 50% { top: 160px; } }
        @keyframes pulse { 0%,100% { opacity:0.5; transform: scale(1) } 50% { opacity:1; transform: scale(1.4) } }
        @keyframes blink { 0%,100% { opacity:1 } 50% { opacity:0.3 } }
      `}</style>
    </div>
  );
}

function StatCard({ label, value, color, icon }) {
  return (
    <div style={{
      background: "#080f14", border: `1px solid ${color}22`,
      borderRadius: "12px", padding: "20px",
      borderLeft: `3px solid ${color}`,
      display: "flex", flexDirection: "column", gap: "6px"
    }}>
      <div style={{ fontSize: "22px" }}>{icon}</div>
      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "28px", color, fontWeight: "bold" }}>{value}</div>
      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", color: "rgba(255,255,255,0.4)", letterSpacing: "1px", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

export default function AttendanceSystem() {
  const [tab, setTab] = useState("scan");
  const [attendance, setAttendance] = useState(generateInitialAttendance);
  const [scanning, setScanning] = useState(false);
  const [detected, setDetected] = useState(null);
  const [scanLog, setScanLog] = useState([]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [notification, setNotification] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const timerRef = useRef(null);

  const todayAttendance = attendance[today] || {};

  const presentToday = Object.values(todayAttendance).filter(v => v === "present").length;
  const absentToday = STUDENTS.length - presentToday;

  function showNotif(msg, type = "success") {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  }

  function startScan() {
    if (scanning) return;
    setScanning(true);
    setDetected(null);

    const unmarked = STUDENTS.filter(s => !todayAttendance[s.id]);
    if (unmarked.length === 0) {
      setTimeout(() => {
        setScanning(false);
        showNotif("All students already marked for today!", "info");
      }, 1500);
      return;
    }

    const student = unmarked[Math.floor(Math.random() * unmarked.length)];

    timerRef.current = setTimeout(() => {
      setDetected(student);
      setTimeout(() => {
        setAttendance(prev => ({
          ...prev,
          [today]: { ...prev[today], [student.id]: "present" }
        }));
        setScanLog(prev => [
          { student, time: new Date().toLocaleTimeString(), status: "present" },
          ...prev.slice(0, 9)
        ]);
        showNotif(`${student.name} marked Present ✓`);
        setScanning(false);
        setTimeout(() => setDetected(null), 1500);
      }, 1200);
    }, 2200);
  }

  function markManual(studentId, status) {
    setAttendance(prev => ({
      ...prev,
      [selectedDate]: { ...(prev[selectedDate] || {}), [studentId]: status }
    }));
    showNotif(`Attendance updated`);
  }

  function getStudentRate(studentId) {
    const dates = Object.keys(attendance).filter(d => attendance[d][studentId]);
    if (dates.length === 0) return 0;
    const present = dates.filter(d => attendance[d][studentId] === "present").length;
    return Math.round((present / dates.length) * 100);
  }

  const tabs = [
    { id: "scan", label: "Face Scan" },
    { id: "records", label: "Records" },
    { id: "students", label: "Students" },
    { id: "analytics", label: "Analytics" },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: "#030710", color: "#e8f4f8",
      fontFamily: "'DM Sans', sans-serif",
      backgroundImage: "radial-gradient(ellipse at 20% 0%, rgba(0,245,160,0.06) 0%, transparent 50%), radial-gradient(ellipse at 80% 100%, rgba(0,217,245,0.05) 0%, transparent 50%)"
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&family=Bebas+Neue&display=swap" rel="stylesheet" />

      {/* Notification */}
      {notification && (
        <div style={{
          position: "fixed", top: "20px", right: "20px", zIndex: 1000,
          background: notification.type === "success" ? "rgba(0,245,160,0.15)" : "rgba(0,217,245,0.15)",
          border: `1px solid ${notification.type === "success" ? "#00f5a0" : "#00d9f5"}44`,
          borderRadius: "10px", padding: "12px 20px",
          fontFamily: "'Space Mono', monospace", fontSize: "12px",
          color: notification.type === "success" ? "#00f5a0" : "#00d9f5",
          backdropFilter: "blur(10px)",
          animation: "slideIn 0.3s ease"
        }}>
          {notification.msg}
        </div>
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateX(20px); opacity:0 } to { transform: translateX(0); opacity:1 } }
        @keyframes fadeIn { from { opacity:0; transform: translateY(8px) } to { opacity:1; transform: translateY(0) } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #030710; }
        ::-webkit-scrollbar-thumb { background: #00f5a033; border-radius: 4px; }
      `}</style>

      {/* Header */}
      <div style={{
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "16px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(3,7,16,0.8)", backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 100
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            background: "linear-gradient(135deg, #00f5a0, #00d9f5)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "18px"
          }}>👁</div>
          <div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "20px", letterSpacing: "3px", lineHeight: 1 }}>FACETRACK</div>
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", letterSpacing: "2px" }}>ATTENDANCE SYSTEM</div>
          </div>
        </div>
        <div style={{
          fontFamily: "'Space Mono', monospace", fontSize: "11px",
          color: "rgba(0,245,160,0.6)", background: "rgba(0,245,160,0.06)",
          padding: "6px 12px", borderRadius: "6px", border: "1px solid rgba(0,245,160,0.15)"
        }}>
          {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
        </div>
      </div>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "24px 16px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "28px" }}>
          <StatCard label="Total Students" value={STUDENTS.length} color="#00d9f5" icon="🎓" />
          <StatCard label="Present Today" value={presentToday} color="#00f5a0" icon="✓" />
          <StatCard label="Absent Today" value={absentToday} color="#f5a000" icon="✗" />
          <StatCard label="Attendance %" value={`${STUDENTS.length ? Math.round((presentToday / STUDENTS.length) * 100) : 0}%`} color="#7b00f5" icon="📊" />
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", gap: "4px", marginBottom: "24px",
          background: "#080f14", borderRadius: "12px", padding: "4px",
          border: "1px solid rgba(255,255,255,0.06)"
        }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: "10px", borderRadius: "9px", border: "none",
              background: tab === t.id ? "linear-gradient(135deg, rgba(0,245,160,0.15), rgba(0,217,245,0.1))" : "transparent",
              color: tab === t.id ? "#00f5a0" : "rgba(255,255,255,0.4)",
              fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: "13px",
              cursor: "pointer", transition: "all 0.2s",
              borderBottom: tab === t.id ? "2px solid #00f5a0" : "2px solid transparent"
            }}>{t.label}</button>
          ))}
        </div>

        {/* SCAN TAB */}
        {tab === "scan" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div>
                <ScanAnimation scanning={scanning} detected={detected} studentName={detected?.name} />
                <button onClick={startScan} disabled={scanning} style={{
                  width: "100%", marginTop: "14px", padding: "16px",
                  background: scanning ? "rgba(0,245,160,0.05)" : "linear-gradient(135deg, #00f5a0, #00d9f5)",
                  border: "none", borderRadius: "12px",
                  color: scanning ? "#00f5a0" : "#030710",
                  fontFamily: "'Space Mono', monospace", fontSize: "13px",
                  fontWeight: "bold", letterSpacing: "2px",
                  cursor: scanning ? "not-allowed" : "pointer",
                  transition: "all 0.3s"
                }}>
                  {scanning ? "▶ SCANNING..." : "▶ START FACE SCAN"}
                </button>
              </div>

              {/* Scan Log */}
              <div>
                <div style={{
                  fontFamily: "'Space Mono', monospace", fontSize: "11px",
                  color: "rgba(0,245,160,0.5)", letterSpacing: "2px", marginBottom: "12px"
                }}>SCAN LOG — TODAY</div>
                <div style={{
                  background: "#050a0e", borderRadius: "12px",
                  border: "1px solid #0d2233", padding: "8px",
                  height: "268px", overflowY: "auto"
                }}>
                  {scanLog.length === 0 ? (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "rgba(255,255,255,0.2)", fontSize: "13px" }}>
                      No scans yet today
                    </div>
                  ) : scanLog.map((log, i) => (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "10px 12px", borderRadius: "8px",
                      background: i === 0 ? "rgba(0,245,160,0.06)" : "transparent",
                      marginBottom: "2px", animation: i === 0 ? "fadeIn 0.4s ease" : "none"
                    }}>
                      <div style={{
                        width: "34px", height: "34px", borderRadius: "50%",
                        background: `linear-gradient(135deg, ${COLORS[STUDENTS.findIndex(s=>s.id===log.student.id) % COLORS.length]}, #030710)`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "10px", fontWeight: "bold", flexShrink: 0
                      }}>{log.student.photo}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "13px", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{log.student.name}</div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{log.student.roll}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "10px", color: "#00f5a0" }}>✓ PRESENT</div>
                        <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", fontFamily: "'Space Mono', monospace" }}>{log.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RECORDS TAB */}
        {tab === "records" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
              <label style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", letterSpacing: "1px", fontFamily: "'Space Mono', monospace" }}>DATE</label>
              <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                max={today}
                style={{
                  background: "#080f14", border: "1px solid rgba(0,245,160,0.2)",
                  borderRadius: "8px", padding: "8px 12px", color: "#00f5a0",
                  fontFamily: "'Space Mono', monospace", fontSize: "12px",
                  outline: "none"
                }} />
            </div>

            <div style={{ background: "#080f14", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
              <div style={{
                display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr",
                padding: "12px 20px",
                borderBottom: "1px solid rgba(255,255,255,0.05)",
                fontFamily: "'Space Mono', monospace", fontSize: "10px",
                color: "rgba(255,255,255,0.3)", letterSpacing: "1.5px"
              }}>
                <div>STUDENT</div><div>DEPT</div><div>ROLL</div><div>STATUS</div>
              </div>
              {STUDENTS.map((s, i) => {
                const status = (attendance[selectedDate] || {})[s.id];
                return (
                  <div key={s.id} style={{
                    display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr",
                    padding: "14px 20px", alignItems: "center",
                    borderBottom: i < STUDENTS.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                    transition: "background 0.2s"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div style={{
                        width: "32px", height: "32px", borderRadius: "50%",
                        background: `linear-gradient(135deg, ${COLORS[i % COLORS.length]}44, #080f14)`,
                        border: `1px solid ${COLORS[i % COLORS.length]}33`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "9px", fontWeight: "bold", color: COLORS[i % COLORS.length]
                      }}>{s.photo}</div>
                      <span style={{ fontSize: "13px", fontWeight: 500 }}>{s.name}</span>
                    </div>
                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>{s.dept.split(" ")[0]}</div>
                    <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "rgba(255,255,255,0.5)" }}>{s.roll}</div>
                    <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                      <button onClick={() => markManual(s.id, "present")} style={{
                        padding: "4px 10px", borderRadius: "6px", border: "1px solid",
                        borderColor: status === "present" ? "#00f5a0" : "rgba(0,245,160,0.2)",
                        background: status === "present" ? "rgba(0,245,160,0.12)" : "transparent",
                        color: status === "present" ? "#00f5a0" : "rgba(255,255,255,0.3)",
                        fontSize: "10px", fontFamily: "'Space Mono', monospace",
                        cursor: "pointer", transition: "all 0.2s"
                      }}>P</button>
                      <button onClick={() => markManual(s.id, "absent")} style={{
                        padding: "4px 10px", borderRadius: "6px", border: "1px solid",
                        borderColor: status === "absent" ? "#f5a000" : "rgba(245,160,0,0.2)",
                        background: status === "absent" ? "rgba(245,160,0,0.12)" : "transparent",
                        color: status === "absent" ? "#f5a000" : "rgba(255,255,255,0.3)",
                        fontSize: "10px", fontFamily: "'Space Mono', monospace",
                        cursor: "pointer", transition: "all 0.2s"
                      }}>A</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STUDENTS TAB */}
        {tab === "students" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}>
              {STUDENTS.map((s, i) => {
                const rate = getStudentRate(s.id);
                const todayStatus = todayAttendance[s.id];
                return (
                  <div key={s.id} onClick={() => setSelectedStudent(selectedStudent?.id === s.id ? null : s)}
                    style={{
                      background: "#080f14", borderRadius: "14px",
                      border: `1px solid ${selectedStudent?.id === s.id ? COLORS[i % COLORS.length] + "44" : "rgba(255,255,255,0.06)"}`,
                      padding: "18px", cursor: "pointer", transition: "all 0.2s",
                      transform: selectedStudent?.id === s.id ? "translateY(-2px)" : "none"
                    }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
                      <div style={{
                        width: "44px", height: "44px", borderRadius: "50%",
                        background: `linear-gradient(135deg, ${COLORS[i % COLORS.length]}, #030710)`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "13px", fontWeight: "bold",
                        boxShadow: `0 0 20px ${COLORS[i % COLORS.length]}33`
                      }}>{s.photo}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "14px" }}>{s.name}</div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>{s.roll}</div>
                      </div>
                    </div>
                    <div style={{ marginBottom: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                        <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}>Attendance Rate</span>
                        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: rate >= 75 ? "#00f5a0" : "#f5a000" }}>{rate}%</span>
                      </div>
                      <div style={{ height: "4px", background: "rgba(255,255,255,0.06)", borderRadius: "2px", overflow: "hidden" }}>
                        <div style={{
                          height: "100%", borderRadius: "2px",
                          width: `${rate}%`,
                          background: rate >= 75 ? "linear-gradient(90deg, #00f5a0, #00d9f5)" : "linear-gradient(90deg, #f5a000, #f50000)",
                          transition: "width 0.5s ease"
                        }} />
                      </div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)" }}>{s.dept}</span>
                      <span style={{
                        fontSize: "10px", padding: "3px 8px", borderRadius: "4px",
                        background: todayStatus === "present" ? "rgba(0,245,160,0.1)" : todayStatus === "absent" ? "rgba(245,160,0,0.1)" : "rgba(255,255,255,0.05)",
                        color: todayStatus === "present" ? "#00f5a0" : todayStatus === "absent" ? "#f5a000" : "rgba(255,255,255,0.3)",
                        fontFamily: "'Space Mono', monospace"
                      }}>
                        {todayStatus ? todayStatus.toUpperCase() : "NOT MARKED"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {tab === "analytics" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>

              {/* Weekly trend */}
              <div style={{ background: "#080f14", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.06)", padding: "20px" }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "rgba(0,245,160,0.5)", letterSpacing: "2px", marginBottom: "20px" }}>WEEKLY TREND</div>
                <div style={{ display: "flex", gap: "8px", alignItems: "flex-end", height: "120px" }}>
                  {Object.keys(attendance).sort().map((date, i) => {
                    const dayAttend = attendance[date];
                    const pct = STUDENTS.length ? (Object.values(dayAttend).filter(v => v === "present").length / STUDENTS.length) * 100 : 0;
                    const isToday = date === today;
                    return (
                      <div key={date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                        <div style={{ fontSize: "9px", color: isToday ? "#00f5a0" : "rgba(255,255,255,0.3)", fontFamily: "'Space Mono', monospace" }}>
                          {Math.round(pct)}%
                        </div>
                        <div style={{
                          width: "100%", borderRadius: "4px 4px 0 0",
                          height: `${Math.max(pct, 4)}%`,
                          background: isToday ? "linear-gradient(180deg, #00f5a0, #00d9f5)" : `rgba(0,245,160,${0.15 + i * 0.05})`,
                          transition: "height 0.5s ease"
                        }} />
                        <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.3)" }}>
                          {new Date(date).toLocaleDateString("en", { weekday: "short" }).slice(0, 2)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dept breakdown */}
              <div style={{ background: "#080f14", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.06)", padding: "20px" }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "rgba(0,245,160,0.5)", letterSpacing: "2px", marginBottom: "20px" }}>DEPT BREAKDOWN — TODAY</div>
                {["Computer Science", "Electronics", "Mechanical"].map((dept, di) => {
                  const deptStudents = STUDENTS.filter(s => s.dept === dept);
                  const present = deptStudents.filter(s => todayAttendance[s.id] === "present").length;
                  const pct = deptStudents.length ? Math.round((present / deptStudents.length) * 100) : 0;
                  return (
                    <div key={dept} style={{ marginBottom: "16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{dept}</span>
                        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: COLORS[di] }}>{present}/{deptStudents.length}</span>
                      </div>
                      <div style={{ height: "6px", background: "rgba(255,255,255,0.06)", borderRadius: "3px", overflow: "hidden" }}>
                        <div style={{
                          height: "100%", width: `${pct}%`, borderRadius: "3px",
                          background: `linear-gradient(90deg, ${COLORS[di]}, ${COLORS[di + 1] || COLORS[0]})`,
                          transition: "width 0.6s ease"
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Student rates */}
              <div style={{ background: "#080f14", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.06)", padding: "20px", gridColumn: "1 / -1" }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "11px", color: "rgba(0,245,160,0.5)", letterSpacing: "2px", marginBottom: "20px" }}>INDIVIDUAL ATTENDANCE RATES</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
                  {STUDENTS.map((s, i) => {
                    const rate = getStudentRate(s.id);
                    return (
                      <div key={s.id} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{
                          width: "28px", height: "28px", borderRadius: "50%",
                          background: `${COLORS[i % COLORS.length]}22`,
                          border: `1px solid ${COLORS[i % COLORS.length]}44`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "8px", color: COLORS[i % COLORS.length], fontWeight: "bold", flexShrink: 0
                        }}>{s.photo}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: "12px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
                          <div style={{ height: "3px", background: "rgba(255,255,255,0.06)", borderRadius: "2px", marginTop: "4px", overflow: "hidden" }}>
                            <div style={{
                              height: "100%", width: `${rate}%`,
                              background: rate >= 75 ? "#00f5a0" : "#f5a000", borderRadius: "2px"
                            }} />
                          </div>
                        </div>
                        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: "10px", color: rate >= 75 ? "#00f5a0" : "#f5a000", flexShrink: 0 }}>{rate}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
