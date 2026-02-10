
import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import { AuthView, User, Project, DocumentRecord } from './types';
import { ChatInterface } from './components/ChatInterface';
import { analyzeDocument } from './services/geminiService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authView, setAuthView] = useState<AuthView>(AuthView.LOGIN);
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<Partial<DocumentRecord> | null>(null);

  // Authentication Logic Mock
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupPass, setSignupPass] = useState('');

  // Project Creation Logic
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectNum, setNewProjectNum] = useState('');
  const [newNamingConv, setNewNamingConv] = useState('PROJ-DISC-TYPE-SEQ-REV');
  const [newNumRules, setNewNumRules] = useState('Sequential numbering based on discipline code.');
  const [showProjectModal, setShowProjectModal] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('dc_user');
    const savedProjects = localStorage.getItem('dc_projects');
    const savedDocs = localStorage.getItem('dc_documents');

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedProjects) setProjects(JSON.parse(savedProjects));
    if (savedDocs) setDocuments(JSON.parse(savedDocs));
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem('dc_user', JSON.stringify(user));
    else localStorage.removeItem('dc_user');
  }, [user]);

  useEffect(() => {
    localStorage.setItem('dc_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('dc_documents', JSON.stringify(documents));
  }, [documents]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPass) return;
    setUser({ id: 'u1', email: loginEmail, name: loginEmail.split('@')[0] });
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupEmail || !signupName || !signupPass) return;
    setUser({ id: 'u1', email: signupEmail, name: signupName });
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentProject(null);
  };

  const createProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName || !newProjectNum) return;
    
    const newProject: Project = {
      id: Date.now().toString(),
      name: newProjectName,
      projectNumber: newProjectNum,
      namingConvention: newNamingConv,
      numberingConvention: newNumRules,
      createdAt: new Date().toISOString()
    };
    
    setProjects(prev => [...prev, newProject]);
    setCurrentProject(newProject);
    setNewProjectName('');
    setNewProjectNum('');
    setNewNamingConv('PROJ-DISC-TYPE-SEQ-REV');
    setNewNumRules('Sequential numbering based on discipline code.');
    setShowProjectModal(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentProject) return;

    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF document.');
      return;
    }

    setIsScanning(true);
    setScanResult(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const result = await analyzeDocument(base64, {
        naming: currentProject.namingConvention,
        numbering: currentProject.numberingConvention
      }, file.type);
      
      if (result) {
        setScanResult(result);
      }
      setIsScanning(false);
    };
    reader.readAsDataURL(file);
  };

  const saveScannedDocument = () => {
    if (!scanResult || !currentProject) return;

    const newDoc: DocumentRecord = {
      id: Date.now().toString(),
      projectId: currentProject.id,
      docNumber: scanResult.docNumber || 'N/A',
      drawingNumber: scanResult.drawingNumber || 'N/A',
      revision: scanResult.revision || 'N/A',
      lastIssued: scanResult.lastIssued || 'N/A',
      title: scanResult.title || 'Untitled Document'
    };

    setDocuments(prev => [...prev, newDoc]);
    setScanResult(null);
  };

  if (!user) {
    return (
      <Layout user={null} onLogout={handleLogout}>
        <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
          <div className="glass-card scanline-effect p-8 rounded-2xl shadow-2xl shadow-black/30 w-full max-w-md border border-white/10">
            <div className="text-xs uppercase tracking-[0.35em] text-slate-500 text-center mb-3">
              Secure Access
            </div>
            <h1 className="text-3xl font-black text-slate-100 mb-6 text-center uppercase tracking-tight">
              {authView === AuthView.LOGIN ? 'Welcome Back' : 'Create Account'}
            </h1>
            
            {authView === AuthView.LOGIN ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                  <input 
                    type="email" 
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="w-full border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950 text-slate-100" 
                    placeholder="name@company.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                  <input 
                    type="password" 
                    value={loginPass}
                    onChange={e => setLoginPass(e.target.value)}
                    className="w-full border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950 text-slate-100" 
                    placeholder="••••••••"
                  />
                </div>
                <button type="submit" className="w-full bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2 rounded-lg transition-colors">
                  Sign In
                </button>
                <p className="text-center text-sm text-slate-400 mt-4">
                  Don't have an account? <button type="button" onClick={() => setAuthView(AuthView.SIGNUP)} className="text-brand-400 font-medium">Sign Up</button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                  <input 
                    type="text" 
                    value={signupName}
                    onChange={e => setSignupName(e.target.value)}
                    className="w-full border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950 text-slate-100" 
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                  <input 
                    type="email" 
                    value={signupEmail}
                    onChange={e => setSignupEmail(e.target.value)}
                    className="w-full border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950 text-slate-100" 
                    placeholder="name@company.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                  <input 
                    type="password" 
                    value={signupPass}
                    onChange={e => setSignupPass(e.target.value)}
                    className="w-full border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950 text-slate-100" 
                    placeholder="••••••••"
                  />
                </div>
                <button type="submit" className="w-full bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2 rounded-lg transition-colors">
                  Create Account
                </button>
                <p className="text-center text-sm text-slate-400 mt-4">
                  Already have an account? <button type="button" onClick={() => setAuthView(AuthView.LOGIN)} className="text-brand-400 font-medium">Sign In</button>
                </p>
              </form>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sidebar / Left Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Project Selection */}
          <div className="glass-card scanline-effect p-6 rounded-2xl shadow-xl shadow-black/20 border border-white/10">
            <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center">
              <svg className="w-5 h-5 mr-2 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Project Hub
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 text-left">Active Project</label>
                <select 
                  className="w-full border border-white/10 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none bg-dark-950/70 text-slate-100"
                  value={currentProject?.id || ''}
                  onChange={(e) => {
                    const p = projects.find(p => p.id === e.target.value);
                    setCurrentProject(p || null);
                  }}
                >
                  <option value="">-- Choose a Project --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.projectNumber} - {p.name}</option>
                  ))}
                </select>
              </div>

              <button 
                onClick={() => setShowProjectModal(true)}
                className="w-full flex items-center justify-center space-x-2 border-2 border-dashed border-white/15 hover:border-brand-400 hover:text-brand-300 rounded-lg py-3 text-sm font-medium text-slate-400 transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>New Project</span>
              </button>
            </div>

            {currentProject && (
              <div className="mt-6 pt-6 border-t border-white/10 space-y-4">
                <div className="bg-brand-500/10 rounded-lg p-4 border border-brand-500/30 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                  <div className="text-xs font-bold text-brand-300 uppercase mb-1">Current Focus</div>
                  <div className="text-lg font-bold text-slate-100">{currentProject.name}</div>
                  <div className="text-sm text-slate-400">{currentProject.projectNumber}</div>
                </div>
                
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-400 uppercase">Naming Standard</div>
                  <div className="bg-white/5 p-3 rounded border border-white/10 text-xs font-mono break-all text-slate-200">
                    {currentProject.namingConvention}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-400 uppercase">Numbering Rules</div>
                  <div className="text-xs text-slate-300 bg-white/5 p-2 border border-white/10 rounded leading-relaxed italic">
                    {currentProject.numberingConvention}
                  </div>
                </div>
              </div>
            )}
          </div>

          <ChatInterface activeProject={currentProject} />
        </div>

        {/* Main Workspace / Right Column */}
        <div className="lg:col-span-8 space-y-6">
          {!currentProject ? (
            <div className="glass-card scanline-effect p-12 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-center">
              <div className="bg-white/5 p-4 rounded-full mb-4">
                <svg className="w-12 h-12 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-100">No Project Selected</h3>
              <p className="text-slate-400 mt-2 max-w-xs">Select or create a project to start managing documents under specific naming standards.</p>
              <button 
                onClick={() => setShowProjectModal(true)}
                className="mt-6 bg-brand-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-brand-500 transition-colors shadow-[0_0_18px_rgba(99,102,241,0.35)]"
              >
                Create Project
              </button>
            </div>
          ) : (
            <>
              {/* Document Scanning & Upload */}
              <div className="glass-card scanline-effect p-6 rounded-2xl shadow-xl shadow-black/20 border border-white/10">
                <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Scan & Review New Document
                </h2>
                
                <div className="overlay-scan border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center bg-white/5 transition-colors hover:bg-brand-500/10">
                  <div className="animate-scanline" />
                  <input 
                    type="file" 
                    id="doc-upload"
                    accept="application/pdf"
                    className="hidden" 
                    onChange={handleFileUpload}
                  />
                  <label htmlFor="doc-upload" className="cursor-pointer flex flex-col items-center">
                    <div className="bg-dark-900/70 p-4 rounded-full shadow-sm border border-white/10 mb-4">
                      <svg className="w-8 h-8 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <span className="font-semibold text-slate-200 text-center">Upload Project Document (PDF)</span>
                    <span className="text-xs text-slate-400 mt-1">Validating against project naming conventions...</span>
                  </label>
                </div>

                {isScanning && (
                  <div className="mt-4 p-4 bg-brand-500/10 border border-brand-500/20 rounded-lg flex items-center space-x-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-brand-400 border-t-transparent"></div>
                    <span className="text-sm font-medium text-brand-200">AI is reviewing the PDF for metadata...</span>
                  </div>
                )}

                {scanResult && (
                  <div className="mt-6 glass-card rounded-xl overflow-hidden shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center">
                      <h3 className="font-bold flex items-center">
                        <svg className="w-5 h-5 mr-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Review Extracted Details
                      </h3>
                      <button onClick={() => setScanResult(null)} className="text-slate-400 hover:text-white">&times;</button>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Document Title</label>
                        <input 
                          className="bg-dark-950/70 w-full border border-white/10 rounded px-2 py-1 text-sm focus:outline-none focus:border-brand-500"
                          value={scanResult.title}
                          onChange={e => setScanResult({...scanResult, title: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Document Number</label>
                        <input 
                          className="bg-dark-950/70 w-full border border-white/10 rounded px-2 py-1 text-sm font-mono focus:outline-none focus:border-brand-500"
                          value={scanResult.docNumber}
                          onChange={e => setScanResult({...scanResult, docNumber: e.target.value})}
                        />
                        <p className="text-[9px] text-slate-500 mt-1">Expected: {currentProject.namingConvention}</p>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Drawing Number</label>
                        <input 
                          className="bg-dark-950/70 w-full border border-white/10 rounded px-2 py-1 text-sm focus:outline-none focus:border-brand-500"
                          value={scanResult.drawingNumber}
                          onChange={e => setScanResult({...scanResult, drawingNumber: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Revision</label>
                          <input 
                            className="bg-dark-950/70 w-full border border-white/10 rounded px-2 py-1 text-sm focus:outline-none focus:border-brand-500 text-center"
                            value={scanResult.revision}
                            onChange={e => setScanResult({...scanResult, revision: e.target.value})}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Last Issued</label>
                          <input 
                            className="bg-dark-950/70 w-full border border-white/10 rounded px-2 py-1 text-sm focus:outline-none focus:border-brand-500 text-center"
                            value={scanResult.lastIssued}
                            onChange={e => setScanResult({...scanResult, lastIssued: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="bg-white/5 px-6 py-3 flex justify-end">
                      <button 
                        onClick={saveScannedDocument}
                        className="bg-brand-600 hover:bg-brand-500 text-white font-bold py-2 px-6 rounded-lg text-sm transition-colors shadow-[0_0_18px_rgba(99,102,241,0.35)]"
                      >
                        Accept & Add to Register
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Document List */}
              <div className="glass-card scanline-effect rounded-2xl shadow-xl shadow-black/20 border border-white/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                  <h2 className="text-lg font-bold text-slate-100">Master Document Register</h2>
                  <div className="text-sm text-slate-400 font-medium">
                    {documents.filter(d => d.projectId === currentProject.id).length} Records
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-white/5 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-3">Doc Number</th>
                        <th className="px-6 py-3">Title</th>
                        <th className="px-6 py-3 text-center">Rev</th>
                        <th className="px-6 py-3">Last Issued</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-sm">
                      {documents.filter(d => d.projectId === currentProject.id).length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                            No documents logged for this project yet.
                          </td>
                        </tr>
                      ) : (
                        documents.filter(d => d.projectId === currentProject.id).map(doc => (
                          <tr key={doc.id} className="hover:bg-white/5 transition-colors">
                            <td className="px-6 py-4 font-mono font-medium text-brand-300">{doc.docNumber}</td>
                            <td className="px-6 py-4 font-medium text-slate-100">{doc.title}</td>
                            <td className="px-6 py-4 text-center">
                              <span className="bg-white/10 text-slate-200 px-2 py-0.5 rounded font-bold">{doc.revision}</span>
                            </td>
                            <td className="px-6 py-4 text-slate-400">{doc.lastIssued}</td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-200 border border-emerald-500/30">
                                Controlled
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Project Creation Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card scanline-effect rounded-2xl shadow-2xl w-full max-w-lg border border-white/10 overflow-hidden animate-in zoom-in-95 duration-200 my-8">
            <div className="p-6 md:p-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-100">New Project Definition</h2>
                  <p className="text-slate-400 text-sm">Set up your project identification and standards.</p>
                </div>
                <button onClick={() => setShowProjectModal(false)} className="text-slate-500 hover:text-slate-300 text-2xl leading-none">&times;</button>
              </div>
              
              <form onSubmit={createProject} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Project Code/No.</label>
                    <input 
                      type="text" 
                      value={newProjectNum}
                      onChange={e => setNewProjectNum(e.target.value)}
                      className="w-full border border-white/10 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950/70 text-slate-100" 
                      placeholder="e.g., P-2024-01"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Project Name</label>
                    <input 
                      type="text" 
                      value={newProjectName}
                      onChange={e => setNewProjectName(e.target.value)}
                      className="w-full border border-white/10 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950/70 text-slate-100" 
                      placeholder="Downtown Redevelopment"
                      required
                    />
                  </div>
                </div>

                <div className="bg-white/5 p-6 rounded-xl border border-white/10 space-y-4">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Standards & Conventions
                  </h3>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Naming Format (Pattern)</label>
                    <input 
                      type="text" 
                      value={newNamingConv}
                      onChange={e => setNewNamingConv(e.target.value)}
                      className="w-full border border-white/10 rounded-lg px-4 py-2 text-sm font-mono focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950/70 text-slate-100" 
                      placeholder="e.g., PROJ-TYPE-DISC-SEQ"
                      required
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Define the alphanumeric hierarchy for all project documents.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Numbering Rules & Logic</label>
                    <textarea 
                      value={newNumRules}
                      onChange={e => setNewNumRules(e.target.value)}
                      rows={3}
                      className="w-full border border-white/10 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none bg-dark-950/70 text-slate-100" 
                      placeholder="Describe how sequences are allocated..."
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowProjectModal(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-slate-200 font-semibold py-3 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 bg-brand-600 hover:bg-brand-500 text-white font-semibold py-3 rounded-lg shadow-lg shadow-brand-900/30 transition-all active:scale-95"
                  >
                    Initialize Project
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
