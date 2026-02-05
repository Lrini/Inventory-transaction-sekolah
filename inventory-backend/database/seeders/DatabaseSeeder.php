<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Category;
use App\Models\Level;
use App\Models\Item;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // Create admin user
        User::create([
            'name' => 'Admin',
            'email' => 'admin@inventory.com',
            'password' => Hash::make('password')
        ]);

        // Create categories
        $categories = [
            ['name' => 'Electronics', 'description' => 'Electronic items and gadgets'],
            ['name' => 'Clothing', 'description' => 'Apparel and fashion items'],
            ['name' => 'Food & Beverage', 'description' => 'Food and drink products'],
            ['name' => 'Books', 'description' => 'Books and publications'],
            ['name' => 'Home & Garden', 'description' => 'Home and garden supplies']
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }

        // Create levels
        $levels = [
            ['name' => 'Premium', 'description' => 'High-end premium products'],
            ['name' => 'Standard', 'description' => 'Standard quality products'],
            ['name' => 'Economy', 'description' => 'Budget-friendly products']
        ];

        foreach ($levels as $level) {
            Level::create($level);
        }

        // Create sample items
        $items = [
            [
                'name' => 'Wireless Mouse',
                'description' => 'Ergonomic wireless mouse',
                'price' => 25.99,
                'stock' => 50,
                'category_id' => 1,
                'level_id' => 2
            ],
            [
                'name' => 'USB-C Cable',
                'description' => 'Fast charging USB-C cable',
                'price' => 12.99,
                'stock' => 100,
                'category_id' => 1,
                'level_id' => 2
            ],
            [
                'name' => 'Cotton T-Shirt',
                'description' => 'Comfortable cotton t-shirt',
                'price' => 19.99,
                'stock' => 75,
                'category_id' => 2,
                'level_id' => 2
            ],
            [
                'name' => 'Coffee Beans',
                'description' => 'Premium arabica coffee beans',
                'price' => 15.99,
                'stock' => 30,
                'category_id' => 3,
                'level_id' => 1
            ],
            [
                'name' => 'Programming Book',
                'description' => 'Learn programming fundamentals',
                'price' => 39.99,
                'stock' => 20,
                'category_id' => 4,
                'level_id' => 1
            ]
        ];

        foreach ($items as $item) {
            Item::create($item);
        }
    }
}
