# SQL Management Agent

A comprehensive Python agent for managing SQL tables and datasets with support for table operations, data manipulation, schema management, and dataset import/export capabilities.

## Features

- **Table Management**: Create, alter, and drop tables with full schema support
- **Data Operations**: Insert, update, delete, and select data with parameterized queries
- **Dataset Management**: Import/export data from/to CSV and JSON formats
- **Query Builder**: Fluent interface for building complex SQL queries
- **Schema Management**: Inspect and validate table schemas
- **Advanced Operations**: Support for JOINs, aggregations, and complex queries
- **Error Handling**: Comprehensive error handling and logging

## Installation

1. Install required dependencies:
```bash
pip install -r requirements.txt
```

2. The agent uses SQLite by default (included with Python), so no additional database setup is required.

## Quick Start

```python
from sql_agent import SQLAgent, ColumnDefinition, TableSchema, QueryBuilder

# Create an agent instance
with SQLAgent("my_database.db") as agent:
    # Define table schema
    columns = [
        ColumnDefinition("id", "INTEGER", primary_key=True),
        ColumnDefinition("name", "TEXT", nullable=False),
        ColumnDefinition("age", "INTEGER"),
        ColumnDefinition("email", "TEXT", unique=True)
    ]
    
    schema = TableSchema("users", columns)
    
    # Create table
    agent.create_table(schema)
    
    # Insert data
    users_data = [
        {"name": "Alice", "age": 30, "email": "alice@example.com"},
        {"name": "Bob", "age": 25, "email": "bob@example.com"}
    ]
    agent.insert_data("users", users_data)
    
    # Query data using QueryBuilder
    query_builder = QueryBuilder(agent)
    results = (query_builder
              .select("name", "age")
              .from_table("users")
              .where("age > ?", 25)
              .order_by("age DESC")
              .execute())
    
    for user in results:
        print(f"{user['name']}: {user['age']} years old")
```

## Core Classes

### SQLAgent

The main class for SQL operations:

```python
agent = SQLAgent(db_path="database.db")  # File-based database
agent = SQLAgent()                       # In-memory database
```

**Key Methods:**
- `create_table(schema)` - Create a new table
- `drop_table(table_name)` - Drop an existing table
- `alter_table_add_column(table_name, column)` - Add a column to a table
- `insert_data(table_name, data)` - Insert data into a table
- `update_data(table_name, data, where_clause, where_params)` - Update data
- `delete_data(table_name, where_clause, where_params)` - Delete data
- `select_data(table_name, ...)` - Select data from a table
- `execute_query(query, params)` - Execute raw SQL queries

### ColumnDefinition

Defines a database column:

```python
column = ColumnDefinition(
    name="user_id",
    data_type="INTEGER",
    nullable=False,
    primary_key=True,
    unique=True,
    default_value="0"
)
```

### TableSchema

Defines a complete table schema:

```python
schema = TableSchema(
    name="users",
    columns=[col1, col2, col3],
    constraints=["FOREIGN KEY (user_id) REFERENCES profiles(id)"]
)
```

### QueryBuilder

Fluent interface for building queries:

```python
query_builder = QueryBuilder(agent)
results = (query_builder
          .select("name", "COUNT(*)")
          .from_table("users")
          .where("age > ?", 18)
          .group_by("department")
          .having("COUNT(*) > ?", 5)
          .order_by("COUNT(*) DESC")
          .limit(10)
          .execute())
```

## Dataset Management

### Import Data

```python
# Import from CSV
agent.import_from_csv("data.csv", "table_name", if_exists="replace")

# Import from JSON
agent.import_from_json("data.json", "table_name", if_exists="append")
```

### Export Data

```python
# Export to CSV
agent.export_to_csv("table_name", "output.csv")

# Export to JSON
agent.export_to_json("table_name", "output.json")
```

## Advanced Usage

### Schema Inspection

```python
# Get table schema
schema = agent.get_table_schema("users")
print(f"Columns: {[col.name for col in schema['columns']]}")

# List all tables
tables = agent.list_tables()
print(f"Available tables: {tables}")

# Get table statistics
stats = agent.get_table_stats("users")
print(f"Row count: {stats['row_count']}")
```

### Complex Queries

```python
# Execute raw SQL with JOINs
query = """
SELECT u.name, p.title, o.order_date
FROM users u
JOIN orders o ON u.id = o.user_id
JOIN products p ON o.product_id = p.id
WHERE o.order_date > ?
ORDER BY o.order_date DESC
"""

results = agent.execute_query(query, ["2023-01-01"])
```

### Error Handling

```python
try:
    agent.create_table(schema)
    print("Table created successfully")
except Exception as e:
    print(f"Error creating table: {e}")
```

## Running the Demo

To see the agent in action with comprehensive examples:

```bash
python demo.py
```

This will demonstrate:
- Basic SQL operations
- Query builder usage
- Dataset import/export
- Advanced operations with JOINs
- Schema management

## Supported Data Types

The agent supports standard SQLite data types:
- `INTEGER` - Integer values
- `REAL` - Floating-point numbers
- `TEXT` - Text strings
- `BLOB` - Binary data
- `BOOLEAN` - Boolean values (stored as INTEGER)

## Database Support

Currently supports SQLite databases. The agent can be extended to support other databases by modifying the connection logic.

## Logging

The agent includes comprehensive logging. To adjust log levels:

```python
import logging
logging.getLogger('sql_agent').setLevel(logging.DEBUG)
```

## Contributing

Feel free to extend the agent with additional features:
- Support for other database backends (PostgreSQL, MySQL)
- Additional data format support (Excel, Parquet)
- Query optimization features
- Data validation and constraints
- Backup and restore functionality

## License

This project is open source and available under the MIT License.