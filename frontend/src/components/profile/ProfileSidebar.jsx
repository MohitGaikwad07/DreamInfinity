import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { FiGithub, FiLinkedin, FiGlobe } from 'react-icons/fi';
import { updateProfileDetails } from '../../redux/slices/profileSlice.js';
import toast from 'react-hot-toast';

export const ProfileSidebar = ({ profile, isPublic = false }) => {
  const dispatch = useDispatch();
  const [editingSocial, setEditingSocial] = useState(false);

  // Social fields
  const [linkedin, setLinkedin] = useState(profile?.socialLinks?.linkedin || '');
  const [github, setGithub] = useState(profile?.socialLinks?.github || '');
  const [portfolioWebsite, setPortfolioWebsite] = useState(profile?.socialLinks?.portfolioWebsite || '');

  const handleSaveSocials = async (e) => {
    e.preventDefault();
    try {
      const result = await dispatch(updateProfileDetails({
        socialLinks: { linkedin, github, portfolioWebsite }
      }));
      if (updateProfileDetails.fulfilled.match(result)) {
        toast.success('Social links updated.');
        setEditingSocial(false);
      } else {
        toast.error('Failed to update social links.');
      }
    } catch (err) {
      toast.error('An error occurred.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Social Links Panel */}
      <div className="glass-card rounded-3xl p-5 hover-action-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-extrabold text-violet-200 uppercase tracking-widest">Connect</h2>
          {!isPublic && (
            <button 
              onClick={() => setEditingSocial(true)} 
              className="text-violet-300 hover:text-white text-xs font-semibold no-print"
            >
              Configure
            </button>
          )}
        </div>

        <div className="space-y-3.5">
          {github ? (
            <a href={github.startsWith('http') ? github : `https://${github}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-violet-100/80 hover:text-white transition text-xs md:text-sm">
              <FiGithub className="text-base text-violet-300" />
              <span className="truncate">GitHub Profile</span>
            </a>
          ) : (
            <span className="flex items-center gap-3 text-violet-100/40 text-xs">
              <FiGithub className="text-base" /> GitHub not linked
            </span>
          )}

          {linkedin ? (
            <a href={linkedin.startsWith('http') ? linkedin : `https://${linkedin}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-violet-100/80 hover:text-white transition text-xs md:text-sm">
              <FiLinkedin className="text-base text-violet-300" />
              <span className="truncate">LinkedIn Profile</span>
            </a>
          ) : (
            <span className="flex items-center gap-3 text-violet-100/40 text-xs">
              <FiLinkedin className="text-base" /> LinkedIn not linked
            </span>
          )}

          {portfolioWebsite ? (
            <a href={portfolioWebsite.startsWith('http') ? portfolioWebsite : `https://${portfolioWebsite}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-violet-100/80 hover:text-white transition text-xs md:text-sm">
              <FiGlobe className="text-base text-violet-300" />
              <span className="truncate">Portfolio Web</span>
            </a>
          ) : (
            <span className="flex items-center gap-3 text-violet-100/40 text-xs">
              <FiGlobe className="text-base" /> Website not linked
            </span>
          )}
        </div>
      </div>

      {/* Edit Social Modal */}
      {editingSocial && (
        <div className="community-modal no-print">
          <form onSubmit={handleSaveSocials} className="space-y-4">
            <h2 className="text-lg font-bold text-violet-100">Configure Portfolio Connections</h2>
            
            <label className="block text-xs text-violet-100/70">
              GitHub Profile Link
              <input 
                type="text" 
                value={github} 
                onChange={(e) => setGithub(e.target.value)} 
                placeholder="github.com/yourusername" 
                className="field mt-1" 
              />
            </label>

            <label className="block text-xs text-violet-100/70">
              LinkedIn Profile Link
              <input 
                type="text" 
                value={linkedin} 
                onChange={(e) => setLinkedin(e.target.value)} 
                placeholder="linkedin.com/in/yourusername" 
                className="field mt-1" 
              />
            </label>

            <label className="block text-xs text-violet-100/70">
              Portfolio / Website Link
              <input 
                type="text" 
                value={portfolioWebsite} 
                onChange={(e) => setPortfolioWebsite(e.target.value)} 
                placeholder="www.yourportfolio.com" 
                className="field mt-1" 
              />
            </label>

            <div className="flex gap-2 justify-end pt-2">
              <button 
                type="button" 
                onClick={() => setEditingSocial(false)} 
                className="secondary-button !py-2 !px-4 !text-xs"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="primary-button !w-auto !py-2 !px-5 !text-xs"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
