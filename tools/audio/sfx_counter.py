"""Watt's counter between two nights: a till that is older than he is, a drawer full of lamps, a doorbell. And the tricks he sells, when you use them."""
import numpy as np

from sfx_cards import FX, fx, near
from sfx_core import MAINS, Mix, N, T, burst, colour, curve, decay, drift, grains, hz, lp, modes, norm, peak, pulse, resonate, room, svf, tap, white
from sfx_matter import air, cloth, crackle, filament, finger, friction, glass, mains, musicbox, snap, spring, squeak, switch, wood
from sfx_phone import cup
from sfx_table import around

TIN = np.array([380, 640, 1010, 1490, 2270, 3150, 4420])
COIN = np.array([3180, 5230, 6900, 8450])


# ---------------------------------------------------------------- things that lie on the counter
def coin(r, size=1.0, sec=.22):
    """One coin set down on wood. It rings twice, because nobody sets a coin down once."""
    m = Mix(sec)
    ring = COIN * size * r.uniform(.99, 1.01, 4)
    for t, g in ((0, 1.0), (.031, .45)):
        m.add(norm(resonate(tap(.00012, N(sec - t), .4), ring, [.13, .09, .05, .03], [1, .8, .5, .3])) * g, t)
        m.add(norm(burst(.03, r, [-30, -18, -8, -2, 0, -3, -8, -16], [16, 14, 11, 9, 7, 5, 3, 2])) * g, t, -7)
    return norm(m.out)


def key_press(r, pitch=1.0):
    """A key of the till goes down: tin levers, all at once."""
    m = Mix(.09)
    m.add(norm(resonate(tap(.0002, N(.07), .3), TIN * pitch * r.uniform(.97, 1.03, 7), [.03, .028, .025, .02, .015, .01, .007], r.uniform(.4, 1, 7))), 0, -3)
    m.add(norm(burst(.05, r, [-12, -5, 0, -2, -4, -5, -9, -15], [30, 26, 20, 15, 10, 7, 5, 4], rise=.0001)), 0, 0)
    return norm(m.out)


def needles(r, sec, pitch=1.0):
    """The head of a small printer runs over the paper: nine needles, a ribbon, and gaps where the words end."""
    x, t = np.zeros(N(sec) + N(.02)), 0.0
    while t < sec:
        strike = tap(.00016, hard=.4)
        at = N(t)
        x[at:at + len(strike)] += strike * r.uniform(.5, 1) * (r.random() < .86)
        t += r.uniform(.93, 1.07) / (540 * pitch)
    return norm(resonate(x, np.array([1080, 1730, 2650, 3900, 5600]) * pitch, [.007, .006, .005, .004, .003], [1, .9, .7, .45, .25]))


def rolling(r, sec, tone, opens):
    """A drawer on wooden rails."""
    n = N(sec)
    shape = pulse(n, sec * .8, sec * .8, sec * .2) if opens else pulse(n, sec * .25, sec * .25, sec * .75)
    rumble = colour(n, r, [(90, -6), (200, 0), (450, -2), (1000, -8), (2400, -16), (6000, -30)])
    return norm(rumble * np.clip(1 + .6 * drift(n, r, 40, 1), .1, 2.2) * shape * tone)


# ---------------------------------------------------------------- buying, selling, moving lamps
@fx('shop_buy', 3, peak=-8, loud=-21, floor=-54)
def shop_buy(v, r):
    """ka-DING. One key, the bell, the drawer jumps out, and the coins in it get a fright."""
    m = Mix(1.1, 2)
    m.add(key_press(r, around(1, .06, v, 3)), 0, -4, .1)
    out = .050
    m.add(rolling(r, .15, 1, True), out, -9, .1)
    m.add(cup(r, 1318.5, ((0, 1.0),), .95, (1, 3.93, 4.25, 5.6, 7.6), (.5, .9, .5, .3, .2), [.85, .45, .36, .24, .15]), out + .004, -6, .2)
    m.add(norm(burst(.14, r, [-7, -1, 0, -2, -5, -8, -12, -18], [60, 50, 40, 30, 20, 14, 9, 6], rise=.0002)), out + .150, -4, .1)
    m.add(wood(r, .5, .95, .22), out + .151, -6, .1)
    for i in range(4):
        m.add(coin(r, r.uniform(.9, 1.12), .16), out + .158 + .021 * i + r.uniform(0, .008), -17 - 2 * i, -.1 + .1 * i)
    return room(m.out, -19, 'shop', trim=-54)


@fx('shop_sell', 2, peak=-8, loud=-22, floor=-54)
def shop_sell(v, r):
    """tink-tk, ka-dong. Your lamp lies down among the others, and the till says the same as always, only lower."""
    m = Mix(1.0, 2)
    for i, t in enumerate((0, .042, .078)):
        m.add(glass(r, 1750 * r.uniform(.88, 1.35), .15, .30, .7, .4), t + r.uniform(0, .006) * (i > 0), -8 - 5 * i, -.15 + .12 * i)
    m.add(key_press(r, around(.80, .05, v, 2)), .115, -7, .1)
    m.add(cup(r, 880, ((0, 1.0),), .95, (1, 3.93, 4.25, 5.6, 7.6), (.6, .9, .5, .3, .2), [.70, .40, .32, .22, .14]), .150, -5, .2)
    m.add(wood(r, .35, .9, .22), .152, -8, .1)
    return room(m.out, -19, 'shop', trim=-54)


@fx('shop_swap', 4, peak=-13, loud=-26, floor=-54)
def shop_swap(v, r):
    """eek-eek, tk. A bulb is turned into its socket: two turns of the wrist, contact, and a breath of light."""
    m = Mix(.6, 2)
    t = 0.0
    for i in range(2):
        d = around(.072, .12, v, 4) * (1 - .1 * i)
        n = N(d)
        low = around(900, .08, v, 4) * (1 + .13 * i)
        m.add(norm(squeak(n, r, curve([(0, low), (d, low * 1.28)], n), pulse(n, d * .55, d * .55, d * .45), .45, .35)), t, -9, .1)
        m.add(norm(friction(n, r, pulse(n, d * .5, d * .5, d * .5), .2, .9, .8)), t, -15, .1)
        t += d + .028
    m.add(switch(r, .9, .06, .007), t, -3, .1)
    m.add(glass(r, around(2700, .06, v, 4), .10, .22, .8, .5), t, -12, .1)
    k = N(.24)
    m.add(norm(svf(mains(k, r, MAINS, 1.0, .4), 500 + 1600 * decay(k, .3), .9, 'low') * pulse(k, .03, .03, .20)), t + .004, -14, .1)
    m.add(musicbox(float(hz((81, 76, 83, 78)[v - 1])), .3, 1, r, soft=.8), t + .006, -17, .1)
    return room(m.out, -19, 'shop', trim=-54)


@fx('shop_others', 3, peak=-9, loud=-22, floor=-54)
def shop_others(v, r):
    """ding! rrrrr, tk-tink, tk-tink, tk-tink, tk-tink. The bell on the counter, a cable runs over its wheel, and four other lamps swing in."""
    m = Mix(1.3, 2)
    m.add(finger(r, .05), 0, -10, -.1)
    m.add(cup(r, 1760, ((0, 1.0),), 1.0, (1, 2.74, 3.92, 5.4, 7.3), (.9, .8, .5, .3, .2), [.62, .34, .26, .18, .12]), .002, -4, -.1)
    n = N(.40)
    beads = grains(n, r, 190, pulse(n, .10, .10, .30), 1.5)
    m.add(norm(resonate(beads, TIN[2:] * 1.25, [.016, .014, .012, .010, .008], [1, .9, .7, .5, .3])), .07, -14, curve([(0, .6), (.40, -.6)], n))
    for i in range(4):
        t, side = .165 + .082 * i + r.uniform(0, .014), -.51 + .34 * i
        size = around(2150, .07, v, 3) * r.uniform(.86, 1.2)
        m.add(switch(r, 1.15, .05, .007), t, -13, side)
        m.add(glass(r, size, .17, .32, .75, .45), t + .008, -10 - i, side)
        m.add(glass(r, size * 1.01, .12, .22, .6, .3), t + .17 + r.uniform(0, .03), -20 - i, side)                # and it swings back
    return room(m.out, -18, 'shop', trim=-54)


@fx('shop_drawer', 2, peak=-11, loud=-25, floor=-54)
def shop_drawer(v, r):
    """In order: tk-grrr-tok, the drawer comes out and everything made of glass in it rolls to the front. grr-TOK, it goes in."""
    m = Mix(.8, 2)
    if v == 1:
        m.add(switch(r, .75, .06, .010), 0, -9, .1)
        m.add(rolling(r, .17, 1, True), .014, -5, .1)
        m.add(wood(r, .5, 1.08, .2), .172, -5, .1)
        for i in range(4):
            m.add(glass(r, 1900 * r.uniform(.85, 1.5), .11, .25, .7, r.uniform(.25, .5)), .13 + .035 * i + r.uniform(0, .016), -14 - 1.6 * i, r.uniform(-.2, .4))
        return room(m.out, -19, 'shop', trim=-54)
    m.add(rolling(r, .13, 1, False), 0, -7, .1)
    m.add(wood(r, .5, .82, .24), .118, -3, .1)
    m.add(norm(burst(.12, r, [-4, 0, -1, -4, -8, -12, -18, -26], [60, 46, 34, 24, 16, 11, 7, 5], rise=.0003)), .118, -5, .1)
    m.add(glass(r, 2300, .08, .2, .6, .3), .135, -20, .2)
    return room(m.out, -19, 'shop', trim=-54)


@fx('shop_receipt', 3, peak=-17, loud=-30, floor=-50, firm=0)
def shop_receipt(v, r):
    """zrt zrrt zt zrrt zrt zt zrrt. Watt's little printer needs seven lines for whatever he has to say."""
    m = Mix(.5)
    for line in range(7):
        m.add(needles(r, r.uniform(.026, .044), around(1, .05, v, 3) * (1 + .012 * line)), .060 * line, -r.uniform(0, 3))
        m.add(switch(r, 1.5, .02, .005), .060 * line + .049, -13)
    return room(m.out, -21, 'shop', trim=-50)


@fx('shop_pocket', 3, peak=-12, loud=-26, floor=-54, firm=0)
def shop_pocket(v, r):
    """fwp-dmp. A small thing falls into a deep pocket."""
    m = Mix(.4)
    n = N(.13)
    m.add(norm(cloth(n, r, pulse(n, .045, .045, .08), .45)), 0, -5)
    lands = .064
    m.add(norm(burst(.09, r, [-7, 0, -1, -5, -11, -18, -26, -36], [60, 50, 36, 24, 15, 9, 6, 4], rise=.0010)), lands, -2)
    m.add(wood(r, .3, around(1.45, .10, v, 3), .10), lands + .001, -9)
    k = N(.09)
    m.add(norm(cloth(k, r, pulse(k, .02, .02, .07), .6)), lands + .035, -14)
    return room(m.out, -21, 'shop', trim=-54)


@fx('shop_sticker', 2, peak=-9, loud=-22, floor=-54)
def shop_sticker(v, r):
    """krrrip. pat. A sticker comes off its paper and is pressed down with a thumb."""
    m = Mix(.8, 2)
    d = around(.15, .12, v, 2)
    n = N(d)
    speed = curve([(0, .35), (d * .3, .5), (d, 1.15)], n, .006)
    glue = svf(grains(n, r, curve([(0, 420), (d, 1900)], n), speed, 2.4), curve([(0, 1300), (d, 3300)], n), 1.4, 'band')
    m.add(norm(glue), 0, -5, -.1)
    m.add(norm(friction(n, r, speed, .35, .8, .5)), 0, -13, -.1)
    press = d + .10
    m.add(finger(r), press, -1, .05)
    m.add(snap(r, .35, .9, 2, .07), press, -6, .05)
    m.add(wood(r, .25, 1.15, .2), press + .001, -8, .05)
    k = N(.07)
    m.add(norm(friction(k, r, pulse(k, .025, .025, .045), .7)), press + .045, -18, .1)                     # one rub with the thumb
    for i, note in enumerate((88, 93)):
        m.add(musicbox(float(hz(note)), .35, 1, r, soft=.7), press + .06 + .05 * i, -18 - 2 * i, .15)
    return room(m.out, -20, 'shop', trim=-54)


@fx('shop_leave', 2, peak=-8, loud=-22, floor=-52, fout=.05)
def shop_leave(v, r):
    """The door, the bell above it, a mouthful of night air, and the door again."""
    m = Mix(1.9, 2)
    m.add(switch(r, .55, .1, .018), 0, -12, .3)
    m.add(wood(r, .3, .8, .3, 1.3), .012, -10, .3)
    swings = ((.05, 1.0), (.20, .5), (.33, .7), (.60, .35), (.80, .45)) if v == 1 else ((.05, .9), (.17, .6), (.38, .75), (.66, .3), (.84, .4))
    m.add(cup(r, 1568, swings, 1.6, (1, 3.17, 3.36, 5.39, 6.46), (.4, .7, .8, .35, .25), [1.1, .55, .5, .3, .2]), 0, -3, .3)
    n = N(.8)
    m.add(norm(air(n, r, curve([(0, 340), (.4, 620), (.8, 380)], n), pulse(n, .35, .35, .45), .7, .8)), .05, -17, .35)
    m.add(wood(r, .4, .72, .4, 1.4), .74, -5, .3)
    m.add(norm(burst(.16, r, [-3, 0, -2, -6, -11, -16, -22, -30], [80, 60, 42, 28, 18, 12, 8, 5], rise=.0006)), .74, -5, .3)
    m.add(switch(r, .5, .1, .014), .752, -14, .3)
    return room(m.out, -16, 'shop', trim=-54)


# ---------------------------------------------------------------- the tricks that had no sound of their own yet
@fx('t_magnifier', peak=-9, loud=-22, firm=0)
def t_magnifier(v, r):
    """fwp, tiiing. A lens comes out of its cloth and catches the light."""
    m = Mix(.9, 2)
    n = N(.10)
    m.add(norm(cloth(n, r, pulse(n, .05, .05, .05), .7)), 0, -8, -.1)
    k = N(.7)
    lens = np.array([1760, 2637, 4698, 6271])
    m.add(norm(modes(k, lens, [.55, .40, .20, .12], [1, .55, .3, .15], glide=1 + .10 * np.clip(T(k) / .16, 0, 1) - .04)), .09, -5, .1)
    m.add(norm(modes(k, lens * 1.003, [.55, .40, .20, .12], [1, .55, .3, .15])), .09, -12, -.3)
    return near(m.out, -18)


@fx('t_plugs', peak=-9, loud=-22, firm=0)
def t_plugs(v, r):
    """skwp. skwp. Pardon?"""
    m = Mix(.6, 2)
    for t, side, low in ((0, -.7, 640), (.17, .7, 760)):
        n = N(.075)
        m.add(norm(squeak(n, r, curve([(0, low), (.075, low * 1.7)], n), pulse(n, .05, .05, .025), .3, .3, ((900, 6), (1700, 5)))), t, -7, side)
        k = N(.06)
        m.add(norm(modes(k, [330, 560], [.045, .03], [1, .5], glide=1 - .35 * np.clip(T(k) / .04, 0, 1))), t + .072, -2, side)
    return near(m.out, -20)


@fx('t_gloves', peak=-7, loud=-21)
def t_gloves(v, r):
    """eeeek-FWAP. Rubber gloves, all the way up to the elbow."""
    m = Mix(.7, 2)
    n = N(.20)
    m.add(norm(squeak(n, r, curve([(0, 420), (.20, 830)], n), pulse(n, .16, .16, .04), .5, .4, ((1100, 6), (2100, 7)))), 0, -11)
    m.add(norm(burst(.12, r, [-10, -5, -1, 0, -2, -5, -10, -18], [50, 40, 28, 20, 14, 9, 6, 4], rise=.0001)), .205, 0)
    k = N(.16)
    m.add(norm(modes(k, [196, 370, 640], [.11, .06, .035], [1, .7, .4], glide=1 + .5 * decay(k, .08))), .205, -4)
    m.add(snap(r, .7, .8, 0, .06), .205, -6)
    return near(m.out, -18)


@fx('t_box', peak=-8, loud=-21, firm=.5)
def t_box(v, r):
    """A carton of bulbs is shaken and opened, and they all look up."""
    m = Mix(1.2, 2)
    for i in range(3):                                                                                    # shaken
        t = .085 * i
        m.add(wood(r, .2, 1.5 * (1 + .05 * i), .1), t, -9, -.1)
        for _ in range(3):
            m.add(glass(r, r.uniform(1800, 3000), .07, .2, .6, .3), t + r.uniform(0, .04), -15 - r.uniform(0, 4), r.uniform(-.5, .5))
    n = N(.09)
    m.add(norm(friction(n, r, pulse(n, .05, .05, .04), .3, .7, .5)), .27, -9)                                 # the lid
    m.add(snap(r, .5, 1.25, 3), .35, -6)
    for i, note in enumerate((69, 76, 81, 88)):                                                           # and light
        m.add(musicbox(float(hz(note)), .6, 1, r, soft=.5), .40 + .045 * i, -8 - i, -.4 + .27 * i)
    k = N(.45)
    m.add(norm(svf(mains(k, r), curve([(0, 300), (.12, 2400), (.45, 500)], k), .9, 'low') * pulse(k, .10, .10, .34)), .38, -11)
    return near(m.out, -18)


@fx('t_coffee', peak=-9, loud=-22, firm=0)
def t_coffee(v, r):
    """A cup, a pot, and the note that climbs while the cup is getting full."""
    m = Mix(1.3, 2)
    m.add(cup(r, 1175, ((0, 1.0),), .4, (1, 2.7, 3.4, 5.1, 6.6), (.8, .8, .5, .3, .2), [.20, .14, .10, .07, .05]), 0, -9, -.1)
    n = N(.70)
    rises = curve([(0, 520), (.70, 1250)], n, exp=True)
    pour = grains(n, r, 900, pulse(n, .10, .10, .55), 1.6)
    m.add(norm(svf(pour, rises, 7, 'band')), .10, -4, .05)
    m.add(norm(svf(pour, rises * 2.1, 5, 'band')), .10, -13, .05)
    m.add(norm(lp(white(n, r), 700) * pulse(n, .10, .10, .55)), .10, -20)
    for t, f in ((.80, 980), (.90, 1240)):                                                                # the last two drops
        k = N(.07)
        m.add(norm(modes(k, [f], [.05], [1], glide=1 + .6 * np.clip(T(k) / .045, 0, 1) ** 2)), t, -9)
    return near(m.out, -18)


@fx('t_alarm', peak=-9, loud=-22, floor=-52, firm=0)
def t_alarm(v, r):
    """drrrrrring-CLAP. A small alarm clock with two bells and a hammer that cannot decide. A hand ends it."""
    m = Mix(1.1, 2)
    t = 0.0
    while t < .52:
        for f, side in ((1980, -.35), (2210, .35)):
            m.add(norm(resonate(tap(.0002, N(.2), .2), np.array([f, f * 2.32, f * 3.9]) * r.uniform(.998, 1.002, 3), [.15, .08, .04], [1, .5, .25])), t, -9 - r.uniform(0, 2) - 5 * (t < .03), side)
            t += .021 * r.uniform(.92, 1.08)
    m.add(finger(r), .53, -3)
    m.add(wood(r, .3, 1.2, .2), .531, -4)
    m.add(norm(peak(spring(r, 520, 17, .1, .3, .4, .05), 1200, 5, 1)), .56, -22)
    return near(m.out, -18)
