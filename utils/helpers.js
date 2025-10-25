const createNestedObject = (keys, value) => {
  const result = {};
  let current = result;

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];

    if (i === keys.length - 1) {
      current[key] = value;
    } else {
      current[key] = current[key] || {};
      current = current[key];
    }
  }

  return result;
};

const mergeNestedObjects = (obj1, obj2) => {
  const result = { ...obj1 };

  for (const key in obj2) {
    if (obj2.hasOwnProperty(key)) {
      if (
        typeof obj2[key] === "object" &&
        obj2[key] !== null &&
        !Array.isArray(obj2[key])
      ) {
        result[key] = mergeNestedObjects(result[key] || {}, obj2[key]);
      } else {
        result[key] = obj2[key];
      }
    }
  }

  return result;
};

const validateMandatoryFields = (obj) => {
  const errors = [];

  if (!obj.name?.firstName) {
    errors.push("name.firstName is required");
  }

  if (!obj.name?.lastName) {
    errors.push("name.lastName is required");
  }

  if (!obj.age || isNaN(parseInt(obj.age))) {
    errors.push("age is required and must be a number");
  }

  return errors;
};

const chunkArray = (array, chunkSize) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize));
  }
  return chunks;
};

const calculateAgeDistribution = (users) => {
  const distribution = {
    "<20": 0,
    "20-40": 0,
    "40-60": 0,
    ">60": 0,
  };

  users.forEach((user) => {
    const age = user.age;

    if (age < 20) {
      distribution["<20"]++;
    } else if (age >= 20 && age <= 40) {
      distribution["20-40"]++;
    } else if (age > 40 && age <= 60) {
      distribution["40-60"]++;
    } else {
      distribution[">60"]++;
    }
  });

  // Convert to percentages
  const total = users.length;
  const percentageDistribution = {};

  for (const [group, count] of Object.entries(distribution)) {
    percentageDistribution[group] =
      total > 0 ? ((count / total) * 100).toFixed(2) : "0.00";
  }

  return percentageDistribution;
};

module.exports = {
  createNestedObject,
  mergeNestedObjects,
  validateMandatoryFields,
  chunkArray,
  calculateAgeDistribution,
};
