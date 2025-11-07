# Comprehensive Test Data Documentation

This document describes the test cases included in the test data files, which contain 100 rows of data designed to thoroughly test schema inference and automatic type detection.

## Overview

- **Total Rows**: 100
- **Total Columns**: 57 (36 original + 21 comprehensive null testing columns)
- **Purpose**: Test schema inference for file import with automatic data type detection
- **File Formats**: 
  - `comprehensive_test_data.csv` - CSV format
  - `comprehensive_test_data.xlsx` - Excel format (single sheet)

## Column Categories

### VARCHAR (Text/String) Fields

#### 1. `varchar_plain`
- **Type**: VARCHAR
- **Description**: Simple plain text strings
- **Format**: "Sample Text {index}"
- **Test Cases**: Basic text content, no special characters
- **Expected Inference**: VARCHAR

#### 2. `varchar_special_chars`
- **Type**: VARCHAR
- **Description**: Text containing special characters including quotes, commas, and newlines
- **Format**: Text with "quotes", commas, and newlines
- **Test Cases**: Special characters that might interfere with CSV parsing
- **Expected Inference**: VARCHAR

#### 3. `varchar_with_numbers`
- **Type**: VARCHAR
- **Description**: Text strings that contain numeric characters but are not numeric
- **Format**: "Product-{index}-{random_number}"
- **Test Cases**: Alphanumeric identifiers, product codes
- **Expected Inference**: VARCHAR (should not be detected as INTEGER)

#### 4. `varchar_email`
- **Type**: VARCHAR
- **Description**: Email addresses
- **Format**: "user{index}@example.com"
- **Test Cases**: Email format validation
- **Expected Inference**: VARCHAR

#### 5. `varchar_url`
- **Type**: VARCHAR
- **Description**: URL strings
- **Format**: "https://example.com/page/{index}"
- **Test Cases**: URL format strings
- **Expected Inference**: VARCHAR

#### 6. `varchar_phone`
- **Type**: VARCHAR
- **Description**: Phone number strings with formatting
- **Format**: "+1-{area}-{exchange}-{number}"
- **Test Cases**: Formatted phone numbers with dashes
- **Expected Inference**: VARCHAR (should not be detected as INTEGER despite containing numbers)

#### 7. `varchar_mixed`
- **Type**: VARCHAR
- **Description**: Mixed content with text, numbers, and currency symbols
- **Format**: "Mixed: {index} items, ${amount}"
- **Test Cases**: Complex strings mixing multiple data types
- **Expected Inference**: VARCHAR

#### 8. `varchar_empty_test`
- **Type**: VARCHAR (nullable)
- **Description**: VARCHAR field with some empty values to test nullable detection
- **Format**: Empty string every 10th row, otherwise "Has value {index}"
- **Test Cases**: Nullable detection (10% empty values)
- **Expected Inference**: VARCHAR, nullable: true

### INTEGER Fields

#### 9. `integer_positive`
- **Type**: INTEGER
- **Description**: Positive integers only
- **Range**: 1 to 1,000,000
- **Test Cases**: Standard positive integers
- **Expected Inference**: INTEGER

#### 10. `integer_negative`
- **Type**: INTEGER
- **Description**: Negative integers only
- **Range**: -1,000,000 to -1
- **Test Cases**: Negative integer handling
- **Expected Inference**: INTEGER

#### 11. `integer_zero`
- **Type**: INTEGER
- **Description**: Integers including zero
- **Format**: Zero every 5th row, otherwise 1-100
- **Test Cases**: Zero value handling
- **Expected Inference**: INTEGER

#### 12. `integer_large`
- **Type**: INTEGER
- **Description**: Large positive integers
- **Range**: 1,000,000,000 to 2,147,483,647 (max 32-bit signed int)
- **Test Cases**: Large number handling, boundary values
- **Expected Inference**: INTEGER

#### 13. `integer_small`
- **Type**: INTEGER
- **Description**: Large negative integers (small in absolute value sense)
- **Range**: -2,147,483,648 to -1,000,000,000 (min 32-bit signed int)
- **Test Cases**: Large negative number handling, boundary values
- **Expected Inference**: INTEGER

#### 14. `integer_mixed`
- **Type**: INTEGER
- **Description**: Mixed positive and negative integers
- **Range**: -1,000 to 1,000
- **Test Cases**: Both positive and negative values in same column
- **Expected Inference**: INTEGER

### DOUBLE (Decimal/Float) Fields

#### 15. `double_decimal`
- **Type**: DOUBLE
- **Description**: Standard decimal numbers with 2 decimal places
- **Range**: 0.01 to 999.99
- **Precision**: 2 decimal places
- **Test Cases**: Standard decimal values
- **Expected Inference**: DOUBLE

#### 16. `double_scientific`
- **Type**: DOUBLE
- **Description**: Numbers in scientific notation
- **Values**: 1.23e-5, 1.23e5, 9.99e10, 1.5e-10
- **Test Cases**: Scientific notation parsing
- **Expected Inference**: DOUBLE (if parser handles scientific notation) or VARCHAR

#### 17. `double_negative`
- **Type**: DOUBLE
- **Description**: Negative decimal numbers
- **Range**: -999.99 to -0.01
- **Precision**: 2 decimal places
- **Test Cases**: Negative decimal values
- **Expected Inference**: DOUBLE

#### 18. `double_small`
- **Type**: DOUBLE
- **Description**: Very small decimal numbers
- **Range**: 0.000001 to 0.999999
- **Test Cases**: Small decimal precision
- **Expected Inference**: DOUBLE

#### 19. `double_large`
- **Type**: DOUBLE
- **Description**: Large decimal numbers
- **Range**: 1,000,000.0 to 999,999,999.0
- **Test Cases**: Large decimal values
- **Expected Inference**: DOUBLE

#### 20. `double_precision`
- **Type**: DOUBLE
- **Description**: High precision decimal numbers (up to 10 decimal places)
- **Range**: 0.0 to 1.0
- **Precision**: 10 decimal places
- **Test Cases**: High precision decimal handling
- **Expected Inference**: DOUBLE

### BOOLEAN Fields

#### 21. `boolean_true_false`
- **Type**: BOOLEAN
- **Description**: Boolean values as string literals "true" and "false"
- **Values**: "true", "false"
- **Test Cases**: String boolean detection
- **Expected Inference**: BOOLEAN

#### 22. `boolean_1_0`
- **Type**: BOOLEAN
- **Description**: Boolean values as integers 1 and 0
- **Values**: 1, 0
- **Test Cases**: Numeric boolean detection
- **Expected Inference**: BOOLEAN (should detect 1/0 as boolean, not INTEGER)

#### 23. `boolean_mixed`
- **Type**: BOOLEAN
- **Description**: Mixed boolean representation (both string and numeric)
- **Values**: "true", "false", 1, 0
- **Test Cases**: Mixed boolean format detection
- **Expected Inference**: BOOLEAN

### DATE Fields

#### 24. `date_iso`
- **Type**: DATE
- **Description**: Dates in ISO format (YYYY-MM-DD)
- **Format**: YYYY-MM-DD
- **Range**: Random dates from 2020-01-01 to 2025-01-01
- **Test Cases**: ISO date format detection
- **Expected Inference**: DATE

#### 25. `date_us`
- **Type**: DATE
- **Description**: Dates in US format (MM/DD/YYYY)
- **Format**: MM/DD/YYYY
- **Range**: Random dates from 2020-01-01 to 2025-01-01
- **Test Cases**: US date format detection
- **Expected Inference**: DATE

#### 26. `date_mixed`
- **Type**: DATE
- **Description**: Mixed date formats (both ISO and US)
- **Formats**: YYYY-MM-DD and MM/DD/YYYY (randomly mixed)
- **Test Cases**: Mixed date format detection (should still detect as DATE if >80% match)
- **Expected Inference**: DATE

### TIMESTAMP Fields

#### 27. `timestamp_full`
- **Type**: TIMESTAMP
- **Description**: Full timestamp with date and time including seconds
- **Format**: YYYY-MM-DD HH:MM:SS
- **Test Cases**: Full timestamp detection
- **Expected Inference**: TIMESTAMP

#### 28. `timestamp_no_seconds`
- **Type**: TIMESTAMP
- **Description**: Timestamp without seconds
- **Format**: YYYY-MM-DD HH:MM
- **Test Cases**: Partial timestamp detection (should still detect as TIMESTAMP due to time component)
- **Expected Inference**: TIMESTAMP

#### 29. `timestamp_with_timezone`
- **Type**: TIMESTAMP (or VARCHAR if timezone not supported)
- **Description**: Timestamp with timezone indicator
- **Format**: YYYY-MM-DD HH:MM:SS {timezone}
- **Timezones**: UTC, EST, PST
- **Test Cases**: Timezone handling
- **Expected Inference**: TIMESTAMP or VARCHAR (depending on parser support)

### NULLABLE Fields

#### 30. `nullable_integer`
- **Type**: INTEGER (nullable)
- **Description**: Integer field with some null/empty values
- **Format**: Empty string every 7th row (~14% null)
- **Test Cases**: Nullable integer detection
- **Expected Inference**: INTEGER, nullable: true

#### 31. `nullable_varchar`
- **Type**: VARCHAR (nullable)
- **Description**: VARCHAR field with some null/empty values
- **Format**: Empty string every 11th row (~9% null)
- **Test Cases**: Nullable VARCHAR detection
- **Expected Inference**: VARCHAR, nullable: true

#### 32. `nullable_double`
- **Type**: DOUBLE (nullable)
- **Description**: Double field with some null/empty values
- **Format**: Empty string every 13th row (~8% null)
- **Test Cases**: Nullable DOUBLE detection
- **Expected Inference**: DOUBLE, nullable: true

### Edge Cases

#### 33. `edge_case_numeric_string`
- **Type**: VARCHAR
- **Description**: Strings that look numeric but contain non-numeric characters
- **Format**: "ID-{number}" (e.g., "ID-1234")
- **Test Cases**: Should NOT be detected as INTEGER despite containing numbers
- **Expected Inference**: VARCHAR

#### 34. `edge_case_date_string`
- **Type**: VARCHAR
- **Description**: Strings that look date-like but are not parseable dates
- **Format**: "Q{quarter} {year}" (e.g., "Q1 2024")
- **Test Cases**: Should NOT be detected as DATE despite being date-related
- **Expected Inference**: VARCHAR

#### 35. `edge_case_ambiguous_number`
- **Type**: VARCHAR
- **Description**: Numbers with formatting that might confuse type detection
- **Formats**: 
  - Plain numbers: "42"
  - Currency: "$123.45"
  - Percentage: "75%"
- **Test Cases**: Formatted numbers that should remain as VARCHAR
- **Expected Inference**: VARCHAR

### Comprehensive NULL Value Testing

#### 36. `null_empty_string`
- **Type**: VARCHAR (nullable)
- **Description**: Empty string nulls (10% null)
- **Format**: Empty string every 10th row
- **Test Cases**: Standard empty string null representation
- **Expected Inference**: VARCHAR, nullable: true

#### 37. `null_string_null`
- **Type**: VARCHAR (nullable)
- **Description**: String "NULL" used as null representation (10% null)
- **Format**: "NULL" string every 10th row, otherwise "Value {index}"
- **Test Cases**: String literal "NULL" as null indicator
- **Expected Inference**: VARCHAR, nullable: true (if parser treats "NULL" as null)

#### 38. `null_string_na`
- **Type**: VARCHAR (nullable)
- **Description**: String "N/A" used as null representation (10% null)
- **Format**: "N/A" string every 10th row, otherwise "Value {index}"
- **Test Cases**: Common "N/A" null representation
- **Expected Inference**: VARCHAR, nullable: true (if parser treats "N/A" as null)

#### 39. `null_string_dash`
- **Type**: VARCHAR (nullable)
- **Description**: String "-" used as null representation (10% null)
- **Format**: "-" string every 10th row, otherwise "Value {index}"
- **Test Cases**: Dash character as null indicator
- **Expected Inference**: VARCHAR, nullable: true (if parser treats "-" as null)

#### 40. `null_mixed_representations`
- **Type**: VARCHAR (nullable)
- **Description**: Mixed null representations (empty string, "NULL", "N/A", "-")
- **Format**: Various null strings mixed throughout (~25% null total)
- **Test Cases**: Multiple null representation formats in same column
- **Expected Inference**: VARCHAR, nullable: true

#### 41. `null_whitespace_only`
- **Type**: VARCHAR (nullable)
- **Description**: Whitespace-only values as nulls (10% null)
- **Format**: Three spaces "   " every 10th row, otherwise "Value {index}"
- **Test Cases**: Whitespace-only strings that should be treated as null
- **Expected Inference**: VARCHAR, nullable: true (if parser trims whitespace)

#### 42. `null_completely_null`
- **Type**: VARCHAR (nullable)
- **Description**: Column that is 100% null/empty
- **Format**: Empty string for all rows
- **Test Cases**: Completely null column handling
- **Expected Inference**: VARCHAR, nullable: true (or type detection may fail)

#### 43. `null_10_percent`
- **Type**: VARCHAR (nullable)
- **Description**: Column with exactly 10% null values
- **Format**: Empty string every 10th row
- **Test Cases**: Low null percentage detection
- **Expected Inference**: VARCHAR, nullable: true

#### 44. `null_25_percent`
- **Type**: VARCHAR (nullable)
- **Description**: Column with exactly 25% null values
- **Format**: Empty string every 4th row
- **Test Cases**: Moderate null percentage detection
- **Expected Inference**: VARCHAR, nullable: true

#### 45. `null_50_percent`
- **Type**: VARCHAR (nullable)
- **Description**: Column with exactly 50% null values
- **Format**: Empty string every other row
- **Test Cases**: High null percentage detection
- **Expected Inference**: VARCHAR, nullable: true

#### 46. `null_75_percent`
- **Type**: VARCHAR (nullable)
- **Description**: Column with exactly 75% null values
- **Format**: Empty string for 75% of rows
- **Test Cases**: Very high null percentage detection
- **Expected Inference**: VARCHAR, nullable: true

#### 47. `null_90_percent`
- **Type**: VARCHAR (nullable)
- **Description**: Column with exactly 90% null values
- **Format**: Empty string for 90% of rows
- **Test Cases**: Extremely high null percentage detection
- **Expected Inference**: VARCHAR, nullable: true

#### 48. `null_integer_with_nulls`
- **Type**: INTEGER (nullable)
- **Description**: INTEGER column with null values (~14% null)
- **Format**: Empty string every 7th row, otherwise random integer
- **Test Cases**: Nullable integer detection
- **Expected Inference**: INTEGER, nullable: true

#### 49. `null_double_with_nulls`
- **Type**: DOUBLE (nullable)
- **Description**: DOUBLE column with null values (~14% null)
- **Format**: Empty string every 7th row, otherwise random decimal
- **Test Cases**: Nullable double detection
- **Expected Inference**: DOUBLE, nullable: true

#### 50. `null_boolean_with_nulls`
- **Type**: BOOLEAN (nullable)
- **Description**: BOOLEAN column with null values (~14% null)
- **Format**: Empty string every 7th row, otherwise "true" or "false"
- **Test Cases**: Nullable boolean detection
- **Expected Inference**: BOOLEAN, nullable: true

#### 51. `null_date_with_nulls`
- **Type**: DATE (nullable)
- **Description**: DATE column with null values (~14% null)
- **Format**: Empty string every 7th row, otherwise ISO date
- **Test Cases**: Nullable date detection
- **Expected Inference**: DATE, nullable: true

#### 52. `null_timestamp_with_nulls`
- **Type**: TIMESTAMP (nullable)
- **Description**: TIMESTAMP column with null values (~14% null)
- **Format**: Empty string every 7th row, otherwise timestamp
- **Test Cases**: Nullable timestamp detection
- **Expected Inference**: TIMESTAMP, nullable: true

#### 53. `null_at_beginning`
- **Type**: VARCHAR (nullable)
- **Description**: Nulls at the beginning of dataset
- **Format**: Empty string for first 20 rows, then "Value {index}"
- **Test Cases**: Null detection when nulls are at start
- **Expected Inference**: VARCHAR, nullable: true

#### 54. `null_at_end`
- **Type**: VARCHAR (nullable)
- **Description**: Nulls at the end of dataset
- **Format**: "Value {index}" for first 80 rows, then empty string
- **Test Cases**: Null detection when nulls are at end
- **Expected Inference**: VARCHAR, nullable: true

#### 55. `null_alternating`
- **Type**: VARCHAR (nullable)
- **Description**: Alternating null/not-null pattern
- **Format**: Empty string every other row (50% null)
- **Test Cases**: Alternating pattern null detection
- **Expected Inference**: VARCHAR, nullable: true

#### 56. `null_string_literal_null`
- **Type**: VARCHAR (not nullable)
- **Description**: Column where "NULL" is the actual string value (not a null)
- **Format**: String "NULL" for all rows
- **Test Cases**: Distinguishing between null value and "NULL" string literal
- **Expected Inference**: VARCHAR, nullable: false (all values are the string "NULL")

## Schema Inference Test Scenarios

### Type Detection Thresholds

Based on the schema inference code (`src/utils/schemaInference.ts`):

1. **BOOLEAN**: All values must match boolean patterns (true/false or 1/0)
2. **DATE/TIMESTAMP**: At least 80% of values must match date patterns
3. **INTEGER**: All values must be integers
4. **DOUBLE**: All values must be numeric
5. **VARCHAR**: Default fallback for everything else

### Key Test Scenarios

1. **Pure Type Columns**: Columns with 100% consistent types (e.g., `integer_positive`, `boolean_true_false`)
2. **Nullable Columns**: Columns with empty/null values mixed in (e.g., `nullable_integer`, `varchar_empty_test`)
3. **Comprehensive NULL Testing**: 
   - Different null representations (empty string, "NULL", "N/A", "-", whitespace)
   - Various null percentages (10%, 25%, 50%, 75%, 90%, 100%)
   - Nulls across all data types (INTEGER, DOUBLE, BOOLEAN, DATE, TIMESTAMP)
   - Nulls at different positions (beginning, end, alternating)
   - Edge case: "NULL" as actual string value vs null value
4. **Edge Cases**: Columns that might be misclassified (e.g., `edge_case_numeric_string`, `edge_case_ambiguous_number`)
5. **Format Variations**: Same logical type in different formats (e.g., `date_iso` vs `date_us`, `boolean_true_false` vs `boolean_1_0`)
6. **Boundary Values**: Large/small numbers, zero values, precision limits

## Expected Schema Inference Results

### Should Detect Correctly:
- All INTEGER columns (positive, negative, zero, large, small, mixed)
- All DOUBLE columns (decimal, negative, small, large, precision)
- All BOOLEAN columns (string, numeric, mixed)
- All DATE columns (ISO, US, mixed formats)
- All TIMESTAMP columns (full, partial)
- All VARCHAR columns (plain, special chars, emails, URLs, etc.)
- Nullable detection for columns with empty values
- Null detection across all null percentages (10%, 25%, 50%, 75%, 90%, 100%)
- Null detection for all data types (INTEGER, DOUBLE, BOOLEAN, DATE, TIMESTAMP with nulls)
- Null detection regardless of position (beginning, middle, end, alternating)

### Potential Edge Cases:
- `double_scientific`: May be detected as VARCHAR if scientific notation isn't parsed
- `timestamp_with_timezone`: May be detected as VARCHAR if timezone parsing isn't supported
- `edge_case_ambiguous_number`: Should remain VARCHAR (contains formatting characters)
- `edge_case_numeric_string`: Should remain VARCHAR (contains non-numeric characters)
- `edge_case_date_string`: Should remain VARCHAR (not a parseable date format)
- **NULL Representation Handling**:
  - `null_string_null`, `null_string_na`, `null_string_dash`: May be detected as VARCHAR with nulls if parser doesn't recognize these as null indicators
  - `null_whitespace_only`: May be detected as VARCHAR if parser doesn't trim whitespace
  - `null_completely_null`: Type detection may fail or default to VARCHAR
  - `null_string_literal_null`: Should be detected as VARCHAR, nullable: false (all values are the string "NULL", not actual nulls)

## Usage

1. Upload either `comprehensive_test_data.csv` or `comprehensive_test_data.xlsx` through the Upload tab
2. Review the inferred schema in the Ingest tab
3. Verify that:
   - Types are correctly inferred
   - Nullable flags are set correctly for columns with empty values
   - Edge cases are handled appropriately
   - Sample values are displayed correctly

**Note**: Both CSV and Excel files contain identical data, allowing you to test schema inference across different file formats.

## Notes

- The data uses a fixed random seed (42) for reproducibility
- Dates are generated randomly between 2020-01-01 and 2025-01-01
- **CSV Format**:
  - Empty values are represented as empty strings
  - All special characters in VARCHAR fields are properly CSV-escaped
  - Newlines within fields are properly quoted
- **Excel Format**:
  - Empty values are stored as null/empty cells (proper Excel null representation)
  - The file contains a single sheet named "Test Data"
  - All data types are preserved as entered (Excel may auto-format some cells)

