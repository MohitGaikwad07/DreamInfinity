import { User } from '../models/User.js';
import { Company } from '../models/Company.js';
import { CommunityPost, CommunityComment } from '../models/Community.js';
import { Resume } from '../models/Resume.js';
import { Interview } from '../models/Interview.js';
import { CodingSubmission } from '../models/CodingSubmission.js';
import { AppError } from '../utils/AppError.js';

// Aggregate dashboard stats
export const getDashboardOverviewStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalCompanies = await Company.countDocuments();
    const totalPosts = await CommunityPost.countDocuments();
    const totalResumes = await Resume.countDocuments();
    const totalInterviews = await Interview.countDocuments();
    const totalCodingSubmissions = await CodingSubmission.countDocuments();

    // Fetch user registrations over last 7 days for graphing
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const userRegistrationStats = await User.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fetch coding submissions overview (status breakdown)
    const submissionStats = await CodingSubmission.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Calculate Average Resume Score
    const avgResumeScoreResult = await User.aggregate([
      { $group: { _id: null, avgScore: { $avg: '$resumeScore' } } }
    ]);
    const averageResumeScore = Math.round(avgResumeScoreResult[0]?.avgScore || 0);

    // Calculate total coins and XP in circulation
    const gamificationTotals = await User.aggregate([
      { $group: { _id: null, totalCoins: { $sum: '$coins' }, totalXP: { $sum: '$xp' } } }
    ]);
    const totalCoinsCirculation = gamificationTotals[0]?.totalCoins || 0;
    const totalXPCirculation = gamificationTotals[0]?.totalXP || 0;

    // Get 5 most recent signups
    const recentSignups = await User.find()
      .select('name email role createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get 5 most recent community threads
    const recentActivity = await CommunityPost.find()
      .populate('author', 'name')
      .select('title author createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalAdmins,
        totalCompanies,
        totalPosts,
        totalResumes,
        totalInterviews,
        totalCodingSubmissions,
        userRegistrationStats,
        submissionStats,
        averageResumeScore,
        totalCoinsCirculation,
        totalXPCirculation,
        recentSignups,
        recentActivity
      },
    });
  } catch (error) {
    return next(error);
  }
};

// User management endpoints
export const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const search = req.query.search || '';
    const role = req.query.role || '';

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (role) {
      query.role = role;
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, role, coins, xp, level } = req.body;

    const user = await User.findById(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    if (name !== undefined) user.name = name;
    if (role !== undefined) user.role = role;
    if (coins !== undefined) user.coins = Number(coins);
    if (xp !== undefined) user.xp = Number(xp);
    if (level !== undefined) user.level = Number(level);

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      throw new AppError('You cannot delete your own admin account.', 400);
    }

    const user = await User.findById(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    // Clean up dependent resources gracefully
    await Resume.deleteMany({ user: id });
    await Interview.deleteMany({ user: id });
    await CodingSubmission.deleteMany({ user: id });
    await CommunityPost.deleteMany({ author: id });
    await CommunityComment.deleteMany({ author: id });

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'User and all related data deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, coins, xp, level } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new AppError('An account with this email address already exists.', 409);
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'user',
      coins: Number(coins) || 0,
      xp: Number(xp) || 0,
      level: Number(level) || 1,
      isEmailVerified: true,
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully.',
      user,
    });
  } catch (error) {
    return next(error);
  }
};

// Community Moderation
export const getAllThreads = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const status = req.query.status || '';

    const query = {};
    if (status) {
      query.status = status;
    }

    const total = await CommunityPost.countDocuments(query);
    const threads = await CommunityPost.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      success: true,
      threads,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const moderateThread = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {}; // 'approved' or 'removed'

    if (status && !['approved', 'removed'].includes(status)) {
      throw new AppError('Invalid post status.', 400);
    }

    const post = await CommunityPost.findById(id);
    if (!post) {
      throw new AppError('Thread not found.', 404);
    }

    if (status) {
      post.status = status;
      await post.save();
    } else {
      // Default behavior if delete request: remove completely
      await CommunityPost.findByIdAndDelete(id);
      await CommunityComment.deleteMany({ post: id });
      return res.status(200).json({
        success: true,
        message: 'Thread and related comments deleted permanently.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Thread status updated to ${status}.`,
      post,
    });
  } catch (error) {
    return next(error);
  }
};

// Company Management CRUD
export const createCompany = async (req, res, next) => {
  try {
    const { name, overview, hiringProcess, rounds, eligibility, averagePackage, topics, preparationWeeks } = req.body;

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existingCompany = await Company.findOne({ slug });
    if (existingCompany) {
      throw new AppError('A company with this name already exists.', 400);
    }

    const company = await Company.create({
      name,
      slug,
      overview,
      hiringProcess: hiringProcess || [],
      rounds: rounds || [],
      eligibility,
      averagePackage,
      topics: topics || [],
      preparationWeeks: Number(preparationWeeks) || 4,
      questions: [],
    });

    return res.status(201).json({
      success: true,
      message: 'Company created successfully.',
      company,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateCompany = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, overview, hiringProcess, rounds, eligibility, averagePackage, topics, preparationWeeks } = req.body;

    const company = await Company.findById(id);
    if (!company) {
      throw new AppError('Company not found.', 404);
    }

    if (name !== undefined) {
      company.name = name;
      company.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
    if (overview !== undefined) company.overview = overview;
    if (hiringProcess !== undefined) company.hiringProcess = hiringProcess;
    if (rounds !== undefined) company.rounds = rounds;
    if (eligibility !== undefined) company.eligibility = eligibility;
    if (averagePackage !== undefined) company.averagePackage = averagePackage;
    if (topics !== undefined) company.topics = topics;
    if (preparationWeeks !== undefined) company.preparationWeeks = Number(preparationWeeks);

    await company.save();

    return res.status(200).json({
      success: true,
      message: 'Company updated successfully.',
      company,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteCompany = async (req, res, next) => {
  try {
    const { id } = req.params;

    const company = await Company.findByIdAndDelete(id);
    if (!company) {
      throw new AppError('Company not found.', 404);
    }

    return res.status(200).json({
      success: true,
      message: 'Company deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

// Company Questions Management CRUD
export const addQuestionToCompany = async (req, res, next) => {
  try {
    const { id } = req.params; // Company ID
    const { text, category, difficulty, tags } = req.body;

    const company = await Company.findById(id);
    if (!company) {
      throw new AppError('Company not found.', 404);
    }

    company.questions.push({
      text,
      category,
      difficulty,
      tags: tags || [],
    });

    await company.save();

    return res.status(201).json({
      success: true,
      message: 'Question added successfully.',
      company,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateQuestion = async (req, res, next) => {
  try {
    const { companyId, questionId } = req.params;
    const { text, category, difficulty, tags } = req.body;

    const company = await Company.findById(companyId);
    if (!company) {
      throw new AppError('Company not found.', 404);
    }

    const question = company.questions.id(questionId);
    if (!question) {
      throw new AppError('Question not found.', 404);
    }

    if (text !== undefined) question.text = text;
    if (category !== undefined) question.category = category;
    if (difficulty !== undefined) question.difficulty = difficulty;
    if (tags !== undefined) question.tags = tags;

    await company.save();

    return res.status(200).json({
      success: true,
      message: 'Question updated successfully.',
      company,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteQuestion = async (req, res, next) => {
  try {
    const { companyId, questionId } = req.params;

    const company = await Company.findById(companyId);
    if (!company) {
      throw new AppError('Company not found.', 404);
    }

    const question = company.questions.id(questionId);
    if (!question) {
      throw new AppError('Question not found.', 404);
    }

    question.deleteOne();
    await company.save();

    return res.status(200).json({
      success: true,
      message: 'Question deleted successfully.',
      company,
    });
  } catch (error) {
    return next(error);
  }
};
