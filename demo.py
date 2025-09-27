#!/usr/bin/env python3
"""
SQL Agent Demo Script

This script demonstrates the capabilities of the SQL Management Agent
with various examples of table and dataset management operations.
"""

import os
import json
from sql_agent import SQLAgent, ColumnDefinition, TableSchema, QueryBuilder


def create_sample_data():
    """Create sample CSV and JSON files for demonstration"""
    
    # Sample CSV data
    csv_data = """id,name,department,salary,hire_date
1,Alice Johnson,Engineering,75000,2020-01-15
2,Bob Smith,Marketing,65000,2019-03-22
3,Charlie Brown,Engineering,80000,2021-06-10
4,Diana Prince,Sales,70000,2020-11-05
5,Eve Wilson,Engineering,72000,2022-02-14"""
    
    with open('employees.csv', 'w') as f:
        f.write(csv_data)
    
    # Sample JSON data
    json_data = [
        {"product_id": 101, "name": "Laptop", "category": "Electronics", "price": 999.99, "stock": 50},
        {"product_id": 102, "name": "Mouse", "category": "Electronics", "price": 29.99, "stock": 200},
        {"product_id": 103, "name": "Desk Chair", "category": "Furniture", "price": 199.99, "stock": 30},
        {"product_id": 104, "name": "Monitor", "category": "Electronics", "price": 299.99, "stock": 75},
        {"product_id": 105, "name": "Office Desk", "category": "Furniture", "price": 399.99, "stock": 20}
    ]
    
    with open('products.json', 'w') as f:
        json.dump(json_data, f, indent=2)
    
    print("✓ Sample data files created (employees.csv, products.json)")


def demo_basic_operations():
    """Demonstrate basic SQL operations"""
    print("\n" + "="*60)
    print("DEMO 1: Basic SQL Operations")
    print("="*60)
    
    with SQLAgent("demo.db") as agent:
        # Create a users table
        print("\n1. Creating 'users' table...")
        columns = [
            ColumnDefinition("id", "INTEGER", primary_key=True),
            ColumnDefinition("username", "TEXT", nullable=False, unique=True),
            ColumnDefinition("email", "TEXT", nullable=False),
            ColumnDefinition("age", "INTEGER"),
            ColumnDefinition("is_active", "BOOLEAN", default_value="1")
        ]
        
        schema = TableSchema("users", columns)
        agent.create_table(schema)
        print("✓ Table 'users' created successfully")
        
        # Insert sample data
        print("\n2. Inserting sample data...")
        users_data = [
            {"username": "alice", "email": "alice@example.com", "age": 28, "is_active": 1},
            {"username": "bob", "email": "bob@example.com", "age": 32, "is_active": 1},
            {"username": "charlie", "email": "charlie@example.com", "age": 25, "is_active": 0},
            {"username": "diana", "email": "diana@example.com", "age": 30, "is_active": 1}
        ]
        
        agent.insert_data("users", users_data)
        print(f"✓ Inserted {len(users_data)} users")
        
        # Query data
        print("\n3. Querying active users...")
        active_users = agent.select_data("users", where_clause="is_active = ?", where_params=[1])
        print("Active users:")
        for user in active_users:
            print(f"  - {user['username']} ({user['email']}) - Age: {user['age']}")
        
        # Update data
        print("\n4. Updating user age...")
        agent.update_data("users", {"age": 29}, "username = ?", ["alice"])
        print("✓ Updated Alice's age to 29")
        
        # Add new column
        print("\n5. Adding 'last_login' column...")
        last_login_col = ColumnDefinition("last_login", "TEXT")
        agent.alter_table_add_column("users", last_login_col)
        print("✓ Added 'last_login' column")
        
        # Show final data
        print("\n6. Final user data:")
        all_users = agent.select_data("users")
        for user in all_users:
            print(f"  - {user['username']}: {user['email']}, Age: {user['age']}, Active: {user['is_active']}")


def demo_query_builder():
    """Demonstrate the QueryBuilder fluent interface"""
    print("\n" + "="*60)
    print("DEMO 2: Query Builder Fluent Interface")
    print("="*60)
    
    with SQLAgent("demo.db") as agent:
        # Create a more complex table for demonstration
        print("\n1. Creating 'orders' table...")
        order_columns = [
            ColumnDefinition("order_id", "INTEGER", primary_key=True),
            ColumnDefinition("customer_id", "INTEGER", nullable=False),
            ColumnDefinition("product_name", "TEXT", nullable=False),
            ColumnDefinition("quantity", "INTEGER", nullable=False),
            ColumnDefinition("unit_price", "REAL", nullable=False),
            ColumnDefinition("order_date", "TEXT", nullable=False),
            ColumnDefinition("status", "TEXT", default_value="'pending'")
        ]
        
        order_schema = TableSchema("orders", order_columns)
        agent.create_table(order_schema)
        
        # Insert sample orders
        orders_data = [
            {"customer_id": 1, "product_name": "Laptop", "quantity": 1, "unit_price": 999.99, "order_date": "2023-01-15"},
            {"customer_id": 2, "product_name": "Mouse", "quantity": 2, "unit_price": 29.99, "order_date": "2023-01-16"},
            {"customer_id": 1, "product_name": "Monitor", "quantity": 1, "unit_price": 299.99, "order_date": "2023-01-17"},
            {"customer_id": 3, "product_name": "Keyboard", "quantity": 1, "unit_price": 79.99, "order_date": "2023-01-18"},
            {"customer_id": 2, "product_name": "Laptop", "quantity": 1, "unit_price": 999.99, "order_date": "2023-01-19"}
        ]
        
        agent.insert_data("orders", orders_data)
        print(f"✓ Inserted {len(orders_data)} orders")
        
        # Demonstrate QueryBuilder
        print("\n2. Using QueryBuilder for complex queries...")
        
        # Query 1: Orders over $100
        print("\n   Query 1: Orders with total value over $100")
        query_builder = QueryBuilder(agent)
        expensive_orders = (query_builder
                          .select("order_id", "customer_id", "product_name", "quantity", "unit_price")
                          .from_table("orders")
                          .where("quantity * unit_price > ?", 100)
                          .order_by("unit_price DESC")
                          .execute())
        
        for order in expensive_orders:
            total = order['quantity'] * order['unit_price']
            print(f"     Order {order['order_id']}: {order['product_name']} x{order['quantity']} = ${total:.2f}")
        
        # Query 2: Customer order summary
        print("\n   Query 2: Customer order summary")
        query_builder = QueryBuilder(agent)
        customer_summary = (query_builder
                          .select("customer_id", "COUNT(*) as order_count", "SUM(quantity * unit_price) as total_spent")
                          .from_table("orders")
                          .group_by("customer_id")
                          .order_by("total_spent DESC")
                          .execute())
        
        for summary in customer_summary:
            print(f"     Customer {summary['customer_id']}: {summary['order_count']} orders, ${summary['total_spent']:.2f} total")


def demo_dataset_management():
    """Demonstrate dataset import/export capabilities"""
    print("\n" + "="*60)
    print("DEMO 3: Dataset Management (Import/Export)")
    print("="*60)
    
    with SQLAgent("demo.db") as agent:
        # Import from CSV
        print("\n1. Importing data from CSV...")
        success = agent.import_from_csv("employees.csv", "employees")
        if success:
            print("✓ Successfully imported employees from CSV")
            
            # Show imported data
            employees = agent.select_data("employees")
            print(f"   Imported {len(employees)} employees:")
            for emp in employees[:3]:  # Show first 3
                print(f"     - {emp['name']} ({emp['department']}) - ${emp['salary']}")
            if len(employees) > 3:
                print(f"     ... and {len(employees) - 3} more")
        
        # Import from JSON
        print("\n2. Importing data from JSON...")
        success = agent.import_from_json("products.json", "products")
        if success:
            print("✓ Successfully imported products from JSON")
            
            # Show imported data
            products = agent.select_data("products")
            print(f"   Imported {len(products)} products:")
            for prod in products[:3]:  # Show first 3
                print(f"     - {prod['name']} (${prod['price']}) - Stock: {prod['stock']}")
            if len(products) > 3:
                print(f"     ... and {len(products) - 3} more")
        
        # Export to different formats
        print("\n3. Exporting data to different formats...")
        
        # Export employees to JSON
        agent.export_to_json("employees", "employees_export.json")
        print("✓ Exported employees to JSON")
        
        # Export products to CSV
        agent.export_to_csv("products", "products_export.csv")
        print("✓ Exported products to CSV")
        
        # Show table statistics
        print("\n4. Table statistics:")
        tables = agent.list_tables()
        for table in tables:
            stats = agent.get_table_stats(table)
            print(f"   {table}: {stats['row_count']} rows, {stats['column_count']} columns")


def demo_advanced_operations():
    """Demonstrate advanced SQL operations"""
    print("\n" + "="*60)
    print("DEMO 4: Advanced Operations")
    print("="*60)
    
    with SQLAgent("demo.db") as agent:
        # Create related tables
        print("\n1. Creating related tables with foreign keys...")
        
        # Customers table
        customer_columns = [
            ColumnDefinition("customer_id", "INTEGER", primary_key=True),
            ColumnDefinition("name", "TEXT", nullable=False),
            ColumnDefinition("email", "TEXT", unique=True),
            ColumnDefinition("phone", "TEXT")
        ]
        customer_schema = TableSchema("customers", customer_columns)
        agent.create_table(customer_schema)
        
        # Orders table with foreign key
        order_columns = [
            ColumnDefinition("order_id", "INTEGER", primary_key=True),
            ColumnDefinition("customer_id", "INTEGER", nullable=False),
            ColumnDefinition("order_date", "TEXT", nullable=False),
            ColumnDefinition("total_amount", "REAL", nullable=False)
        ]
        order_constraints = ["FOREIGN KEY (customer_id) REFERENCES customers(customer_id)"]
        order_schema = TableSchema("orders", order_columns, order_constraints)
        agent.create_table(order_schema)
        
        print("✓ Created customers and orders tables with foreign key relationship")
        
        # Insert related data
        customers_data = [
            {"customer_id": 1, "name": "John Doe", "email": "john@example.com", "phone": "555-0101"},
            {"customer_id": 2, "name": "Jane Smith", "email": "jane@example.com", "phone": "555-0102"},
            {"customer_id": 3, "name": "Bob Johnson", "email": "bob@example.com", "phone": "555-0103"}
        ]
        
        orders_data = [
            {"customer_id": 1, "order_date": "2023-01-15", "total_amount": 150.00},
            {"customer_id": 1, "order_date": "2023-02-10", "total_amount": 75.50},
            {"customer_id": 2, "order_date": "2023-01-20", "total_amount": 200.00},
            {"customer_id": 3, "order_date": "2023-03-05", "total_amount": 99.99}
        ]
        
        agent.insert_data("customers", customers_data)
        agent.insert_data("orders", orders_data)
        print("✓ Inserted related data")
        
        # Complex JOIN query
        print("\n2. Executing complex JOIN query...")
        join_query = """
        SELECT c.name, c.email, COUNT(o.order_id) as order_count, SUM(o.total_amount) as total_spent
        FROM customers c
        LEFT JOIN orders o ON c.customer_id = o.customer_id
        GROUP BY c.customer_id, c.name, c.email
        ORDER BY total_spent DESC
        """
        
        results = agent.execute_query(join_query)
        print("Customer order summary:")
        for row in results:
            print(f"   {row['name']} ({row['email']}): {row['order_count']} orders, ${row['total_spent']:.2f} total")
        
        # Schema inspection
        print("\n3. Schema inspection...")
        schema = agent.get_table_schema("customers")
        print("Customers table schema:")
        for col in schema['columns']:
            pk = " (PRIMARY KEY)" if col.primary_key else ""
            nullable = " NOT NULL" if not col.nullable else ""
            print(f"   - {col.name}: {col.data_type}{nullable}{pk}")


def cleanup_demo_files():
    """Clean up demo files"""
    files_to_remove = [
        "demo.db",
        "employees.csv",
        "products.json",
        "employees_export.json",
        "products_export.csv"
    ]
    
    print("\n" + "="*60)
    print("CLEANUP")
    print("="*60)
    
    for file in files_to_remove:
        if os.path.exists(file):
            os.remove(file)
            print(f"✓ Removed {file}")


def main():
    """Run all demonstrations"""
    print("SQL Management Agent - Comprehensive Demo")
    print("="*60)
    
    try:
        # Create sample data files
        create_sample_data()
        
        # Run demonstrations
        demo_basic_operations()
        demo_query_builder()
        demo_dataset_management()
        demo_advanced_operations()
        
        print("\n" + "="*60)
        print("DEMO COMPLETED SUCCESSFULLY!")
        print("="*60)
        print("\nThe SQL Management Agent provides:")
        print("✓ Complete table management (CREATE, ALTER, DROP)")
        print("✓ Data manipulation (INSERT, UPDATE, DELETE, SELECT)")
        print("✓ Dataset import/export (CSV, JSON)")
        print("✓ Fluent query builder interface")
        print("✓ Schema management and validation")
        print("✓ Advanced SQL operations and JOINs")
        print("✓ Comprehensive error handling and logging")
        
    except Exception as e:
        print(f"\n❌ Demo failed with error: {e}")
        import traceback
        traceback.print_exc()
    
    finally:
        # Clean up
        cleanup_demo_files()


if __name__ == "__main__":
    main()