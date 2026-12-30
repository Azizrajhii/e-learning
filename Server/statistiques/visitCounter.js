const fs = require("fs");
const path = require("path");

const statsDir = path.join(__dirname);
const filePath = path.join(statsDir, "visit-count.json");

function readCounts() {
  if (!fs.existsSync(filePath)) {
    return {};
  }

  try {
    const data = fs.readFileSync(filePath, "utf8");
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error("Erreur lecture JSON visit-count:", error);
    return {};
  }
}

function writeCounts(counts) {
  if (!fs.existsSync(statsDir)) {
    fs.mkdirSync(statsDir, { recursive: true });
  }

  fs.writeFileSync(filePath, JSON.stringify(counts, null, 2), "utf8");
}

function incrementVisitCount() {
  const counts = readCounts();
  const today = new Date().toISOString().slice(0, 10);
  counts[today] = (counts[today] || 0) + 1;
  writeCounts(counts);
}

module.exports = {
  incrementVisitCount,
};
