import csv
import random
from datetime import datetime, timedelta
try:
    import openpyxl
    from openpyxl import Workbook
    OPENPYXL_AVAILABLE = True
except ImportError:
    OPENPYXL_AVAILABLE = False
    print("Warning: openpyxl not available. Install with 'pip install openpyxl' to generate Excel file.")

# Set random seed for reproducibility
random.seed(42)

# Generate 100 rows of comprehensive test data
rows = []

# Headers
headers = [
    'id',
    'varchar_plain',
    'varchar_special_chars',
    'varchar_with_numbers',
    'varchar_email',
    'varchar_url',
    'varchar_phone',
    'varchar_mixed',
    'varchar_empty_test',
    'integer_positive',
    'integer_negative',
    'integer_zero',
    'integer_large',
    'integer_small',
    'integer_mixed',
    'double_decimal',
    'double_scientific',
    'double_negative',
    'double_small',
    'double_large',
    'double_precision',
    'boolean_true_false',
    'boolean_1_0',
    'boolean_mixed',
    'date_iso',
    'date_us',
    'date_mixed',
    'timestamp_full',
    'timestamp_no_seconds',
    'timestamp_with_timezone',
    'nullable_integer',
    'nullable_varchar',
    'nullable_double',
    'edge_case_numeric_string',
    'edge_case_date_string',
    'edge_case_ambiguous_number',
    # Comprehensive NULL testing
    'null_empty_string',  # Empty string nulls
    'null_string_null',  # String "NULL" as null representation
    'null_string_na',  # String "N/A" as null representation
    'null_string_dash',  # String "-" as null representation
    'null_mixed_representations',  # Mixed null representations
    'null_whitespace_only',  # Whitespace-only values
    'null_completely_null',  # Column that is 100% null
    'null_10_percent',  # 10% null values
    'null_25_percent',  # 25% null values
    'null_50_percent',  # 50% null values
    'null_75_percent',  # 75% null values
    'null_90_percent',  # 90% null values
    'null_integer_with_nulls',  # INTEGER column with nulls
    'null_double_with_nulls',  # DOUBLE column with nulls
    'null_boolean_with_nulls',  # BOOLEAN column with nulls
    'null_date_with_nulls',  # DATE column with nulls
    'null_timestamp_with_nulls',  # TIMESTAMP column with nulls
    'null_at_beginning',  # Nulls at the beginning of dataset
    'null_at_end',  # Nulls at the end of dataset
    'null_alternating',  # Alternating null/not-null pattern
    'null_string_literal_null'  # Column with "NULL" as actual string value (not null)
]

# Generate 100 rows
for i in range(100):
    # Base date for generating dates
    base_date = datetime(2020, 1, 1) + timedelta(days=random.randint(0, 1825))
    
    row = {
        'id': i + 1,
        
        # VARCHAR types
        'varchar_plain': f'Sample Text {i}',
        'varchar_special_chars': f'Text with "quotes", commas, and\nnewlines {i}',
        'varchar_with_numbers': f'Product-{i}-{random.randint(100, 999)}',
        'varchar_email': f'user{i}@example.com',
        'varchar_url': f'https://example.com/page/{i}',
        'varchar_phone': f'+1-{random.randint(200, 999)}-{random.randint(200, 999)}-{random.randint(1000, 9999)}',
        'varchar_mixed': f'Mixed: {i} items, ${random.uniform(10, 1000):.2f}',
        'varchar_empty_test': '' if i % 10 == 0 else f'Has value {i}',
        
        # INTEGER types
        'integer_positive': random.randint(1, 1000000),
        'integer_negative': random.randint(-1000000, -1),
        'integer_zero': 0 if i % 5 == 0 else random.randint(1, 100),
        'integer_large': random.randint(1000000000, 2147483647),
        'integer_small': random.randint(-2147483648, -1000000000),
        'integer_mixed': random.choice([random.randint(-1000, -1), random.randint(1, 1000)]),
        
        # DOUBLE types
        'double_decimal': round(random.uniform(0.01, 999.99), 2),
        'double_scientific': random.choice([1.23e-5, 1.23e5, 9.99e10, 1.5e-10]),
        'double_negative': round(random.uniform(-999.99, -0.01), 2),
        'double_small': random.uniform(0.000001, 0.999999),
        'double_large': random.uniform(1000000.0, 999999999.0),
        'double_precision': round(random.uniform(0.0, 1.0), 10),
        
        # BOOLEAN types
        'boolean_true_false': random.choice(['true', 'false']),
        'boolean_1_0': random.choice([1, 0]),
        'boolean_mixed': random.choice(['true', 'false', 1, 0]),
        
        # DATE types (YYYY-MM-DD format)
        'date_iso': base_date.strftime('%Y-%m-%d'),
        'date_us': base_date.strftime('%m/%d/%Y'),
        'date_mixed': random.choice([
            base_date.strftime('%Y-%m-%d'),
            base_date.strftime('%m/%d/%Y')
        ]),
        
        # TIMESTAMP types
        'timestamp_full': (base_date + timedelta(hours=random.randint(0, 23), minutes=random.randint(0, 59), seconds=random.randint(0, 59))).strftime('%Y-%m-%d %H:%M:%S'),
        'timestamp_no_seconds': (base_date + timedelta(hours=random.randint(0, 23), minutes=random.randint(0, 59))).strftime('%Y-%m-%d %H:%M'),
        'timestamp_with_timezone': (base_date + timedelta(hours=random.randint(0, 23), minutes=random.randint(0, 59))).strftime('%Y-%m-%d %H:%M:%S') + random.choice([' UTC', ' EST', ' PST']),
        
        # NULLABLE fields
        'nullable_integer': '' if i % 7 == 0 else random.randint(1, 1000),
        'nullable_varchar': '' if i % 11 == 0 else f'Value {i}',
        'nullable_double': '' if i % 13 == 0 else round(random.uniform(0.0, 100.0), 2),
        
        # Edge cases
        'edge_case_numeric_string': f'ID-{random.randint(1000, 9999)}',  # Looks numeric but is string
        'edge_case_date_string': f'Q{i % 4 + 1} 2024',  # Date-like but not parseable
        'edge_case_ambiguous_number': random.choice([
            str(random.randint(1, 100)),
            f'${random.uniform(10, 1000):.2f}',
            f'{random.randint(1, 100)}%'
        ]),
        
        # Comprehensive NULL testing
        # Empty string nulls (10% null)
        'null_empty_string': '' if i % 10 == 0 else f'Value {i}',
        
        # String "NULL" as null representation (10% null)
        'null_string_null': 'NULL' if i % 10 == 0 else f'Value {i}',
        
        # String "N/A" as null representation (10% null)
        'null_string_na': 'N/A' if i % 10 == 0 else f'Value {i}',
        
        # String "-" as null representation (10% null)
        'null_string_dash': '-' if i % 10 == 0 else f'Value {i}',
        
        # Mixed null representations (various null strings - 25% null total)
        'null_mixed_representations': (
            '' if i % 4 == 0 else
            'NULL' if i % 4 == 1 and i % 20 == 0 else
            'N/A' if i % 4 == 2 and i % 20 == 0 else
            '-' if i % 4 == 3 and i % 20 == 0 else
            f'Value {i}'
        ),
        
        # Whitespace-only values (10% null)
        'null_whitespace_only': '   ' if i % 10 == 0 else f'Value {i}',
        
        # Column that is 100% null
        'null_completely_null': '',
        
        # Different null percentages
        'null_10_percent': '' if i % 10 == 0 else f'Value {i}',
        'null_25_percent': '' if i % 4 == 0 else f'Value {i}',
        'null_50_percent': '' if i % 2 == 0 else f'Value {i}',
        'null_75_percent': '' if i % 4 != 0 else f'Value {i}',
        'null_90_percent': '' if i % 10 != 0 else f'Value {i}',
        
        # Nulls in different data types
        'null_integer_with_nulls': '' if i % 7 == 0 else random.randint(1, 1000),
        'null_double_with_nulls': '' if i % 7 == 0 else round(random.uniform(0.0, 100.0), 2),
        'null_boolean_with_nulls': '' if i % 7 == 0 else random.choice(['true', 'false']),
        'null_date_with_nulls': '' if i % 7 == 0 else base_date.strftime('%Y-%m-%d'),
        'null_timestamp_with_nulls': '' if i % 7 == 0 else (base_date + timedelta(hours=random.randint(0, 23), minutes=random.randint(0, 59))).strftime('%Y-%m-%d %H:%M:%S'),
        
        # Nulls at different positions
        'null_at_beginning': '' if i < 20 else f'Value {i}',  # First 20 rows are null
        'null_at_end': '' if i >= 80 else f'Value {i}',  # Last 20 rows are null
        'null_alternating': '' if i % 2 == 0 else f'Value {i}',  # Every other row is null
        
        # Column with "NULL" as actual string value (not null) - all rows have "NULL" string
        'null_string_literal_null': 'NULL'  # This should be detected as VARCHAR, not nullable
    }
    
    rows.append(row)

# Write to CSV
with open('test_data/comprehensive_test_data.csv', 'w', newline='', encoding='utf-8') as f:
    writer = csv.DictWriter(f, fieldnames=headers)
    writer.writeheader()
    writer.writerows(rows)

print(f"Generated comprehensive_test_data.csv with {len(rows)} rows and {len(headers)} columns")

# Write to Excel (XLSX)
if OPENPYXL_AVAILABLE:
    wb = Workbook()
    ws = wb.active
    ws.title = "Test Data"
    
    # Write headers
    for col_idx, header in enumerate(headers, start=1):
        ws.cell(row=1, column=col_idx, value=header)
    
    # Write data rows
    for row_idx, row_data in enumerate(rows, start=2):
        for col_idx, header in enumerate(headers, start=1):
            value = row_data[header]
            # Handle empty strings as None for Excel (proper null representation)
            # But keep string representations like "NULL", "N/A", "-" as strings
            # Also handle whitespace-only as empty string (which becomes None)
            if value == '' or (isinstance(value, str) and value.strip() == ''):
                ws.cell(row=row_idx, column=col_idx, value=None)
            else:
                ws.cell(row=row_idx, column=col_idx, value=value)
    
    wb.save('test_data/comprehensive_test_data.xlsx')
    print(f"Generated comprehensive_test_data.xlsx with {len(rows)} rows and {len(headers)} columns")
else:
    print("Skipping Excel file generation (openpyxl not installed)")

