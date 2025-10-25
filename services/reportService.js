const { calculateAgeDistribution } = require("../utils/helpers");

class ReportService {
  constructor() {
    this.ageGroups = {
      "<20": "< 20",
      "20-40": "20 to 40",
      "40-60": "40 to 60",
      ">60": "> 60",
    };
  }

  generateAgeDistributionReport(users) {
    if (!users || users.length === 0) {
      console.log("📊 No users found for age distribution report");
      return;
    }

    const distribution = calculateAgeDistribution(users);

    console.log("\n\nAGE DISTRIBUTION REPORT");
    console.log("========================");
    console.log("Age-Group       % Distribution");
    console.log("------------------------");

    for (const [group, percentage] of Object.entries(distribution)) {
      const groupLabel = this.ageGroups[group];
      console.log(`${groupLabel.padEnd(15)} ${percentage}%`);
    }

    console.log("========================");
    console.log(`Total Users: ${users.length}`);
    console.log("========================\n");

    return distribution;
  }

  generateUploadSummary(uploadResult) {
    const {
      totalProcessed,
      validRecords,
      invalidRecords,
      insertedRecords,
      failedInsertions,
      processingTime,
    } = uploadResult;

    console.log("\nUPLOAD SUMMARY");
    console.log("================");
    console.log(`Total Records Processed: ${totalProcessed}`);
    console.log(`Valid Records: ${validRecords}`);
    console.log(`Invalid Records: ${invalidRecords}`);
    console.log(`Successfully Inserted: ${insertedRecords}`);
    console.log(`Failed Insertions: ${failedInsertions}`);
    console.log(`Processing Time: ${processingTime}ms`);
    console.log(
      `Success Rate: ${((insertedRecords / totalProcessed) * 100).toFixed(2)}%`
    );
    console.log("================\n");
  }
}

module.exports = new ReportService();
