import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { companyService } from '../../services/companyService.js';
import { FiPlus, FiEdit2, FiTrash2, FiFileText, FiBriefcase, FiX, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const AdminCompanyPage = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);

  // Company Form state
  const [companyModal, setCompanyModal] = useState(null); // 'create' or 'edit'
  const [companyForm, setCompanyForm] = useState({
    name: '',
    overview: '',
    eligibility: '',
    averagePackage: '',
    preparationWeeks: 4,
    hiringProcess: '',
    rounds: '',
    topics: '',
  });

  // Question Form state
  const [questionModal, setQuestionModal] = useState(null); // 'create' or 'edit'
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    text: '',
    category: 'technical',
    difficulty: 'easy',
    tags: '',
  });

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await companyService.list();
      setCompanies(res.companies || res || []);
    } catch (err) {
      toast.error('Failed to load companies.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleOpenCompanyModal = (type, company = null) => {
    setCompanyModal(type);
    if (type === 'edit' && company) {
      setCompanyForm({
        name: company.name,
        overview: company.overview || '',
        eligibility: company.eligibility || '',
        averagePackage: company.averagePackage || '',
        preparationWeeks: company.preparationWeeks || 4,
        hiringProcess: company.hiringProcess?.join(', ') || '',
        rounds: company.rounds?.join(', ') || '',
        topics: company.topics?.join(', ') || '',
      });
    } else {
      setCompanyForm({
        name: '',
        overview: '',
        eligibility: '',
        averagePackage: '',
        preparationWeeks: 4,
        hiringProcess: '',
        rounds: '',
        topics: '',
      });
    }
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...companyForm,
      hiringProcess: companyForm.hiringProcess.split(',').map(s => s.trim()).filter(Boolean),
      rounds: companyForm.rounds.split(',').map(s => s.trim()).filter(Boolean),
      topics: companyForm.topics.split(',').map(s => s.trim()).filter(Boolean),
    };

    try {
      let res;
      if (companyModal === 'create') {
        res = await adminService.createCompany(payload);
        toast.success('Company created successfully.');
      } else {
        res = await adminService.updateCompany(selectedCompany._id, payload);
        toast.success('Company updated successfully.');
      }
      setCompanyModal(null);
      fetchCompanies();
      setSelectedCompany(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save company.');
    }
  };

  const handleDeleteCompany = async (id) => {
    if (!window.confirm('Delete this company? This will remove all prep questions and roadmaps associated with it.')) {
      return;
    }
    try {
      await adminService.deleteCompany(id);
      toast.success('Company deleted successfully.');
      fetchCompanies();
      setSelectedCompany(null);
    } catch (err) {
      toast.error('Failed to delete company.');
    }
  };

  // Questions Handlers
  const handleOpenQuestionModal = (type, question = null) => {
    setQuestionModal(type);
    if (type === 'edit' && question) {
      setEditingQuestion(question);
      setQuestionForm({
        text: question.text,
        category: question.category || 'technical',
        difficulty: question.difficulty || 'easy',
        tags: question.tags?.join(', ') || '',
      });
    } else {
      setEditingQuestion(null);
      setQuestionForm({
        text: '',
        category: 'technical',
        difficulty: 'easy',
        tags: '',
      });
    }
  };

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...questionForm,
      tags: questionForm.tags.split(',').map(s => s.trim()).filter(Boolean),
    };

    try {
      if (questionModal === 'create') {
        await adminService.addQuestion(selectedCompany._id, payload);
        toast.success('Question added successfully.');
      } else {
        await adminService.updateQuestion(selectedCompany._id, editingQuestion._id, payload);
        toast.success('Question updated successfully.');
      }
      setQuestionModal(null);
      
      // Refresh details of the selected company
      const updated = await companyService.details(selectedCompany.slug);
      setSelectedCompany(updated.company || updated);
      fetchCompanies();
    } catch (err) {
      toast.error(err.message || 'Failed to save question.');
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) {
      return;
    }
    try {
      await adminService.deleteQuestion(selectedCompany._id, qId);
      toast.success('Question deleted successfully.');
      const updated = await companyService.details(selectedCompany.slug);
      setSelectedCompany(updated.company || updated);
      fetchCompanies();
    } catch (err) {
      toast.error('Failed to delete question.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Company Preparation Panel
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Build readiness criteria, roadmaps, and questions for company prep.
          </p>
        </div>
        <button
          onClick={() => handleOpenCompanyModal('create')}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-violet-600/15"
        >
          <FiPlus size={16} /> Add Company
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Company List Panel */}
        <div className="lg:col-span-1 bg-white/2 border border-white/6 rounded-2xl p-4 shadow-xl space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 px-2">Companies</h3>
          
          {loading ? (
            <div className="space-y-2.5 animate-pulse">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-white/5 rounded-xl" />
              ))}
            </div>
          ) : companies.length === 0 ? (
            <div className="text-slate-500 text-center py-6 text-sm">No companies registered.</div>
          ) : (
            <div className="space-y-2">
              {companies.map((company) => (
                <div 
                  key={company._id}
                  onClick={() => setSelectedCompany(company)}
                  className={`p-4 rounded-xl border transition cursor-pointer text-left ${
                    selectedCompany?._id === company._id
                      ? 'bg-violet-600/10 border-violet-500 text-white shadow-inner'
                      : 'bg-[#151224]/50 border-white/6 text-slate-300 hover:bg-white/4 hover:text-white'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-sm">{company.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{company.averagePackage || 'Salary not disclosed'}</p>
                    </div>
                    <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded font-bold border border-white/8">
                      {company.questions?.length || 0} Qs
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Company Details & Questions Panel */}
        <div className="lg:col-span-2">
          {selectedCompany ? (
            <div className="bg-white/2 border border-white/6 rounded-2xl p-6 shadow-xl space-y-6">
              {/* Company Info Header */}
              <div className="flex justify-between items-start border-b border-white/8 pb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedCompany.name}</h2>
                  <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">{selectedCompany.overview}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenCompanyModal('edit', selectedCompany)}
                    className="p-2 text-violet-400 hover:text-white hover:bg-violet-500/15 rounded-lg border border-transparent hover:border-violet-500/20 transition"
                    title="Edit Company Details"
                  >
                    <FiEdit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteCompany(selectedCompany._id)}
                    className="p-2 text-rose-400 hover:text-white hover:bg-rose-500/15 rounded-lg border border-transparent hover:border-rose-500/20 transition"
                    title="Delete Company"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Company Metadata Details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white/2 p-4 rounded-xl border border-white/6 text-xs text-left">
                <div>
                  <span className="text-slate-500 font-bold block">SALARY PACKAGE</span>
                  <span className="text-slate-200 font-semibold block mt-1">{selectedCompany.averagePackage || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block">PREPARATION TIMELINE</span>
                  <span className="text-slate-200 font-semibold block mt-1">{selectedCompany.preparationWeeks || 4} Weeks</span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block">ELIGIBILITY REQUIREMENT</span>
                  <span className="text-slate-200 font-semibold block mt-1 truncate" title={selectedCompany.eligibility}>{selectedCompany.eligibility || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold block">INTERVIEW ROUNDS</span>
                  <span className="text-slate-200 font-semibold block mt-1 truncate" title={selectedCompany.rounds?.join(', ')}>{selectedCompany.rounds?.join(', ') || 'N/A'}</span>
                </div>
              </div>

              {/* Questions Moderation */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-200">Question Bank</h3>
                  <button
                    onClick={() => handleOpenQuestionModal('create')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-bold transition"
                  >
                    <FiPlus size={14} /> Add Question
                  </button>
                </div>

                <div className="divide-y divide-white/4">
                  {selectedCompany.questions?.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">No questions loaded for this company database yet.</p>
                  ) : (
                    selectedCompany.questions?.map((q) => (
                      <div key={q._id} className="py-4 flex justify-between items-start gap-4 text-left">
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <p className="text-sm text-slate-200 font-medium break-words leading-relaxed">{q.text}</p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              q.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              q.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}>
                              {q.difficulty}
                            </span>
                            <span className="text-[10px] bg-white/5 border border-white/8 px-2 py-0.5 rounded font-bold text-slate-400">
                              {q.category}
                            </span>
                            {q.tags?.map((t, idx) => (
                              <span key={idx} className="text-[10px] bg-violet-500/5 text-violet-300 px-2 py-0.5 rounded">
                                #{t}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button
                            onClick={() => handleOpenQuestionModal('edit', q)}
                            className="p-1.5 text-slate-400 hover:text-white rounded transition"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(q._id)}
                            className="p-1.5 text-rose-400 hover:text-rose-300 rounded transition"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/2 border border-white/6 rounded-2xl p-12 text-center text-slate-500 shadow-xl flex flex-col items-center justify-center h-full min-h-[300px]">
              <FiBriefcase size={40} className="text-slate-600 mb-3" />
              <p className="text-sm font-semibold">Select a company from the left panel to manage details or modify interview questions.</p>
            </div>
          )}
        </div>
      </div>

      {/* Company Modal */}
      {companyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-[#120f1f] border border-white/12 rounded-2xl shadow-2xl p-6 relative my-8">
            <button
              onClick={() => setCompanyModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-white/4 rounded-lg transition"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">
              {companyModal === 'create' ? 'Add New Company' : 'Modify Company Details'}
            </h3>
            <p className="text-xs text-slate-500 mb-6">Enter prep roadmaps and meta settings.</p>

            <form onSubmit={handleCompanySubmit} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Company Name</span>
                <input
                  type="text"
                  required
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Overview Summary</span>
                <textarea
                  rows="3"
                  required
                  value={companyForm.overview}
                  onChange={(e) => setCompanyForm({ ...companyForm, overview: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500 resize-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Avg Package (e.g. 12 LPA)</span>
                  <input
                    type="text"
                    value={companyForm.averagePackage}
                    onChange={(e) => setCompanyForm({ ...companyForm, averagePackage: e.target.value })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Preparation Weeks</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={companyForm.preparationWeeks}
                    onChange={(e) => setCompanyForm({ ...companyForm, preparationWeeks: parseInt(e.target.value) || 4 })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>

                <label className="block space-y-1.5 col-span-1">
                  <span className="text-xs font-medium text-slate-300">Eligibility Requirement</span>
                  <input
                    type="text"
                    value={companyForm.eligibility}
                    onChange={(e) => setCompanyForm({ ...companyForm, eligibility: e.target.value })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Interview Process Steps (comma-separated, e.g. Resume Shortlisting, Online Test, Technical Interview)</span>
                <input
                  type="text"
                  value={companyForm.hiringProcess}
                  onChange={(e) => setCompanyForm({ ...companyForm, hiringProcess: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  placeholder="Step 1, Step 2, Step 3"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Rounds List (comma-separated, e.g. Coding Round, System Design Round, HR Round)</span>
                <input
                  type="text"
                  value={companyForm.rounds}
                  onChange={(e) => setCompanyForm({ ...companyForm, rounds: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  placeholder="Round 1, Round 2"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Target Preparation Topics (comma-separated, e.g. Data Structures, Arrays, Dynamic Programming)</span>
                <input
                  type="text"
                  value={companyForm.topics}
                  onChange={(e) => setCompanyForm({ ...companyForm, topics: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  placeholder="Topic A, Topic B"
                />
              </label>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/8">
                <button
                  type="button"
                  onClick={() => setCompanyModal(null)}
                  className="px-4 py-2.5 bg-[#1e1a30] text-slate-300 hover:text-white rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition"
                >
                  Save Company
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Question Modal */}
      {questionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#120f1f] border border-white/12 rounded-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => setQuestionModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-white/4 rounded-lg transition"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">
              {questionModal === 'create' ? 'Add Prep Question' : 'Edit Question Details'}
            </h3>
            <p className="text-xs text-slate-500 mb-6">Modify questions bank for {selectedCompany.name}.</p>

            <form onSubmit={handleQuestionSubmit} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Question Content Text</span>
                <textarea
                  rows="3"
                  required
                  value={questionForm.text}
                  onChange={(e) => setQuestionForm({ ...questionForm, text: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500 resize-none"
                  placeholder="Explain standard algorithms or solve issues..."
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Category</span>
                  <select
                    value={questionForm.category}
                    onChange={(e) => setQuestionForm({ ...questionForm, category: e.target.value })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  >
                    <option value="technical">Technical</option>
                    <option value="coding">Coding</option>
                    <option value="behavioral">Behavioral</option>
                    <option value="hr">HR</option>
                    <option value="system_design">System Design</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Difficulty</span>
                  <select
                    value={questionForm.difficulty}
                    onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Search Tags (comma-separated, e.g. Arrays, Graph, BFS)</span>
                <input
                  type="text"
                  value={questionForm.tags}
                  onChange={(e) => setQuestionForm({ ...questionForm, tags: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  placeholder="Tag 1, Tag 2"
                />
              </label>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/8">
                <button
                  type="button"
                  onClick={() => setQuestionModal(null)}
                  className="px-4 py-2.5 bg-[#1e1a30] text-slate-300 hover:text-white rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
