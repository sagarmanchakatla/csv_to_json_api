const fs = require("fs");
const { createNestedObject, mergeNestedObjects } = require("../utils/helpers");

class CSVParser {
  async parseCSV(filePath) {
    return new Promise((resolve, reject) => {
      try {
        console.log(`Reading CSV file: ${filePath}`);

        const fileContent = fs.readFileSync(filePath, "utf8");
        const lines = fileContent
          .split("\n")
          .filter((line) => line.trim() !== "");

        if (lines.length < 2) {
          throw new Error(
            "CSV file must contain at least header row and one data row"
          );
        }

        // Get the Headers (lines[0] is the column headers)
        const headers = this.parseLine(lines[0]);
        console.log(`Found ${headers.length} columns:`, headers);

        // Parse data rows
        const records = [];
        let skippedRows = 0;

        for (let i = 1; i < lines.length; i++) {
          try {
            const record = this.parseRecord(lines[i], headers, i + 1);
            if (record) {
              records.push(record);
            }
          } catch (error) {
            console.warn(`⚠️ Skipping row ${i + 1}: ${error.message}`);
            skippedRows++;
          }
        }

        console.log(
          `Successfully parsed ${records.length} records, skipped ${skippedRows} rows`
        );
        resolve(records);
      } catch (error) {
        reject(new Error(`CSV parsing failed: ${error.message}`));
      }
    });
  }

  parseLine(line) {
    const values = [];
    let current = "";
    let inQuotes = false;
    let quoteChar = "";

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if ((char === '"' || char === "'") && !inQuotes) {
        inQuotes = true;
        quoteChar = char;
      } else if (char === quoteChar && inQuotes && nextChar === ",") {
        inQuotes = false;
        quoteChar = "";
      } else if (
        char === quoteChar &&
        inQuotes &&
        (nextChar === "\r" || nextChar === "\n" || i === line.length - 1)
      ) {
        inQuotes = false;
        quoteChar = "";
      } else if (char === "," && !inQuotes) {
        values.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }

    values.push(current.trim());
    return values;
  }

  parseRecord(line, headers, lineNumber) {
    const values = this.parseLine(line); // Get the values for that record

    if (values.length !== headers.length) {
      throw new Error(
        `Column count mismatch. Expected ${headers.length}, got ${values.length}`
      );
    }

    let record = {};

    for (let i = 0; i < headers.length; i++) {
      const header = headers[i].trim();
      const value = values[i].trim();

      if (value === "") continue;

      // If nested properties with dot notation exists
      if (header.includes(".")) {
        const keys = header.split(".");
        const nestedObj = createNestedObject(keys, value);
        record = mergeNestedObjects(record, nestedObj);
      } else {
        record[header] = value;
      }
    }

    return record;
  }
}

module.exports = new CSVParser();
