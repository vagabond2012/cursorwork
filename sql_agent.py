#!/usr/bin/env python3
"""
SQL Management Agent

A comprehensive agent for managing SQL tables and datasets with support for:
- Table creation, modification, and deletion
- Data manipulation operations
- Schema management and validation
- Query building with fluent interface
- Dataset import/export capabilities
"""

import sqlite3
import json
from typing import Dict, List, Any, Optional, Union
from dataclasses import dataclass
from datetime import datetime
import logging

# Optional pandas import for CSV/Excel support
try:
    import pandas as pd
    PANDAS_AVAILABLE = True
except ImportError:
    PANDAS_AVAILABLE = False
    pd = None

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@dataclass
class ColumnDefinition:
    """Represents a database column definition"""
    name: str
    data_type: str
    nullable: bool = True
    default_value: Optional[str] = None
    primary_key: bool = False
    unique: bool = False
    foreign_key: Optional[str] = None


@dataclass
class TableSchema:
    """Represents a complete table schema"""
    name: str
    columns: List[ColumnDefinition]
    constraints: List[str] = None
    
    def __post_init__(self):
        if self.constraints is None:
            self.constraints = []


class SQLAgent:
    """
    Main SQL Management Agent class
    
    Provides comprehensive SQL operations for table and dataset management
    """
    
    def __init__(self, db_path: str = ":memory:"):
        """
        Initialize the SQL Agent
        
        Args:
            db_path: Path to SQLite database file (default: in-memory)
        """
        self.db_path = db_path
        self.connection = None
        self.cursor = None
        self._connect()
        
    def _connect(self):
        """Establish database connection"""
        try:
            self.connection = sqlite3.connect(self.db_path)
            self.cursor = self.connection.cursor()
            logger.info(f"Connected to database: {self.db_path}")
        except Exception as e:
            logger.error(f"Failed to connect to database: {e}")
            raise
    
    def close(self):
        """Close database connection"""
        if self.cursor:
            self.cursor.close()
        if self.connection:
            self.connection.close()
        logger.info("Database connection closed")
    
    def __enter__(self):
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        self.close()
    
    # Table Management Operations
    
    def create_table(self, schema: TableSchema) -> bool:
        """
        Create a new table based on schema definition
        
        Args:
            schema: TableSchema object defining the table structure
            
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            columns_sql = []
            
            for col in schema.columns:
                col_def = f"{col.name} {col.data_type}"
                
                if not col.nullable:
                    col_def += " NOT NULL"
                
                if col.default_value is not None:
                    col_def += f" DEFAULT {col.default_value}"
                
                if col.primary_key:
                    col_def += " PRIMARY KEY"
                
                if col.unique:
                    col_def += " UNIQUE"
                
                columns_sql.append(col_def)
            
            # Add constraints
            if schema.constraints:
                columns_sql.extend(schema.constraints)
            
            sql = f"CREATE TABLE {schema.name} ({', '.join(columns_sql)})"
            
            self.cursor.execute(sql)
            self.connection.commit()
            
            logger.info(f"Table '{schema.name}' created successfully")
            return True
            
        except Exception as e:
            logger.error(f"Failed to create table '{schema.name}': {e}")
            return False
    
    def drop_table(self, table_name: str) -> bool:
        """
        Drop an existing table
        
        Args:
            table_name: Name of the table to drop
            
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            sql = f"DROP TABLE IF EXISTS {table_name}"
            self.cursor.execute(sql)
            self.connection.commit()
            
            logger.info(f"Table '{table_name}' dropped successfully")
            return True
            
        except Exception as e:
            logger.error(f"Failed to drop table '{table_name}': {e}")
            return False
    
    def alter_table_add_column(self, table_name: str, column: ColumnDefinition) -> bool:
        """
        Add a new column to an existing table
        
        Args:
            table_name: Name of the table to modify
            column: ColumnDefinition for the new column
            
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            col_def = f"{column.name} {column.data_type}"
            
            if not column.nullable:
                col_def += " NOT NULL"
            
            if column.default_value is not None:
                col_def += f" DEFAULT {column.default_value}"
            
            sql = f"ALTER TABLE {table_name} ADD COLUMN {col_def}"
            
            self.cursor.execute(sql)
            self.connection.commit()
            
            logger.info(f"Column '{column.name}' added to table '{table_name}'")
            return True
            
        except Exception as e:
            logger.error(f"Failed to add column '{column.name}' to table '{table_name}': {e}")
            return False
    
    def get_table_schema(self, table_name: str) -> Optional[Dict[str, Any]]:
        """
        Get the schema information for a table
        
        Args:
            table_name: Name of the table
            
        Returns:
            Dict containing schema information or None if table doesn't exist
        """
        try:
            # Get table info
            self.cursor.execute(f"PRAGMA table_info({table_name})")
            columns_info = self.cursor.fetchall()
            
            if not columns_info:
                return None
            
            schema = {
                'name': table_name,
                'columns': [],
                'constraints': []
            }
            
            for col_info in columns_info:
                col_def = ColumnDefinition(
                    name=col_info[1],
                    data_type=col_info[2],
                    nullable=not col_info[3],
                    default_value=col_info[4],
                    primary_key=bool(col_info[5])
                )
                schema['columns'].append(col_def)
            
            # Get foreign key constraints
            self.cursor.execute(f"PRAGMA foreign_key_list({table_name})")
            fk_info = self.cursor.fetchall()
            
            for fk in fk_info:
                schema['constraints'].append(f"FOREIGN KEY ({fk[3]}) REFERENCES {fk[2]}({fk[4]})")
            
            return schema
            
        except Exception as e:
            logger.error(f"Failed to get schema for table '{table_name}': {e}")
            return None
    
    def list_tables(self) -> List[str]:
        """
        List all tables in the database
        
        Returns:
            List of table names
        """
        try:
            self.cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
            tables = [row[0] for row in self.cursor.fetchall()]
            return tables
        except Exception as e:
            logger.error(f"Failed to list tables: {e}")
            return []
    
    # Data Manipulation Operations
    
    def insert_data(self, table_name: str, data: Union[Dict[str, Any], List[Dict[str, Any]]]) -> bool:
        """
        Insert data into a table
        
        Args:
            table_name: Name of the target table
            data: Dictionary or list of dictionaries containing data to insert
            
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            if isinstance(data, dict):
                data = [data]
            
            if not data:
                return True
            
            # Get column names from first record
            columns = list(data[0].keys())
            placeholders = ', '.join(['?' for _ in columns])
            
            sql = f"INSERT INTO {table_name} ({', '.join(columns)}) VALUES ({placeholders})"
            
            for record in data:
                values = [record.get(col) for col in columns]
                self.cursor.execute(sql, values)
            
            self.connection.commit()
            
            logger.info(f"Inserted {len(data)} record(s) into table '{table_name}'")
            return True
            
        except Exception as e:
            logger.error(f"Failed to insert data into table '{table_name}': {e}")
            return False
    
    def update_data(self, table_name: str, data: Dict[str, Any], where_clause: str, where_params: List[Any] = None) -> bool:
        """
        Update data in a table
        
        Args:
            table_name: Name of the target table
            data: Dictionary containing data to update
            where_clause: WHERE clause for the update
            where_params: Parameters for the WHERE clause
            
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            set_clause = ', '.join([f"{col} = ?" for col in data.keys()])
            sql = f"UPDATE {table_name} SET {set_clause} WHERE {where_clause}"
            
            values = list(data.values())
            if where_params:
                values.extend(where_params)
            
            self.cursor.execute(sql, values)
            self.connection.commit()
            
            logger.info(f"Updated {self.cursor.rowcount} record(s) in table '{table_name}'")
            return True
            
        except Exception as e:
            logger.error(f"Failed to update data in table '{table_name}': {e}")
            return False
    
    def delete_data(self, table_name: str, where_clause: str, where_params: List[Any] = None) -> bool:
        """
        Delete data from a table
        
        Args:
            table_name: Name of the target table
            where_clause: WHERE clause for the delete
            where_params: Parameters for the WHERE clause
            
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            sql = f"DELETE FROM {table_name} WHERE {where_clause}"
            
            self.cursor.execute(sql, where_params or [])
            self.connection.commit()
            
            logger.info(f"Deleted {self.cursor.rowcount} record(s) from table '{table_name}'")
            return True
            
        except Exception as e:
            logger.error(f"Failed to delete data from table '{table_name}': {e}")
            return False
    
    def select_data(self, table_name: str, columns: str = "*", where_clause: str = None, 
                   where_params: List[Any] = None, order_by: str = None, limit: int = None) -> List[Dict[str, Any]]:
        """
        Select data from a table
        
        Args:
            table_name: Name of the source table
            columns: Columns to select (default: "*")
            where_clause: WHERE clause for filtering
            where_params: Parameters for the WHERE clause
            order_by: ORDER BY clause
            limit: Maximum number of records to return
            
        Returns:
            List of dictionaries containing the selected data
        """
        try:
            sql = f"SELECT {columns} FROM {table_name}"
            
            if where_clause:
                sql += f" WHERE {where_clause}"
            
            if order_by:
                sql += f" ORDER BY {order_by}"
            
            if limit:
                sql += f" LIMIT {limit}"
            
            self.cursor.execute(sql, where_params or [])
            rows = self.cursor.fetchall()
            
            # Get column names
            self.cursor.execute(f"PRAGMA table_info({table_name})")
            column_info = self.cursor.fetchall()
            column_names = [col[1] for col in column_info]
            
            # Convert rows to dictionaries
            result = []
            for row in rows:
                record = dict(zip(column_names, row))
                result.append(record)
            
            logger.info(f"Selected {len(result)} record(s) from table '{table_name}'")
            return result
            
        except Exception as e:
            logger.error(f"Failed to select data from table '{table_name}': {e}")
            return []
    
    # Dataset Management Operations
    
    def import_from_csv(self, csv_path: str, table_name: str, if_exists: str = 'replace') -> bool:
        """
        Import data from CSV file into a table
        
        Args:
            csv_path: Path to the CSV file
            table_name: Name of the target table
            if_exists: What to do if table exists ('replace', 'append', 'fail')
            
        Returns:
            bool: True if successful, False otherwise
        """
        if not PANDAS_AVAILABLE:
            logger.error("Pandas is required for CSV import. Install with: pip install pandas")
            return False
            
        try:
            df = pd.read_csv(csv_path)
            
            if if_exists == 'replace':
                self.drop_table(table_name)
            
            # Create table with appropriate schema
            columns = []
            for col_name, dtype in df.dtypes.items():
                if pd.api.types.is_integer_dtype(dtype):
                    sql_type = "INTEGER"
                elif pd.api.types.is_float_dtype(dtype):
                    sql_type = "REAL"
                elif pd.api.types.is_datetime64_any_dtype(dtype):
                    sql_type = "TEXT"
                else:
                    sql_type = "TEXT"
                
                col_def = ColumnDefinition(name=col_name, data_type=sql_type)
                columns.append(col_def)
            
            schema = TableSchema(name=table_name, columns=columns)
            self.create_table(schema)
            
            # Insert data
            data = df.to_dict('records')
            self.insert_data(table_name, data)
            
            logger.info(f"Successfully imported {len(data)} records from {csv_path} to table '{table_name}'")
            return True
            
        except Exception as e:
            logger.error(f"Failed to import CSV file '{csv_path}': {e}")
            return False
    
    def export_to_csv(self, table_name: str, csv_path: str) -> bool:
        """
        Export table data to CSV file
        
        Args:
            table_name: Name of the source table
            csv_path: Path for the output CSV file
            
        Returns:
            bool: True if successful, False otherwise
        """
        if not PANDAS_AVAILABLE:
            logger.error("Pandas is required for CSV export. Install with: pip install pandas")
            return False
            
        try:
            data = self.select_data(table_name)
            df = pd.DataFrame(data)
            df.to_csv(csv_path, index=False)
            
            logger.info(f"Successfully exported {len(data)} records from table '{table_name}' to {csv_path}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to export table '{table_name}' to CSV: {e}")
            return False
    
    def import_from_json(self, json_path: str, table_name: str, if_exists: str = 'replace') -> bool:
        """
        Import data from JSON file into a table
        
        Args:
            json_path: Path to the JSON file
            table_name: Name of the target table
            if_exists: What to do if table exists ('replace', 'append', 'fail')
            
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            with open(json_path, 'r') as f:
                data = json.load(f)
            
            if not isinstance(data, list):
                data = [data]
            
            if if_exists == 'replace':
                self.drop_table(table_name)
            
            # Create table with appropriate schema
            if data:
                columns = []
                for col_name, value in data[0].items():
                    if isinstance(value, int):
                        sql_type = "INTEGER"
                    elif isinstance(value, float):
                        sql_type = "REAL"
                    else:
                        sql_type = "TEXT"
                    
                    col_def = ColumnDefinition(name=col_name, data_type=sql_type)
                    columns.append(col_def)
                
                schema = TableSchema(name=table_name, columns=columns)
                self.create_table(schema)
            
            # Insert data
            self.insert_data(table_name, data)
            
            logger.info(f"Successfully imported {len(data)} records from {json_path} to table '{table_name}'")
            return True
            
        except Exception as e:
            logger.error(f"Failed to import JSON file '{json_path}': {e}")
            return False
    
    def export_to_json(self, table_name: str, json_path: str) -> bool:
        """
        Export table data to JSON file
        
        Args:
            table_name: Name of the source table
            json_path: Path for the output JSON file
            
        Returns:
            bool: True if successful, False otherwise
        """
        try:
            data = self.select_data(table_name)
            
            with open(json_path, 'w') as f:
                json.dump(data, f, indent=2, default=str)
            
            logger.info(f"Successfully exported {len(data)} records from table '{table_name}' to {json_path}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to export table '{table_name}' to JSON: {e}")
            return False
    
    # Query Execution
    
    def execute_query(self, query: str, params: List[Any] = None) -> List[Dict[str, Any]]:
        """
        Execute a raw SQL query
        
        Args:
            query: SQL query string
            params: Parameters for the query
            
        Returns:
            List of dictionaries containing query results
        """
        try:
            self.cursor.execute(query, params or [])
            
            if query.strip().upper().startswith('SELECT'):
                rows = self.cursor.fetchall()
                
                # Get column names
                column_names = [description[0] for description in self.cursor.description]
                
                # Convert rows to dictionaries
                result = []
                for row in rows:
                    record = dict(zip(column_names, row))
                    result.append(record)
                
                logger.info(f"Query executed successfully, returned {len(result)} rows")
                return result
            else:
                self.connection.commit()
                logger.info(f"Query executed successfully, {self.cursor.rowcount} rows affected")
                return []
                
        except Exception as e:
            logger.error(f"Failed to execute query: {e}")
            return []
    
    def get_table_stats(self, table_name: str) -> Dict[str, Any]:
        """
        Get statistics about a table
        
        Args:
            table_name: Name of the table
            
        Returns:
            Dictionary containing table statistics
        """
        try:
            # Get row count
            self.cursor.execute(f"SELECT COUNT(*) FROM {table_name}")
            row_count = self.cursor.fetchone()[0]
            
            # Get schema info
            schema = self.get_table_schema(table_name)
            
            stats = {
                'table_name': table_name,
                'row_count': row_count,
                'column_count': len(schema['columns']) if schema else 0,
                'columns': [col.name for col in schema['columns']] if schema else [],
                'created_at': datetime.now().isoformat()
            }
            
            return stats
            
        except Exception as e:
            logger.error(f"Failed to get stats for table '{table_name}': {e}")
            return {}


class QueryBuilder:
    """
    Fluent interface for building SQL queries
    """
    
    def __init__(self, agent: SQLAgent):
        self.agent = agent
        self.query_parts = {
            'select': [],
            'from': None,
            'where': [],
            'group_by': [],
            'having': [],
            'order_by': [],
            'limit': None
        }
        self.params = []
    
    def select(self, *columns: str) -> 'QueryBuilder':
        """Add columns to SELECT clause"""
        self.query_parts['select'].extend(columns)
        return self
    
    def from_table(self, table_name: str) -> 'QueryBuilder':
        """Set the FROM table"""
        self.query_parts['from'] = table_name
        return self
    
    def where(self, condition: str, *params: Any) -> 'QueryBuilder':
        """Add WHERE condition"""
        self.query_parts['where'].append(condition)
        self.params.extend(params)
        return self
    
    def group_by(self, *columns: str) -> 'QueryBuilder':
        """Add GROUP BY columns"""
        self.query_parts['group_by'].extend(columns)
        return self
    
    def having(self, condition: str, *params: Any) -> 'QueryBuilder':
        """Add HAVING condition"""
        self.query_parts['having'].append(condition)
        self.params.extend(params)
        return self
    
    def order_by(self, *columns: str) -> 'QueryBuilder':
        """Add ORDER BY columns"""
        self.query_parts['order_by'].extend(columns)
        return self
    
    def limit(self, count: int) -> 'QueryBuilder':
        """Set LIMIT"""
        self.query_parts['limit'] = count
        return self
    
    def build(self) -> str:
        """Build the final SQL query"""
        query = "SELECT "
        
        if self.query_parts['select']:
            query += ", ".join(self.query_parts['select'])
        else:
            query += "*"
        
        if self.query_parts['from']:
            query += f" FROM {self.query_parts['from']}"
        
        if self.query_parts['where']:
            query += " WHERE " + " AND ".join(self.query_parts['where'])
        
        if self.query_parts['group_by']:
            query += " GROUP BY " + ", ".join(self.query_parts['group_by'])
        
        if self.query_parts['having']:
            query += " HAVING " + " AND ".join(self.query_parts['having'])
        
        if self.query_parts['order_by']:
            query += " ORDER BY " + ", ".join(self.query_parts['order_by'])
        
        if self.query_parts['limit']:
            query += f" LIMIT {self.query_parts['limit']}"
        
        return query
    
    def execute(self) -> List[Dict[str, Any]]:
        """Execute the built query"""
        query = self.build()
        return self.agent.execute_query(query, self.params)


if __name__ == "__main__":
    # Example usage
    with SQLAgent("example.db") as agent:
        # Create a sample table
        columns = [
            ColumnDefinition("id", "INTEGER", primary_key=True),
            ColumnDefinition("name", "TEXT", nullable=False),
            ColumnDefinition("age", "INTEGER"),
            ColumnDefinition("email", "TEXT", unique=True)
        ]
        
        schema = TableSchema("users", columns)
        agent.create_table(schema)
        
        # Insert sample data
        sample_data = [
            {"name": "Alice", "age": 30, "email": "alice@example.com"},
            {"name": "Bob", "age": 25, "email": "bob@example.com"},
            {"name": "Charlie", "age": 35, "email": "charlie@example.com"}
        ]
        
        agent.insert_data("users", sample_data)
        
        # Query data using QueryBuilder
        query_builder = QueryBuilder(agent)
        results = (query_builder
                  .select("name", "age")
                  .from_table("users")
                  .where("age > ?", 25)
                  .order_by("age DESC")
                  .execute())
        
        print("Query results:")
        for row in results:
            print(row)
        
        # Get table statistics
        stats = agent.get_table_stats("users")
        print(f"\nTable statistics: {stats}")