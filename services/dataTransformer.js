const { validateMandatoryFields } = require("../utils/helpers");

class DataTransformer {
  constructor() {
    this.mandatoryFields = ["name.firstName", "name.lastName", "age"];
  }

  transformRecords(records) {
    const validRecords = [];
    const invalidRecords = [];

    console.log(`Transforming ${records.length} records...`);

    records.forEach((record, index) => {
      try {
        const errors = validateMandatoryFields(record);

        if (errors.length > 0) {
          invalidRecords.push({
            record,
            errors,
            lineNumber: index + 2, // +2 for header row and 0-based index
          });
          return;
        }

        // Transform record for database
        const transformedRecord = this.transformRecord(record);
        validRecords.push(transformedRecord);
      } catch (error) {
        invalidRecords.push({
          record,
          errors: [error.message],
          lineNumber: index + 2,
        });
      }
    });

    console.log(
      `Transformation complete: ${validRecords.length} valid, ${invalidRecords.length} invalid`
    );

    if (invalidRecords.length > 0) {
      console.log("Invalid records:");
      invalidRecords.forEach((invalid) => {
        console.log(
          `   Line ${invalid.lineNumber}: ${invalid.errors.join(", ")}`
        );
      });
    }

    return { validRecords, invalidRecords };
  }

  transformRecord(record) {
    const { name, age, address, ...remainingFields } = record;

    // name = firstName + lastName
    const fullName = `${name.firstName} ${name.lastName}`.trim();

    let addressJson = null;
    if (address) {
      addressJson = this.cleanObject(address);
    }

    // Handle remaining fields for additional_info
    let additionalInfo = null;
    const remainingKeys = Object.keys(remainingFields);

    if (remainingKeys.length > 0) {
      additionalInfo = this.cleanObject(remainingFields);
    }

    return {
      name: fullName,
      age: parseInt(age, 10),
      address: addressJson,
      additional_info: additionalInfo,
    };
  }

  cleanObject(obj) {
    const cleaned = {};

    for (const [key, value] of Object.entries(obj)) {
      if (value !== null && value !== undefined && value !== "") {
        cleaned[key] = value;
      }
    }

    return Object.keys(cleaned).length > 0 ? cleaned : null;
  }
}

module.exports = new DataTransformer();
