#!/usr/bin/env python3
"""
Simple SQL Agent Example

This script demonstrates basic SQL Agent functionality without requiring pandas.
"""

from sql_agent import SQLAgent, ColumnDefinition, TableSchema, QueryBuilder


def main():
    print("SQL Management Agent - Simple Example")
    print("=" * 50)
    
    # Create an agent with an in-memory database
    with SQLAgent() as agent:
        print("\n1. Creating a 'products' table...")
        
        # Define table schema
        columns = [
            ColumnDefinition("id", "INTEGER", primary_key=True),
            ColumnDefinition("name", "TEXT", nullable=False),
            ColumnDefinition("category", "TEXT", nullable=False),
            ColumnDefinition("price", "REAL", nullable=False),
            ColumnDefinition("stock", "INTEGER", default_value="0"),
            ColumnDefinition("is_active", "BOOLEAN", default_value="1")
        ]
        
        schema = TableSchema("products", columns)
        
        if agent.create_table(schema):
            print("✓ Table 'products' created successfully")
        
        print("\n2. Inserting sample product data...")
        
        products_data = [
            {"name": "Laptop", "category": "Electronics", "price": 999.99, "stock": 50},
            {"name": "Mouse", "category": "Electronics", "price": 29.99, "stock": 200},
            {"name": "Desk Chair", "category": "Furniture", "price": 199.99, "stock": 30},
            {"name": "Monitor", "category": "Electronics", "price": 299.99, "stock": 75},
            {"name": "Office Desk", "category": "Furniture", "price": 399.99, "stock": 20},
            {"name": "Keyboard", "category": "Electronics", "price": 79.99, "stock": 150}
        ]
        
        if agent.insert_data("products", products_data):
            print(f"✓ Inserted {len(products_data)} products")
        
        print("\n3. Querying data with basic SELECT...")
        
        # Get all products
        all_products = agent.select_data("products")
        print(f"Total products: {len(all_products)}")
        
        # Get electronics only
        electronics = agent.select_data(
            "products", 
            where_clause="category = ?", 
            where_params=["Electronics"]
        )
        print(f"Electronics products: {len(electronics)}")
        
        print("\n4. Using QueryBuilder for complex queries...")
        
        # Find expensive products (> $100)
        query_builder = QueryBuilder(agent)
        expensive_products = (query_builder
                            .select("name", "price", "stock")
                            .from_table("products")
                            .where("price > ?", 100)
                            .order_by("price DESC")
                            .execute())
        
        print("Expensive products (> $100):")
        for product in expensive_products:
            print(f"  - {product['name']}: ${product['price']:.2f} (Stock: {product['stock']})")
        
        # Group by category
        print("\n5. Category summary using QueryBuilder...")
        query_builder = QueryBuilder(agent)
        category_summary = (query_builder
                          .select("category", "COUNT(*) as product_count", "AVG(price) as avg_price")
                          .from_table("products")
                          .group_by("category")
                          .order_by("product_count DESC")
                          .execute())
        
        print("Products by category:")
        for summary in category_summary:
            print(f"  - {summary['category']}: {summary['product_count']} products, avg price: ${summary['avg_price']:.2f}")
        
        print("\n6. Updating product data...")
        
        # Update stock for laptops
        agent.update_data("products", {"stock": 45}, "name = ?", ["Laptop"])
        print("✓ Updated laptop stock to 45")
        
        # Show updated laptop info
        laptop_info = agent.select_data("products", where_clause="name = ?", where_params=["Laptop"])
        if laptop_info:
            laptop = laptop_info[0]
            print(f"  Laptop: ${laptop['price']:.2f}, Stock: {laptop['stock']}")
        
        print("\n7. Adding a new column...")
        
        # Add a 'description' column
        desc_column = ColumnDefinition("description", "TEXT")
        if agent.alter_table_add_column("products", desc_column):
            print("✓ Added 'description' column")
        
        # Update some products with descriptions
        agent.update_data("products", {"description": "High-performance laptop"}, "name = ?", ["Laptop"])
        agent.update_data("products", {"description": "Wireless optical mouse"}, "name = ?", ["Mouse"])
        
        print("\n8. Final product list with descriptions...")
        final_products = agent.select_data("products", order_by="name")
        for product in final_products:
            desc = product.get('description', 'No description')
            print(f"  - {product['name']}: ${product['price']:.2f} - {desc}")
        
        print("\n9. Table statistics...")
        stats = agent.get_table_stats("products")
        print(f"Table: {stats['table_name']}")
        print(f"Rows: {stats['row_count']}")
        print(f"Columns: {stats['column_count']}")
        print(f"Column names: {', '.join(stats['columns'])}")
        
        print("\n" + "=" * 50)
        print("✓ SQL Agent demonstration completed successfully!")
        print("\nThe agent provides:")
        print("• Table creation and schema management")
        print("• Data insertion, updating, and querying")
        print("• Fluent QueryBuilder interface")
        print("• Column addition and schema modification")
        print("• Comprehensive error handling and logging")


if __name__ == "__main__":
    main()