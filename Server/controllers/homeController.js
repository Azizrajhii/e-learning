const Formation = require("./../models/formationModel");
const Users = require("./../models/userModel");

// Get home page statistics
const getHomeStats = async (req, res) => {
  try {
    const [courses, users, instructorIds] = await Promise.all([
      Formation.countDocuments({ accepted: true }),
      Users.countDocuments(),
      Formation.distinct("InstructorId", { accepted: true }),
    ]);

    const instructors = instructorIds.length;

    res.json({
      courses,
      students: Math.max(users - instructors, 0),
      instructors
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { getHomeStats };
