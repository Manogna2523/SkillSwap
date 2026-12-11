
const User = require("../models/User");

// UPDATE USER SKILLS
const updateSkills = async (req, res) => {
  try {
    const { skillsToTeach, skillsToLearn } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user,
      {
        skillsToTeach: skillsToTeach || [],
        skillsToLearn: skillsToLearn || []
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Skills updated successfully!",
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// GET MY SKILLS
const getMySkills = async (req, res) => {
  try {
    const user = await User.findById(req.user).select(
      "name email skillsToTeach skillsToLearn"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// FIND LEARNING PARTNERS
const findPartners = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user);

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const skillsToLearn = currentUser.skillsToLearn;

    if (!skillsToLearn || skillsToLearn.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Please add skills you want to learn.",
        partners: []
      });
    }

    const partners = await User.find({
      _id: { $ne: req.user },
      skillsToTeach: {
        $in: skillsToLearn
      }
   }).select("name email skillsToTeach skillsToLearn bio profileImage createdAt");

    const matchedPartners = partners.map((partner) => ({
      ...partner.toObject(),
      matchedSkills: partner.skillsToTeach.filter(skill =>
        skillsToLearn.some(
          wanted => wanted.toLowerCase() === skill.toLowerCase()
        )
      )
    }));

    res.status(200).json({
      success: true,
      count: matchedPartners.length,
      partners: matchedPartners
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  updateSkills,
  getMySkills,
  findPartners
};