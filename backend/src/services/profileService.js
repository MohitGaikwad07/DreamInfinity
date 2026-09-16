import { User } from '../models/User.js';
import { Resume } from '../models/Resume.js';
import { Interview } from '../models/Interview.js';
import { CommunityPost, CommunityComment } from '../models/Community.js';
import { Achievement } from '../models/Gamification.js';
import { Profile } from '../models/Profile.js';

/**
 * Capitalizes first letter of words.
 */
const slugToTitle = (slug) => slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

export const aggregateProfileActivity = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found.');

  // Fetch parallel data from remaining modules
  const [
    resumes,
    interviews,
    posts,
    comments,
    earnedAchievements
  ] = await Promise.all([
    Resume.find({ user: userId }).sort({ createdAt: -1 }),
    Interview.find({ user: userId }).sort({ createdAt: -1 }),
    CommunityPost.find({ author: userId }).sort({ createdAt: -1 }),
    CommunityComment.find({ author: userId }).sort({ createdAt: -1 }),
    Achievement.find({ user: userId })
  ]);

  // 1. Resume Metrics
  const latestResume = resumes[0] || null;
  const resumeHistory = resumes.map(r => ({
    id: r._id,
    originalFilename: r.originalFilename,
    targetRole: r.targetRole,
    atsScore: r.atsScore,
    createdAt: r.createdAt,
    fileUrl: r.fileUrl
  }));

  // 2. Interview Metrics
  const interviewCount = interviews.length;
  const completedInterviews = interviews.filter(i => i.status === 'completed');
  const avgInterviewScore = Math.round(completedInterviews.reduce((acc, curr) => acc + (curr.scores?.overall || 0), 0) / (completedInterviews.length || 1));
  const avgCommunicationScore = Math.round(completedInterviews.reduce((acc, curr) => acc + (curr.scores?.communication || 0), 0) / (completedInterviews.length || 1));
  const avgProblemSolvingScore = Math.round(completedInterviews.reduce((acc, curr) => acc + (curr.scores?.problemSolving || 0), 0) / (completedInterviews.length || 1));
  const avgTechnicalScore = Math.round(completedInterviews.reduce((acc, curr) => acc + (curr.scores?.technical || 0), 0) / (completedInterviews.length || 1));
  
  const interviewHistory = interviews.slice(0, 10).map(i => ({
    id: i._id,
    targetCompany: i.targetCompany,
    targetRole: i.targetRole,
    type: i.interviewType,
    score: i.scores?.overall || 0,
    status: i.status,
    completedAt: i.completedAt || i.startedAt
  }));

  // 4. Community Profile
  const postCount = posts.length;
  const commentCount = comments.length;
  const helpfulScore = posts.reduce((acc, curr) => acc + (curr.helpfulCount || 0) + (curr.votes || 0), 0);
  const communityRank = Math.max(1, 100 - Math.floor(helpfulScore / 5));

  // 5. Achievements & Gamification
  const badgesList = earnedAchievements.map(a => ({
    key: a.key,
    title: a.title,
    tier: a.tier,
    earnedAt: a.earnedAt
  }));

  // Compute overall profile statistics helper
  const profile = await Profile.findOne({ user: userId });
  const skillsCount = profile ? (
    (profile.skills?.programmingLanguages?.length || 0) +
    (profile.skills?.frameworks?.length || 0) +
    (profile.skills?.databases?.length || 0) +
    (profile.skills?.cloud?.length || 0) +
    (profile.skills?.devOps?.length || 0) +
    (profile.skills?.aiMl?.length || 0) +
    (profile.skills?.tools?.length || 0) +
    (profile.skills?.softSkills?.length || 0)
  ) : 0;
  
  const experienceYears = profile?.experience?.reduce((acc, exp) => {
    const start = exp.startDate ? new Date(exp.startDate) : new Date();
    const end = exp.current ? new Date() : (exp.endDate ? new Date(exp.endDate) : new Date());
    const years = (end - start) / (1000 * 60 * 60 * 24 * 365.25);
    return acc + Math.max(0, years);
  }, 0) || 0;

  // 5. Dynamic AI Skill Scores calculation
  const calculatedSkillScores = {
    frontend: profile?.skills?.frameworks?.some(s => ['react', 'vue', 'angular', 'nextjs'].includes(s.name.toLowerCase())) ? 75 : (skillsCount > 0 ? 50 : 0),
    backend: profile?.skills?.frameworks?.some(s => ['nodejs', 'express', 'django', 'spring'].includes(s.name.toLowerCase())) ? 80 : (skillsCount > 0 ? 55 : 0),
    database: profile?.skills?.databases?.length ? Math.min(95, 60 + profile.skills.databases.length * 8) : (skillsCount > 0 ? 45 : 0),
    communication: completedInterviews.length > 0 ? (avgCommunicationScore || 70) : 0,
    problemSolving: completedInterviews.length > 0 ? (avgProblemSolvingScore || 75) : 0,
  };
  
  calculatedSkillScores.overall = Math.round(
    (calculatedSkillScores.frontend +
     calculatedSkillScores.backend +
     calculatedSkillScores.database +
     calculatedSkillScores.communication +
     calculatedSkillScores.problemSolving) / 5
  );

  return {
    user: {
      name: user.name,
      email: user.email,
      xp: user.xp,
      level: user.level,
      streak: user.streak,
      longestStreak: user.longestStreak,
      coins: user.coins,
      avatar: user.avatar
    },
    latestResume: latestResume ? {
      fileUrl: latestResume.fileUrl,
      originalFilename: latestResume.originalFilename,
      atsScore: latestResume.atsScore,
      targetRole: latestResume.targetRole,
      createdAt: latestResume.createdAt
    } : null,
    resumeHistory,
    interviewHistory: {
      completedCount: completedInterviews.length,
      averageScore: avgInterviewScore || 0,
      feedback: completedInterviews.map(i => i.feedback?.suggestedImprovements || []).flat().slice(0, 5),
      recentInterviews: interviewHistory
    },
    communityProfile: {
      postCount,
      commentCount,
      helpfulScore,
      communityRank
    },
    achievements: {
      badges: badgesList,
      xp: user.xp,
      level: user.level,
      longestStreak: user.longestStreak,
      careerScore: calculatedSkillScores.overall,
      interviewReadiness: avgInterviewScore || 0
    },
    calculatedSkillScores
  };
};
