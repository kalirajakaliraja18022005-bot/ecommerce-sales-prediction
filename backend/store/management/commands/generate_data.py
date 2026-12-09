import random
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from faker import Faker
from store.models import Category, Product, Customer, Order, OrderItem

fake = Faker()

PRODUCT_IMAGES = {
    'Smartphone': [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1592286927505-1def25115558?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=300&h=300&fit=crop',
    ],
    'Headphones': [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=300&h=300&fit=crop',
    ],
    'Laptop': [
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1602080858428-57174f9431cf?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=300&h=300&fit=crop',
    ],
    'Smartwatch': [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1544117519-31a4b719223d?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=300&h=300&fit=crop',
    ],
    'T-Shirt': [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=300&h=300&fit=crop',
    ],
    'Jeans': [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1475178626620-a4d074967452?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1519734166295-8e39ccaacb15?w=300&h=300&fit=crop',
    ],
    'Jacket': [
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=300&h=300&fit=crop',
    ],
    'Novel': [
        'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1541963463532-d68292c34b19?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=300&h=300&fit=crop',
    ],
    'Textbook': [
        'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1531988042231-d39a9cc12a9a?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=300&fit=crop',
    ],
    'Mixer Grinder': [
        'https://images.unsplash.com/photo-1585515320310-259814833e62?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1622480916113-9000ac49b79d?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1591810293513-8c4b0f9e5e7a?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1600335895229-6e75511892c8?w=300&h=300&fit=crop',
    ],
    'Cookware Set': [
        'https://images.unsplash.com/photo-1584990347449-a5d9f800a783?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1584947608044-e9959b0ebd15?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1556909114-44e3e70034e2?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=300&h=300&fit=crop',
    ],
    'Sneakers': [
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=300&h=300&fit=crop',
    ],
    'Sandals': [
        'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1562273138-f46be4ebdf33?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1622560481156-01a7f36f0e4b?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=300&h=300&fit=crop',
    ],
    'Face Cream': [
        'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1567721913486-6585f069b332?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=300&h=300&fit=crop',
    ],
    'Perfume': [
        'https://images.unsplash.com/photo-1541643600914-78b084683601?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=300&h=300&fit=crop',
        'https://images.unsplash.com/photo-1615397587950-3d1a2b4d8b4c?w=300&h=300&fit=crop',
    ],
}

DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=300&h=300&fit=crop'


class Command(BaseCommand):
    help = 'Generate fake e-commerce data'

    def handle(self, *args, **kwargs):
        self.stdout.write("Clearing old data...")
        OrderItem.objects.all().delete()
        Order.objects.all().delete()
        Product.objects.all().delete()
        Customer.objects.all().delete()
        Category.objects.all().delete()

        # 1. Categories
        category_names = ['Electronics', 'Clothing', 'Books', 'Home & Kitchen', 'Footwear', 'Beauty']
        categories = [Category.objects.create(name=name) for name in category_names]
        self.stdout.write(f"Created {len(categories)} categories")

        # 2. Products (per category, with realistic price ranges)
        product_data = {
            'Electronics': [('Smartphone', 8000, 60000), ('Headphones', 500, 5000), ('Laptop', 25000, 90000), ('Smartwatch', 1500, 15000)],
            'Clothing': [('T-Shirt', 300, 1200), ('Jeans', 800, 3000), ('Jacket', 1500, 5000)],
            'Books': [('Novel', 150, 600), ('Textbook', 300, 1500)],
            'Home & Kitchen': [('Mixer Grinder', 1500, 6000), ('Cookware Set', 1000, 4000)],
            'Footwear': [('Sneakers', 800, 4000), ('Sandals', 300, 1200)],
            'Beauty': [('Face Cream', 200, 1000), ('Perfume', 500, 3000)],
        }

        products = []
        for cat in categories:
            for name, low, high in product_data.get(cat.name, []):
                image_list = PRODUCT_IMAGES.get(name, [])
                for i in range(5):  # 5 variants per product type
                    img = image_list[i % len(image_list)] if image_list else DEFAULT_IMAGE
                    p = Product.objects.create(
                        category=cat,
                        name=f"{fake.company()} {name}",
                        brand=fake.company(),
                        description=fake.sentence(),
                        price=round(random.uniform(low, high), 2),
                        stock=random.randint(0, 200),
                        rating=round(random.uniform(2.5, 5.0), 1),
                        image_url=img
                    )
                    products.append(p)
        self.stdout.write(f"Created {len(products)} products")

        # 3. Customers
        customers = []
        for _ in range(60):
            c = Customer.objects.create(
                name=fake.name(),
                email=fake.unique.email(),
                phone=fake.phone_number()[:15],
                address=fake.address(),
                city=fake.city()
            )
            customers.append(c)
        self.stdout.write(f"Created {len(customers)} customers")

        # 4. Orders + OrderItems (spread over last 12 months, some customers order more = high-value/loyal, some order once = churn-risk)
        statuses = ['Delivered', 'Delivered', 'Delivered', 'Shipped', 'Pending', 'Cancelled']
        order_count = 0
        for customer in customers:
            num_orders = random.choices([1, 2, 3, 5, 8, 12], weights=[30, 25, 20, 15, 7, 3])[0]
            for _ in range(num_orders):
                days_ago = random.randint(0, 365)
                order_date = timezone.now() - timedelta(days=days_ago)
                order = Order.objects.create(
                    customer=customer,
                    status=random.choice(statuses),
                    total_amount=0
                )
                Order.objects.filter(id=order.id).update(order_date=order_date)

                num_items = random.randint(1, 4)
                total = 0
                chosen_products = random.sample(products, num_items)
                for prod in chosen_products:
                    qty = random.randint(1, 3)
                    item_price = prod.price
                    OrderItem.objects.create(order=order, product=prod, quantity=qty, price=item_price)
                    total += item_price * qty

                Order.objects.filter(id=order.id).update(total_amount=total)
                order_count += 1

        self.stdout.write(self.style.SUCCESS(f"Done! Created {order_count} orders."))