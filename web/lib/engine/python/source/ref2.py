"""FestPass — ticket pricing for Spandan '26, our college fest.

Prices are in rupees. An order is priced in this order:
  1. each ticket's unit price (early-bird discount if bought 30+ days before)
  2. group discount on the subtotal (10% for groups of 4 or more, with a group code)
  3. coupon (flat rupees off the order)
  4. GST on what's left
The total never goes below zero and is rounded to 2 decimal places.
"""
from dataclasses import dataclass, field

BASE_PRICE = {"day": 499, "full": 1199, "vip": 2499}
EARLY_BIRD_DAYS = 30          # bought this many days (or more) before the fest
EARLY_BIRD_DISCOUNT = 0.15
GROUP_MIN = 4                 # groups of 4 or more get the group discount
GROUP_DISCOUNT = 0.10
GROUP_CODES = {"SQUAD", "HOSTELGANG"}
COUPONS = {"CAMPUS50": 50, "FRESHER100": 100}
GST_RATE = 0.18


@dataclass
class Order:
    tickets: list                      # e.g. ["day", "day", "full"]
    days_before: int                   # days between purchase and the fest
    coupon: str | None = None
    group_code: str | None = None


def unit_price(kind: str, days_before: int) -> float:
    if kind not in BASE_PRICE:
        raise ValueError(f"unknown ticket type: {kind}")
    price = BASE_PRICE[kind]
    if days_before >= EARLY_BIRD_DAYS:
        price = price * (1 - EARLY_BIRD_DISCOUNT)
    return round(price, 2)


def subtotal(order: Order) -> float:
    return round(sum(unit_price(t, order.days_before) for t in order.tickets), 2)


def group_discount(order: Order, amount: float) -> float:
    if order.group_code not in GROUP_CODES:
        return 0.0
    if len(order.tickets) >= GROUP_MIN:
        return round(amount * GROUP_DISCOUNT, 2)
    return 0.0


def coupon_value(order: Order) -> float:
    if order.coupon is None:
        return 0.0
    if order.coupon not in COUPONS:
        raise ValueError(f"invalid coupon: {order.coupon}")
    return float(COUPONS[order.coupon])


def total(order: Order) -> float:
    if not order.tickets:
        return 0.0
    amount = subtotal(order)
    amount -= group_discount(order, amount)
    amount -= coupon_value(order)
    amount = max(amount, 0.0)
    return round(amount * (1 + GST_RATE), 2)


REFUND_WINDOW_HOURS = 48


def refund_amount(order: Order, count: int, hours_since_purchase: float) -> float:
    """Refund the last `count` tickets of the order."""
    if count < 1 or count > len(order.tickets):
        raise ValueError("can only refund between 1 and all of the tickets")
    if hours_since_purchase > REFUND_WINDOW_HOURS:
        return 0.0
    remaining = Order(order.tickets[:-count], order.days_before, order.coupon, order.group_code)
    return max(round(total(order) - total(remaining), 2), 0.0)
