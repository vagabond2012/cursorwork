# SQL Management Agent - Quick Start Guide

## Overview

The SQL Management Agent is a comprehensive Python tool for managing SQL tables and datasets. It provides a clean, object-oriented interface for database operations with support for schema management, data manipulation, and dataset import/export.

## Key Features

✅ **Table Management**: Create, alter, and drop tables with full schema support  
✅ **Data Operations**: Insert, update, delete, and select data with parameterized queries  
✅ **Query Builder**: Fluent interface for building complex SQL queries  
✅ **Dataset Management**: Import/export data from/to CSV and JSON formats (requires pandas)  
✅ **Schema Management**: Inspect and validate table schemas  
✅ **Error Handling**: Comprehensive error handling and logging  

## Quick Start

### 1. Basic Usage

```python
from sql_agent import SQLAgent, ColumnDefinition, TableSchema

# Create an agent (in-memory database)
with SQLAgent() as agent:
    # Define table schema
    columns = [
        ColumnDefinition("id", "INTEGER", primary_key=True),
        ColumnDefinition("name", "TEXT", nullable=False),
        ColumnDefinition("age", "INTEGER")
    ]
    
    schema = TableSchema("users", columns)
    agent.create_table(schema)
    
    # Insert data
    data = [{"name": "Alice", "age": 30}, {"name": "Bob", "age": 25}]
    agent.insert_data("users", data)
    
    # Query data
    results = agent.select_data("users", where_clause="age > ?", where_params=[25])
    print(results)
```

### 2. Using QueryBuilder

```python
from sql_agent import QueryBuilder

with SQLAgent() as agent:
    query_builder = QueryBuilder(agent)
    
    results = (query_builder
              .select("name", "age")
              .from_table("users")
              .where("age > ?", 25)
              .order_by("age DESC")
              .limit(10)
              .execute())
    
    for user in results:
        print(f"{user['name']}: {user['age']} years old")
```

### 3. Dataset Import/Export (requires pandas)

```python
# Install pandas first: pip install pandas

# Import from CSV
agent.import_from_csv("data.csv", "table_name")

# Import from JSON
agent.import_from_json("data.json", "table_name")

# Export to CSV
agent.export_to_csv("table_name", "output.csv")

# Export to JSON
agent.export_to_json("table_name", "output.json")
```

## Installation

### Minimal Installation (Core functionality only)
```bash
# No additional packages required - uses built-in sqlite3
python3 sql_agent.py
```

### Full Installation (with CSV/JSON support)
```bash
pip install pandas
```

## Examples

### Run the simple example:
```bash
python3 simple_example.py
```

### Run the comprehensive demo (requires pandas):
```bash
python3 demo.py
```

## Core Classes

### SQLAgent
Main class for all database operations:
- `create_table(schema)` - Create a new table
- `drop_table(name)` - Drop a table
- `insert_data(table, data)` - Insert data
- `select_data(table, ...)` - Query data
- `update_data(table, data, where, params)` - Update data
- `delete_data(table, where, params)` - Delete data

### ColumnDefinition
Define table columns:
```python
ColumnDefinition(
    name="user_id",
    data_type="INTEGER",
    nullable=False,
    primary_key=True,
    unique=True,
    default_value="0"
)
```

### TableSchema
Define complete table structure:
```python
TableSchema(
    name="users",
    columns=[col1, col2, col3],
    constraints=["FOREIGN KEY (user_id) REFERENCES profiles(id)"]
)
```

### QueryBuilder
Fluent interface for building queries:
```python
QueryBuilder(agent).select("col1", "col2").from_table("table").where("col1 > ?", 10).execute()
```

## Supported Data Types

- `INTEGER` - Integer values
- `REAL` - Floating-point numbers  
- `TEXT` - Text strings
- `BLOB` - Binary data
- `BOOLEAN` - Boolean values (stored as INTEGER)

## Database Support

Currently supports SQLite databases. Can be extended for other databases by modifying the connection logic.

## Error Handling

All operations include comprehensive error handling and logging:

```python
import logging
logging.getLogger('sql_agent').setLevel(logging.DEBUG)  # Enable debug logging
```

## Next Steps

1. Run `python3 simple_example.py` to see basic functionality
2. Install pandas and run `python3 demo.py` for comprehensive examples
3. Explore the source code in `sql_agent.py` for advanced usage
4. Extend the agent for your specific needs

## Contributing

Feel free to extend the agent with:
- Support for other databases (PostgreSQL, MySQL)
- Additional data formats (Excel, Parquet)
- Query optimization features
- Data validation and constraints
- Backup and restore functionality