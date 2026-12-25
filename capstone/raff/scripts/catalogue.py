"""Writes an invented catalogue: python3 scripts/catalogue.py 200000 > catalogue.csv
A few rows are broken on purpose, to see what the importer does with them."""
import random
import sys

random.seed(7)
WORDS = "البحر بيت تاريخ حديقة خبز خرائط دفتر رسائل صوت علم قطار مطبخ مقدمة نافذة ليل نهر جبل طريق شجرة قمر".split()
AUTHORS = ["لينا حداد", "سامر نجم", "هدى الخطيب", "ماهر عيسى", "رنا صالح", "عمر زيدان", "نادر حمدان"]


def isbn(i):
    digits = f"9799{i:08d}"  # numbers that belong to nobody today
    total = sum(int(d) * (3 if place % 2 else 1) for place, d in enumerate(digits))
    return digits + str(-total % 10)


print("isbn,title,author,price,stock")
for i in range(1, int(sys.argv[1]) + 1):
    number, price = isbn(1000 + i), f"{random.randint(300, 2500) / 100:.2f}"
    if i % 50_000 == 17:
        price = "-" + price
    if i % 60_000 == 23:
        number = ""
    if i % 90_000 == 5:
        number = number[:-1] + str((int(number[-1]) + 1) % 10)
    print(f"{number},{random.choice(WORDS)} {random.choice(WORDS)} {i},{random.choice(AUTHORS)},{price},{random.randint(0, 40)}")
