"""
Generate synthetic customer data for demo
"""

import json
from datetime import datetime, timedelta
import random

# Generate 12 synthetic customer profiles
customers = [
    {
        "user_id": "user_001",
        "name": "Rahul Sharma",
        "phone": "+91-9876543210",
        "email": "rahul.sharma@email.com",
        "demographics": {
            "age": 28,
            "gender": "male",
            "location": "Mumbai",
            "occupation": "Software Engineer"
        },
        "loyalty": {
            "tier": "gold",
            "points": 6500,
            "total_orders": 12,
            "total_spent": 89750,
            "joined_date": "2024-03-15"
        },
        "preferences": {
            "favorite_brands": ["Raymond", "Blackberrys", "Peter England"],
            "preferred_colors": ["black", "blue", "white"],
            "size": "M",
            "budget_range": "2000-5000",
            "style_preference": "formal"
        },
        "purchase_history": [
            {
                "order_id": "ORD20240315001",
                "date": "2024-11-20",
                "items": ["Black Blazer", "White Shirt", "Trousers"],
                "total": 8997
            },
            {
                "order_id": "ORD20240415002",
                "date": "2024-10-15",
                "items": ["Formal Shoes"],
                "total": 2999
            }
        ],
        "device_preferences": ["mobile", "whatsapp"],
        "last_active": "2025-12-05T10:30:00Z"
    },
    {
        "user_id": "user_002",
        "name": "Priya Patel",
        "phone": "+91-9876543211",
        "email": "priya.patel@email.com",
        "demographics": {
            "age": 32,
            "gender": "female",
            "location": "Delhi",
            "occupation": "Marketing Manager"
        },
        "loyalty": {
            "tier": "platinum",
            "points": 12500,
            "total_orders": 24,
            "total_spent": 185000,
            "joined_date": "2023-08-10"
        },
        "preferences": {
            "favorite_brands": ["Zara", "H&M", "Mango"],
            "preferred_colors": ["black", "red", "navy"],
            "size": "S",
            "budget_range": "3000-8000",
            "style_preference": "western"
        },
        "purchase_history": [
            {
                "order_id": "ORD20240820003",
                "date": "2024-11-25",
                "items": ["Black Dress", "Heels"],
                "total": 12500
            }
        ],
        "device_preferences": ["web", "mobile"],
        "last_active": "2025-12-04T18:45:00Z"
    },
    {
        "user_id": "user_003",
        "name": "Amit Kumar",
        "phone": "+91-9876543212",
        "email": "amit.kumar@email.com",
        "demographics": {
            "age": 25,
            "gender": "male",
            "location": "Bangalore",
            "occupation": "Startup Founder"
        },
        "loyalty": {
            "tier": "silver",
            "points": 2800,
            "total_orders": 6,
            "total_spent": 42000,
            "joined_date": "2024-06-20"
        },
        "preferences": {
            "favorite_brands": ["Allen Solly", "Louis Philippe"],
            "preferred_colors": ["blue", "grey", "white"],
            "size": "L",
            "budget_range": "1500-4000",
            "style_preference": "smart-casual"
        },
        "purchase_history": [
            {
                "order_id": "ORD20240920004",
                "date": "2024-09-20",
                "items": ["Casual Blazer", "Chinos"],
                "total": 6500
            }
        ],
        "device_preferences": ["whatsapp", "telegram"],
        "last_active": "2025-12-05T09:15:00Z"
    },
    {
        "user_id": "user_004",
        "name": "Sneha Reddy",
        "phone": "+91-9876543213",
        "email": "sneha.reddy@email.com",
        "demographics": {
            "age": 29,
            "gender": "female",
            "location": "Hyderabad",
            "occupation": "HR Professional"
        },
        "loyalty": {
            "tier": "gold",
            "points": 5200,
            "total_orders": 10,
            "total_spent": 72000,
            "joined_date": "2024-01-12"
        },
        "preferences": {
            "favorite_brands": ["AND", "W", "FabIndia"],
            "preferred_colors": ["black", "beige", "olive"],
            "size": "M",
            "budget_range": "2500-6000",
            "style_preference": "ethnic-fusion"
        },
        "purchase_history": [],
        "device_preferences": ["web", "mobile"],
        "last_active": "2025-12-03T14:20:00Z"
    },
    {
        "user_id": "user_005",
        "name": "Vikram Singh",
        "phone": "+91-9876543214",
        "email": "vikram.singh@email.com",
        "demographics": {
            "age": 35,
            "gender": "male",
            "location": "Pune",
            "occupation": "Business Analyst"
        },
        "loyalty": {
            "tier": "bronze",
            "points": 450,
            "total_orders": 2,
            "total_spent": 8500,
            "joined_date": "2024-10-05"
        },
        "preferences": {
            "favorite_brands": [],
            "preferred_colors": ["black", "navy"],
            "size": "XL",
            "budget_range": "3000-7000",
            "style_preference": "formal"
        },
        "purchase_history": [],
        "device_preferences": ["mobile"],
        "last_active": "2025-12-05T11:00:00Z"
    }
]

# Add 7 more customers (total 12)
for i in range(6, 13):
    customers.append({
        "user_id": f"user_{i:03d}",
        "name": f"Customer {i}",
        "phone": f"+91-987654{3210 + i}",
        "email": f"customer{i}@email.com",
        "demographics": {
            "age": random.randint(22, 45),
            "gender": random.choice(["male", "female"]),
            "location": random.choice(["Mumbai", "Delhi", "Bangalore", "Chennai", "Kolkata"]),
            "occupation": random.choice(["Engineer", "Manager", "Designer", "Consultant", "Entrepreneur"])
        },
        "loyalty": {
            "tier": random.choice(["bronze", "silver", "gold"]),
            "points": random.randint(100, 4000),
            "total_orders": random.randint(1, 8),
            "total_spent": random.randint(5000, 50000),
            "joined_date": "2024-" + str(random.randint(1, 12)).zfill(2) + "-" + str(random.randint(1, 28)).zfill(2)
        },
        "preferences": {
            "favorite_brands": random.sample(["Raymond", "Arrow", "H&M", "Zara", "Allen Solly"], 2),
            "preferred_colors": random.sample(["black", "blue", "white", "grey", "navy"], 2),
            "size": random.choice(["S", "M", "L", "XL"]),
            "budget_range": random.choice(["1000-3000", "2000-5000", "3000-8000"]),
            "style_preference": random.choice(["formal", "casual", "smart-casual"])
        },
        "purchase_history": [],
        "device_preferences": random.sample(["mobile", "web", "whatsapp"], 2),
        "last_active": f"2025-12-{random.randint(1, 5):02d}T{random.randint(9, 20):02d}:{random.randint(0, 59):02d}:00Z"
    })

# Save to JSON file
with open('synthetic_customers.json', 'w', encoding='utf-8') as f:
    json.dump(customers, f, indent=2, ensure_ascii=False)

print(f"✅ Generated {len(customers)} synthetic customer profiles")
print("📁 Saved to: synthetic_customers.json")
