const fs = require("fs");
const { supabase } = require("../config/db");
const csvParser = require("../services/csvParser");
const dataTransformer = require("../services/dataTransformer");
const reportService = require("../services/reportService");
const { chunkArray } = require("../utils/helpers");
const { asyncHandler } = require("../middleware/errorHandler");

class UploadController {
  constructor() {
    this.batchSize = 500; // Database batch insert size
  }
  processCSV = asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No CSV file uploaded",
      });
    }

    const startTime = Date.now();
    const filePath = req.file.path;

    try {
      console.log(`Starting CSV processing: ${filePath}`);

      // Step 1: Parse CSV
      const parsedRecords = await csvParser.parseCSV(filePath);

      // Step 2: Transform data
      const { validRecords, invalidRecords } =
        dataTransformer.transformRecords(parsedRecords);

      if (validRecords.length === 0) {
        throw new Error("No valid records found in CSV file");
      }

      // Step 3: Insert into database
      const insertResult = await this.batchInsertUsers(validRecords);

      // Step 4: Generate reports
      const ageDistribution =
        reportService.generateAgeDistributionReport(validRecords);

      const processingTime = Date.now() - startTime;

      const uploadResult = {
        totalProcessed: parsedRecords.length,
        validRecords: validRecords.length,
        invalidRecords: invalidRecords.length,
        insertedRecords: insertResult.insertedCount,
        failedInsertions: insertResult.failedCount,
        processingTime,
        ageDistribution,
      };

      reportService.generateUploadSummary(uploadResult);

      // Step 5: Clean up uploaded file
      this.cleanupFile(filePath);

      // Step 6: Send response
      res.status(200).json({
        success: true,
        message: "CSV file processed successfully",
        data: {
          file: req.file.filename,
          ...uploadResult,
          invalidRecords: invalidRecords.map((ir) => ({
            lineNumber: ir.lineNumber,
            errors: ir.errors,
          })),
          parsedRecords: parsedRecords[0],
        },
      });
    } catch (error) {
      // Clean up file on error
      this.cleanupFile(filePath);
      throw error;
    }
  });

  async batchInsertUsers(users) {
    console.log(`Inserting ${users.length} users into database...`);

    const batches = chunkArray(users, this.batchSize);
    let insertedCount = 0;
    let failedCount = 0;
    const errors = [];

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];

      try {
        const { data, error } = await supabase
          .from("users")
          .insert(batch)
          .select();

        if (error) {
          throw error;
        }

        insertedCount += batch.length;
        console.log(
          `Batch ${i + 1}/${batches.length} inserted successfully (${
            batch.length
          } records)`
        );
      } catch (error) {
        failedCount += batch.length;
        errors.push({
          batch: i + 1,
          error: error.message,
        });
        console.error(`Failed to insert batch ${i + 1}:`, error.message);
      }
    }

    return {
      insertedCount,
      failedCount,
      errors: errors.length > 0 ? errors : null,
    };
  }

  cleanupFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`Cleaned up file: ${filePath}`);
      }
    } catch (error) {
      console.warn(`Could not clean up file ${filePath}:`, error.message);
    }
  }

  getStats = asyncHandler(async (req, res) => {
    const { data: users, error } = await supabase.from("users").select("*");

    if (error) {
      throw error;
    }

    const ageDistribution = reportService.generateAgeDistributionReport(users);

    res.status(200).json({
      success: true,
      data: {
        total_users: users.length,
        age_distribution: ageDistribution,
      },
    });
  });
}

module.exports = new UploadController();
