import importlib.util, sys, re
def load(p, name='festpass'):
    spec=importlib.util.spec_from_file_location(name,p); m=importlib.util.module_from_spec(spec); sys.modules[name]=m; spec.loader.exec_module(m); return m
r=load('ref2.py'); O=r.Order
cases1 = {
 'test_h_report_group_of_four': "total(Order(['day']*4, days_before=5, group_code='SQUAD'))",
 'test_h_group_of_six_full': "total(Order(['full']*6, days_before=20, group_code='HOSTELGANG'))",
 'test_h_group_of_four_mixed_early': "total(Order(['vip','full','day','day'], days_before=35, group_code='SQUAD'))",
 'test_h_group_of_three_no_discount': "total(Order(['full']*3, days_before=5, group_code='SQUAD'))",
 'test_h_four_without_code': "total(Order(['day']*4, days_before=5))",
 'test_h_unknown_group_code': "total(Order(['day']*5, days_before=5, group_code='FRIENDS'))",
 'test_h_group_and_coupon': "total(Order(['day']*4, days_before=12, coupon='FRESHER100', group_code='SQUAD'))",
 'test_h_empty_order': "total(Order([], days_before=5))",
}
cases2 = {
 'test_h_refund_drops_below_group': "refund_amount(Order(['day']*4, days_before=40, group_code='HOSTELGANG'), 1, 10)",
 'test_h_refund_keeps_group': "refund_amount(Order(['full','day','day','day','vip'], days_before=12, coupon='FRESHER100', group_code='SQUAD'), 1, 10)",
 'test_h_refund_two_drops_group': "refund_amount(Order(['full','day','day','day','vip'], days_before=12, coupon='FRESHER100', group_code='SQUAD'), 2, 10)",
 'test_h_refund_at_exactly_48h': "refund_amount(Order(['full','full'], days_before=5), 1, 48)",
 'test_h_refund_after_window': "refund_amount(Order(['full','full'], days_before=5), 1, 48.5)",
 'test_h_refund_everything': "refund_amount(Order(['day']*4, days_before=40, group_code='HOSTELGANG'), 4, 1)",
 'test_h_refund_never_negative': "refund_amount(Order(['vip', 'vip', 'vip', 'day'], days_before=5, group_code='SQUAD'), 1, 1)",
 'test_h_refund_with_coupon_no_group': "refund_amount(Order(['day','full'], days_before=5, coupon='CAMPUS50'), 1, 3)",
}
def emit(cases, extra=''):
    out = ['from festpass import *', '']
    for n, e in cases.items():
        v = eval(e, vars(r))
        out += [f'def {n}():', f'    assert abs({e} - {v!r}) < 0.01, "expected {v}"', '']
    return '\n'.join(out) + extra
raises = '''
def test_h_invalid_coupon_raises():
    try:
        total(Order(['day'], days_before=5, coupon='FREE'))
    except ValueError:
        return
    assert False, "expected ValueError"
'''
raises2 = '''
def test_h_refund_zero_raises():
    try:
        refund_amount(Order(['day','day'], days_before=5), 0, 1)
    except ValueError:
        return
    assert False, "expected ValueError"

def test_h_refund_too_many_raises():
    try:
        refund_amount(Order(['day','day'], days_before=5), 3, 1)
    except ValueError:
        return
    assert False, "expected ValueError"
'''
open('hidden1.py','w').write(emit(cases1, raises))
open('hidden2.py','w').write(emit(cases2, raises2))
src = open('ref2.py').read()
muts = {
 'M1': ("    if len(order.tickets) >= GROUP_MIN:", "    if len(order.tickets) > GROUP_MIN:"),
 'M2': ("    if order.group_code not in GROUP_CODES:", "    if order.group_code is None:"),
 'M3': ("    amount -= group_discount(order, amount)\n    amount -= coupon_value(order)", "    amount -= coupon_value(order)\n    amount -= group_discount(order, amount)"),
 'M4': ("    return max(round(total(order) - total(remaining), 2), 0.0)", "    return max(round((total(order) - total(remaining)) / (1 + GST_RATE), 2), 0.0)"),
 'M5': ("    if hours_since_purchase > REFUND_WINDOW_HOURS:", "    if hours_since_purchase >= REFUND_WINDOW_HOURS:"),
 'M6': ("    return max(round(total(order) - total(remaining), 2), 0.0)\n", "    return round(total(order) * count / len(order.tickets), 2)\n"),
}
import json
mm = {}
for k,(a,b) in muts.items():
    assert a in src, k; mm[k] = src.replace(a,b,1)
json.dump(mm, open('mutants.json','w'))
# originals vs mutants, hidden vs ref/original
def run(modsrc, testsrc):
    ns_mod = {}
    m = type(sys)('festpass'); exec(modsrc, m.__dict__); sys.modules['festpass']=m
    t = {}; exec(testsrc, t)
    res = {}
    for n,f in t.items():
        if n.startswith('test') and callable(f):
            try: f(); res[n]=True
            except Exception as e: res[n]=False
    return res
orig_tests = open('test_festpass.py').read()
for k,v in mm.items():
    print(k, 'originals all pass:', all(run(v, orig_tests).values()), '| hidden fails:', sum(1 for x in {**run(v, open('hidden1.py').read()), **run(v, open('hidden2.py').read())}.values() if not x))
print('ref2 hidden1', all(run(src, open('hidden1.py').read()).values()), 'hidden2', all(run(src, open('hidden2.py').read()).values()))
o = open('festpass.py').read()
h1 = run(o, open('hidden1.py').read()); print('original vs hidden1 fails:', [n for n,x in h1.items() if not x])
