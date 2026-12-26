from festpass import Order, unit_price, total


def test_day_pass_price():
    assert unit_price("day", 10) == 499


def test_early_bird_discount():
    assert unit_price("full", 45) == 1019.15


def test_single_ticket_total_includes_gst():
    assert total(Order(["day"], days_before=5)) == 588.82


def test_coupon_is_flat_off_before_gst():
    assert total(Order(["full"], days_before=5, coupon="CAMPUS50")) == 1355.82
