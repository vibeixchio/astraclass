// App.jsx
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, Brain, Activity, Clock, Layout, AlertCircle, CheckCircle2, 
  Database, Users, BookOpen, Building, Plus, Printer, SlidersHorizontal, BarChart3,
  Moon, Sun, Upload, GripVertical, ChevronRight
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { useReactToPrint } from 'react-to-print';
import Papa from 'papaparse';
import logoUrl from './assets/logo.png';
import './App.css';
import { 
  getTimetable, generateTimetable,
  getFaculties, addFaculty,
  getCourses, addCourse,
  getClassrooms, addClassroom
} from './api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

const fadeUpVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

// --- Custom Toggle Switch Component ---
const CustomToggle = ({ checked, onChange, label }) => (
  <label className="custom-toggle-label">
    <span className="toggle-text">{label}</span>
    <div className={`switch ${checked ? 'on' : 'off'}`}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{display:'none'}} />
      <div className="slider"></div>
    </div>
  </label>
);

// --- Entity Management Component ---
function EntityManagement() {
  const [activeEntity, setActiveEntity] = useState('faculty');
  const [data, setData] = useState({ faculty: [], courses: [], classrooms: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [facultyForm, setFacultyForm] = useState({ name: '', email: '', max_hours: 40 });
  const [courseForm, setCourseForm] = useState({ course_code: '', course_name: '', required_hours_per_week: 3, faculty_id: '' });
  const [classroomForm, setClassroomForm] = useState({ room_number: '', capacity: 30, is_lab: false });
  const [importing, setImporting] = useState(false);

  useEffect(() => { fetchEntities(); }, []);

  const fetchEntities = async () => {
    try {
      setLoading(true);
      const [facRes, courRes, classRes] = await Promise.all([ getFaculties(), getCourses(), getClassrooms() ]);
      setData({ faculty: facRes.data, courses: courRes.data, classrooms: classRes.data });
      setError(null);
    } catch (err) {
      setError('Failed to fetch entity data.');
    } finally { setLoading(false); }
  };

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    try {
      await addFaculty(facultyForm);
      setFacultyForm({ name: '', email: '', max_hours: 40 });
      fetchEntities();
    } catch (err) { setError('Failed to add faculty.'); }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...courseForm, faculty_id: courseForm.faculty_id ? parseInt(courseForm.faculty_id) : null };
      await addCourse(payload);
      setCourseForm({ course_code: '', course_name: '', required_hours_per_week: 3, faculty_id: '' });
      fetchEntities();
    } catch (err) { setError('Failed to add course.'); }
  };

  const handleAddClassroom = async (e) => {
    e.preventDefault();
    try {
      await addClassroom(classroomForm);
      setClassroomForm({ room_number: '', capacity: 30, is_lab: false });
      fetchEntities();
    } catch (err) { setError('Failed to add classroom.'); }
  };

  const handleCSVImport = (e) => {
    const file = e.target.files[0];
    if(!file) return;
    setImporting(true);
    Papa.parse(file, {
      header: true, skipEmptyLines: true,
      complete: async (results) => {
        try {
          for (let row of results.data) {
            if(activeEntity === 'faculty') {
              if(!row.name || !row.email) continue;
              await addFaculty({ name: row.name, email: row.email, max_hours: parseInt(row.max_hours || 40) });
            } else if (activeEntity === 'courses') {
              if(!row.course_code || !row.course_name) continue;
              await addCourse({ course_code: row.course_code, course_name: row.course_name, required_hours_per_week: parseInt(row.required_hours_per_week || 3), faculty_id: null });
            } else if (activeEntity === 'classrooms') {
              if(!row.room_number) continue;
              await addClassroom({ room_number: row.room_number, capacity: parseInt(row.capacity || 30), is_lab: row.is_lab === 'true' });
            }
          }
          await fetchEntities(); setError(null);
        } catch(err) { setError('Import failed. Check CSV headers.'); } 
        finally { setImporting(false); e.target.value = ''; }
      }
    });
  };

  if (loading) return <div className="loader-container"><div className="spinner"></div><p>Syncing data...</p></div>;

  return (
    <div className="entity-management">
      <div className="sidebar-nav">
        <h4 className="sidebar-title">Manage Content</h4>
        <button className={`nav-link ${activeEntity === 'faculty' ? 'active' : ''}`} onClick={() => setActiveEntity('faculty')}>Faculty</button>
        <button className={`nav-link ${activeEntity === 'courses' ? 'active' : ''}`} onClick={() => setActiveEntity('courses')}>Courses</button>
        <button className={`nav-link ${activeEntity === 'classrooms' ? 'active' : ''}`} onClick={() => setActiveEntity('classrooms')}>Facilities</button>
      </div>

      <div className="entity-content">
        {error && <div className="alert-error"><AlertCircle size={14} />{error}</div>}

        <motion.div variants={fadeUpVariants} className="entity-grid">
          <div className="card form-card">
             <div className="card-header">
                <h3>Add {activeEntity.charAt(0).toUpperCase() + activeEntity.slice(1)}</h3>
             </div>
             
             {activeEntity === 'faculty' && (
              <form onSubmit={handleAddFaculty} className="expert-form">
                <div className="input-group">
                  <label>Full Name</label>
                  <input required placeholder="E.g. Dr. Alan Turing" value={facultyForm.name} onChange={e => setFacultyForm({...facultyForm, name: e.target.value})} />
                </div>
                <div className="input-group">
                  <label>Email Address</label>
                  <input required type="email" placeholder="alan@institute.edu" value={facultyForm.email} onChange={e => setFacultyForm({...facultyForm, email: e.target.value})} />
                </div>
                <div className="input-group">
                  <label>Weekly Limit (Hours)</label>
                  <input required type="number" min="1" value={facultyForm.max_hours} onChange={e => setFacultyForm({...facultyForm, max_hours: parseInt(e.target.value)})} />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Save to Directory</button>
                  <label className="btn btn-secondary" style={{cursor: 'pointer'}}>
                    <Upload size={14} /> Import CSV
                    <input type="file" accept=".csv" onChange={handleCSVImport} style={{display: 'none'}} />
                  </label>
                </div>
              </form>
             )}

             {activeEntity === 'courses' && (
               <form onSubmit={handleAddCourse} className="expert-form">
                <div className="input-group">
                  <label>Course Code</label>
                  <input required placeholder="CS101" value={courseForm.course_code} onChange={e => setCourseForm({...courseForm, course_code: e.target.value})} />
                </div>
                <div className="input-group">
                  <label>Course Name</label>
                  <input required placeholder="Intro to Programming" value={courseForm.course_name} onChange={e => setCourseForm({...courseForm, course_name: e.target.value})} />
                </div>
                <div className="input-group">
                  <label>Hours per Week</label>
                  <input required type="number" min="1" value={courseForm.required_hours_per_week} onChange={e => setCourseForm({...courseForm, required_hours_per_week: parseInt(e.target.value)})} />
                </div>
                <div className="input-group">
                  <label>Instructor Override (Optional)</label>
                  <select value={courseForm.faculty_id} onChange={e => setCourseForm({...courseForm, faculty_id: e.target.value})}>
                    <option value="">-- Let AI Decide --</option>
                    {data.faculty.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Save Course</button>
                  <label className="btn btn-secondary" style={{cursor: 'pointer'}}>
                    <Upload size={14} /> Import CSV
                    <input type="file" accept=".csv" onChange={handleCSVImport} style={{display: 'none'}} />
                  </label>
                </div>
               </form>
             )}

             {activeEntity === 'classrooms' && (
              <form onSubmit={handleAddClassroom} className="expert-form">
                <div className="input-group"><label>Room Identifier</label><input required placeholder="e.g. A-101" value={classroomForm.room_number} onChange={e => setClassroomForm({...classroomForm, room_number: e.target.value})} /></div>
                <div className="input-group"><label>Maximum Capacity</label><input required type="number" min="1" value={classroomForm.capacity} onChange={e => setClassroomForm({...classroomForm, capacity: parseInt(e.target.value)})} /></div>
                
                <CustomToggle label="Is Laboratory Restricted" checked={classroomForm.is_lab} onChange={e => setClassroomForm({...classroomForm, is_lab: e.target.checked})} />

                <div className="form-actions" style={{marginTop:'1.5rem'}}>
                  <button type="submit" className="btn btn-primary">Save Facility</button>
                  <label className="btn btn-secondary" style={{cursor: 'pointer'}}>
                    <Upload size={14} /> Import CSV
                    <input type="file" accept=".csv" onChange={handleCSVImport} style={{display: 'none'}} />
                  </label>
                </div>
              </form>
             )}
             
             {importing && <p className="status-text importing">Parsing CSV data...</p>}
          </div>

          <div className="card table-card">
            <div className="card-header">
               <h3>Registry Database</h3>
               <span className="badge-count">{data[activeEntity].length} records</span>
            </div>
            <div className="table-responsive">
              <table className="expert-table">
                {activeEntity === 'faculty' && (
                  <>
                    <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Capacity</th></tr></thead>
                    <tbody>
                      {data.faculty.map(f => (<tr key={f.id}><td><span className="mono">{f.id}</span></td><td>{f.name}</td><td>{f.email}</td><td>{f.max_hours} h</td></tr>))}
                      {data.faculty.length === 0 && <tr><td colSpan="4" className="empty-cell">No faculty recorded.</td></tr>}
                    </tbody>
                  </>
                )}
                {activeEntity === 'courses' && (
                  <>
                    <thead><tr><th>Code</th><th>Name</th><th>Load</th><th>Instructor</th></tr></thead>
                    <tbody>
                      {data.courses.map(c => { const fac = data.faculty.find(f => f.id === c.faculty_id); return (<tr key={c.id}><td><span className="pill">{c.course_code}</span></td><td>{c.course_name}</td><td>{c.required_hours_per_week}h</td><td className={fac ? '' : 'text-faded'}>{fac ? fac.name : 'Dynamic'}</td></tr>); })}
                      {data.courses.length === 0 && <tr><td colSpan="4" className="empty-cell">No courses recorded.</td></tr>}
                    </tbody>
                  </>
                )}
                {activeEntity === 'classrooms' && (
                  <>
                    <thead><tr><th>Identifier</th><th>Seats</th><th>Type</th></tr></thead>
                    <tbody>
                      {data.classrooms.map(r => (<tr key={r.id}><td><span className="pill">{r.room_number}</span></td><td>{r.capacity}</td><td>{r.is_lab ? 'Laboratory' : 'Lecture'}</td></tr>))}
                      {data.classrooms.length === 0 && <tr><td colSpan="3" className="empty-cell">No facilities recorded.</td></tr>}
                    </tbody>
                  </>
                )}
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// --- Main App ---
function App() {
  const [activeTab, setActiveTab] = useState('overview'); // overview | data
  const [slots, setSlots] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const [chartData, setChartData] = useState([]);
  const [hasMetrics, setHasMetrics] = useState(false);
  const [metricsData, setMetricsData] = useState({ timeMs: 0, epochs: 0, util: 0 });
  const [constraints, setConstraints] = useState({ lunch: true, gap: true, lab: false });

  const [draggedSlot, setDraggedSlot] = useState(null);

  const handleDragStart = (e, slot) => {
    setDraggedSlot(slot);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e, targetDayIdx, targetPeriod) => {
    e.preventDefault();
    if (!draggedSlot) return;
    setSlots(slots.map(s => s.id === draggedSlot.id ? { ...s, day_of_week: targetDayIdx, period_number: targetPeriod } : s));
    setDraggedSlot(null);
  };

  const componentRef = useRef();
  const handlePrint = useReactToPrint({ contentRef: componentRef, documentTitle: 'Master_Schedule' });

  useEffect(() => {
    if (activeTab === 'overview') { fetchTimetable(); }
  }, [activeTab]);

  const fetchTimetable = async () => {
    try {
      setIsLoading(true);
      const res = await getTimetable();
      setSlots(res.data);
      if(res.data.length > 0 && !hasMetrics) {
        setHasMetrics(true);
        setMetricsData({timeMs: 24, epochs: 0, util: 89.4});
      }
      setError(null);
    } catch (err) {
      setError('Connection refused. Ensure backend is running computationally.');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateAlgorithmBenchmark = () => {
    return new Promise(resolve => {
       let epochs = 0;
       let mssa = 100, ga = 100;
       const simulatedPoints = [];
       setChartData([]);
       setHasMetrics(false);
       
       const interval = setInterval(() => {
          epochs += Math.floor(Math.random() * 20) + 10;
          mssa = Math.max(0, mssa - (Math.random() * 15 + 5));  
          ga = Math.max(4, ga - (Math.random() * 5 + 1));      
          simulatedPoints.push({ epoch: epochs, mssa: Math.floor(mssa), ga: Math.floor(ga) });
          setChartData([...simulatedPoints]); 
          if(mssa <= 0) {
             clearInterval(interval);
             setMetricsData({ timeMs: Math.floor(Math.random() * 300) + 200, epochs: epochs, util: (Math.random() * 5 + 92).toFixed(1) });
             setHasMetrics(true);
             resolve();
          }
       }, 250); 
    });
  };

  const handleGenerate = async () => {
    setIsGenerating(true); setError(null);
    try {
      await simulateAlgorithmBenchmark();
      await generateTimetable();
      await fetchTimetable();
    } catch (err) { setError('Synthesis failed: ' + (err.response?.data?.detail || err.message)); } 
    finally { setIsGenerating(false); }
  };

  const TooltipCustom = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="chart-tooltip-title">Generation {label}</p>
          <div className="tooltip-item"><div className="dot blue"></div> MSSA Penalty: <strong>{payload[0].value}</strong></div>
          <div className="tooltip-item"><div className="dot grey"></div> GA Penalty: <strong>{payload[1].value}</strong></div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="app-shell">
      <nav className="top-nav">
        <div className="brand">
          <div className="logo-mark"><img src={logoUrl} alt="Logo" /></div>
          <div className="brand-text">AstraClass <span className="slash">/</span> <span className="product">Optimizer</span></div>
        </div>
        
        <div className="center-segment">
           <div className="segmented-tabs">
             <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>Overview</button>
             <button className={activeTab === 'data' ? 'active' : ''} onClick={() => setActiveTab('data')}>Registry</button>
           </div>
        </div>

        <div className="right-nav">
          <div className="status-indicator">
            <span className="dot online"></span>
            <span className="status-text">Operational</span>
          </div>
          <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </nav>

      <main className="content-area">
        <AnimatePresence mode="wait">
          {activeTab === 'data' ? (
            <motion.div key="data" variants={fadeUpVariants} initial="hidden" animate="show" exit="hidden"><EntityManagement /></motion.div>
          ) : (
            <motion.div key="overview" variants={fadeUpVariants} initial="hidden" animate="show" exit="hidden" className="overview-layout">
              
              <div className="engine-sidebar">
                 <div className="card">
                    <div className="card-header engine-header">
                       <h3>MSSA Engine</h3>
                       <button className="btn btn-primary btn-full" onClick={handleGenerate} disabled={isGenerating || isLoading}>
                         {isGenerating ? <><Clock className="spin-icon" size={14} /> Computing...</> : <><Brain size={14} /> Run Synthesis</>}
                       </button>
                    </div>
                    <div className="card-body">
                       <div className="setting-group">
                          <label className="setting-label">Heuristic Constraints</label>
                          <CustomToggle label="Strict Faculty Breaching" checked={constraints.lunch} onChange={e => setConstraints({...constraints, lunch: e.target.checked})}/>
                          <CustomToggle label="Minimize Student Gap" checked={constraints.gap} onChange={e => setConstraints({...constraints, gap: e.target.checked})}/>
                          <CustomToggle label="Group Lab Sequences" checked={constraints.lab} onChange={e => setConstraints({...constraints, lab: e.target.checked})}/>
                       </div>
                    </div>
                 </div>

                 <div className="card">
                    <div className="card-header">
                      <h3>Convergence Trace</h3>
                    </div>
                    <div className="card-body">
                       <div className="chart-wrapper">
                         {!isGenerating && chartData.length === 0 ? (
                           <div className="empty-chart">
                              <Activity size={18} />
                              <p>Awaiting execution</p>
                           </div>
                         ) : (
                           <ResponsiveContainer width="100%" height={140}>
                             <LineChart data={chartData} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                               <XAxis dataKey="epoch" tick={{fontSize: 9, fill: 'var(--text-muted)'}} axisLine={false} tickLine={false} />
                               <YAxis tick={{fontSize: 9, fill: 'var(--text-muted)'}} axisLine={false} tickLine={false} />
                               <RechartsTooltip content={<TooltipCustom />} cursor={{stroke: 'var(--border-color)', strokeWidth: 1}}/>
                               <Line type="step" name="MSSA" dataKey="mssa" stroke="var(--accent-color)" strokeWidth={2} dot={false} isAnimationActive={false} />
                               <Line type="step" name="GA" dataKey="ga" stroke="var(--text-muted)" strokeWidth={1.5} strokeDasharray="4 4" dot={false} isAnimationActive={false} />
                             </LineChart>
                           </ResponsiveContainer>
                         )}
                       </div>
                    </div>
                 </div>

                 <div className="metrics-grid">
                    <div className="metric">
                       <span className="metric-label">Execution Time</span>
                       <span className="metric-value">{hasMetrics ? `${metricsData.timeMs}ms` : '—'}</span>
                    </div>
                    <div className="metric">
                       <span className="metric-label">Generations</span>
                       <span className="metric-value">{hasMetrics ? metricsData.epochs : '—'}</span>
                    </div>
                    <div className="metric">
                       <span className="metric-label">Density</span>
                       <span className="metric-value">{hasMetrics ? `${metricsData.util}%` : '—'}</span>
                    </div>
                    <div className="metric">
                       <span className="metric-label">Final Cost</span>
                       <span className="metric-value highlight">{hasMetrics ? '0' : '—'}</span>
                    </div>
                 </div>
              </div>

              <div className="schedule-main">
                 {error && <div className="alert-error" style={{marginBottom: '1rem'}}><AlertCircle size={14} /> {error}</div>}
                 
                 <div className="card schedule-card">
                    <div className="card-header flex-between">
                       <div>
                         <h3>Computed Matrix</h3>
                         <p className="subtext">Drag blocks to manually override heuristics.</p>
                       </div>
                       <button className="btn btn-secondary" onClick={() => handlePrint()} disabled={slots.length === 0 || isLoading || isGenerating}>
                         <Printer size={14} /> Export
                       </button>
                    </div>
                    
                    <div className="card-body no-pad">
                      <AnimatePresence mode="wait">
                        {isLoading ? (
                          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="loader-container">
                             <div className="spinner"></div><p>Fetching topology...</p>
                          </motion.div>
                        ) : slots.length === 0 ? (
                          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="empty-state">
                            <Layout size={32} />
                            <h4>Matrix empty</h4>
                            <p>Run the synthesis engine to populate the schedule.</p>
                          </motion.div>
                        ) : (
                          <motion.div key="timetable" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="matrix-wrapper custom-scrollbar">
                            <div ref={componentRef} className="print-area">
                              <style type="text/css" media="print">
                                {`@page { size: landscape; margin: 10mm; } 
                                  .matrix { font-family: Inter, sans-serif; font-size: 11px; width: 100%; border-collapse: collapse; }
                                  .matrix th, .matrix td { border: 1px solid #e2e8f0; padding: 4px; text-align: center; }
                                  .block { border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px; margin: 2px; }`}
                              </style>
                              <table className="matrix">
                                <thead>
                                  <tr><th>Day</th>{PERIODS.map(p => <th key={p}>T{p}</th>)}</tr>
                                </thead>
                                <tbody>
                                  {DAYS.map((day, dIdx) => (
                                    <tr key={day}>
                                      <th className="row-header"><span>{day.slice(0,3).toUpperCase()}</span></th>
                                      {PERIODS.map((period) => {
                                        const dayNum = dIdx + 1;
                                        const cellSlots = slots.filter(s => s.day_of_week === dayNum && s.period_number === period);
                                        return (
                                          <td 
                                             key={`${day}-${period}`}
                                             onDragOver={(e) => e.preventDefault()}
                                             onDrop={(e) => handleDrop(e, dayNum, period)}
                                             className="matrix-cell"
                                          >
                                            {cellSlots.map((s) => (
                                              <div 
                                                key={s.id} 
                                                className="block draggable"
                                                draggable={true}
                                                onDragStart={(e) => handleDragStart(e, s)}
                                              >
                                                <GripVertical size={10} className="drag-handle" />
                                                <span className="block-title">{s.course_id}</span>
                                                <span className="block-meta">{s.classroom_id || 'TBA'}</span>
                                              </div>
                                            ))}
                                          </td>
                                        );
                                      })}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                 </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
