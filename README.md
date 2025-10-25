# CSV Transformer API

A high-performance Node.js Express API that converts CSV files to JSON format with nested object support and stores them in Supabase PostgreSQL database. Features custom CSV parsing logic, efficient batch processing, and automated age distribution reporting.

## Live Demo

**API Base URL**: https://csv-to-json-api-ud20.onrender.com

**Health Check**:

```bash
curl https://csv-to-json-api-ud20.onrender.com/api/health/db
```

**Upload CSV File**

```bash
curl -X POST -F "csvfile=@sample.csv" https://csv-to-json-api-ud20.onrender.com/api/upload
```

**Get Statistics**

```bash
curl https://csv-to-json-api-ud20.onrender.com/api/stats
```

## Features

- **Custom CSV Parser** - No external libraries, handles nested properties with dot notation
- **High Performance** - Processes 50,000+ records efficiently with batch operations
- **Nested Object Support** - Automatically converts `address.line1` to nested JSON objects
- **Age Distribution Reporting** - Generates comprehensive demographic reports
- **Supabase Integration** - PostgreSQL database with proper error handling
- **Production Ready** - Comprehensive error handling, validation, and logging

## Project Structure

```
csv-transformer-api/
├── config/
│   └── db.js          # Supabase client configuration
├── controllers/
│   └── uploadController.js  # Main upload processing logic
├── services/
│   ├── csvParser.js         # Custom CSV parsing engine
│   ├── dataTransformer.js   # Data transformation service
│   └── reportService.js     # Age distribution reporting
├── middleware/
│   └── errorHandler.js      # Global error handling
├── utils/
│   └── helpers.js           # Utility functions
├── routes/
│   └── uploadRoutes.js      # API route definitions
├── uploads/                 # Temporary file storage
├── .env                     # Environment variables
├── server.js               # Application entry point
└── README.md
```

## Installation

### Prerequisites

- Node.js 16+
- Supabase account
- PostgreSQL database

### 1. Clone and Setup

```bash
# Clone the repository
git clone https://github.com/sagarmanchakatla/csv_to_json_api.git
cd csv-transformer-api

# Install dependencies
npm install
```

### 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your credentials
nano .env
```

**Required Environment Variables:**

```env
PORT=3000
NODE_ENV=development
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
UPLOAD_PATH=./uploads
```

### 3. Database Setup

Execute this SQL in your Supabase SQL editor:

```sql
CREATE TABLE public.users (
    id SERIAL PRIMARY KEY,
    name VARCHAR NOT NULL,
    age INTEGER NOT NULL,
    address JSONB NULL,
    additional_info JSONB NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
```

### 4. Start the Application

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## 🚀 API Usage

### Health Check

```bash
curl http://localhost:3000/api/health/db
```

### Upload CSV File

```bash
curl -X POST -F "csvfile=@sample.csv" http://localhost:3000/api/upload
```

### Get Statistics

```bash
curl http://localhost:3000/api/stats
```

## API Call Flow

### 1. File Upload Endpoint (`POST /api/upload`)

```
Request → Multer Middleware → uploadController.processCSV
                                   ↓
                           csvParser.parseCSV (Service)
                                   ↓
                      dataTransformer.transformRecords (Service)
                                   ↓
                    uploadController.batchInsertUsers
                                   ↓
                   reportService.generateAgeDistributionReport
                                   ↓
                   reportService.generateUploadSummary
                                   ↓
                            Response + Console Report
```

### 2. Detailed Function Call Flow

```javascript
// 1. File upload handled by Multer
upload.single('csvfile') → saves file to ./uploads/

// 2. Main processing pipeline
uploadController.processCSV()
    ↓
csvParser.parseCSV(filePath)
    ├── parseLine(headers)
    ├── parseRecord(line, headers)
    ├── createNestedObject() for dot notation
    └── mergeNestedObjects() for complex properties
    ↓
dataTransformer.transformRecords(parsedRecords)
    ├── validateMandatoryFields()
    ├── transformRecord() for DB format
    └── cleanObject() for JSONB fields
    ↓
uploadController.batchInsertUsers(validRecords)
    ├── chunkArray() for batching
    ├── supabase.from('users').insert(batch)
    └── error handling per batch
    ↓
reportService.generateAgeDistributionReport()
    ├── calculateAgeDistribution()
    └── console.table() format output
    ↓
Response with processing summary
```

## Sample CSV Format

```csv
name.firstName,name.lastName,age,address.line1,address.line2,address.city,address.state,gender,education.degree
Rohit,Prasad,35,A-563 Rakshak Society,New Pune Road,Pune,Maharashtra,male,B.Tech Computer Science
Priya,Sharma,28,45 Sky Apartments,MG Road,Bangalore,Karnataka,female,MBBS
```

**Mandatory Fields:** `name.firstName`, `name.lastName`, `age`

## Terminal Output Examples

### 1. Successful Upload Process

![Project Screenshot](./assets/terminal.png)

## Core Services Explained

### 1. CSV Parser Service (`services/csvParser.js`)

- **Custom parsing** without external dependencies
- **Handles nested properties** with dot notation (a.b.c.d)
- **Memory efficient** streaming for large files
- **Quoted value support** for complex CSV formats

### 2. Data Transformer (`services/dataTransformer.js`)

- **Validates mandatory fields** (name.firstName, name.lastName, age)
- **Builds nested JSON objects** from flat CSV structure
- **Separates data** into `address` and `additional_info` JSONB fields
- **Data cleaning** and type conversion

### 3. Report Service (`services/reportService.js`)

- **Calculates age distribution** in four groups
- **Generates console reports** with formatted tables
- **Upload statistics** with success rates
- **Performance metrics** and processing times

## Performance Optimizations

- **Batch Processing**: 500 records per database insert
- **Streaming**: File processing in chunks
- **Memory Management**: Automatic file cleanup
- **Error Resilience**: Continues processing despite individual record failures
- **Progress Logging**: Real-time processing updates

## Troubleshooting

### Common Issues:

1. **Database Connection Failed**

   - Check Supabase URL and API key in `.env`
   - Verify internet connection
   - Ensure database table exists

2. **File Upload Fails**

   - Check file size (max 10MB)
   - Verify CSV format and headers
   - Ensure uploads directory has write permissions

3. **Processing Slow for Large Files**
   - Normal for 50,000+ records
   - Check database performance
   - Monitor server resources

**Live API: https://csv-to-json-api-ud20.onrender.com**

**GitHub Repository: https://github.com/sagarmanchakatla/csv_to_json_api**
