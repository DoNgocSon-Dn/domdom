"""Phụ kiện gắn với khớp tay phải. Gốc ở lòng bàn tay, +Y lên, +Z ra trước."""


def keeper_mitten(box, gem, side):
    """Rounded cream mitten. The handle passes through the center of the palm."""
    cream, light, gold = "#ffefcf", "#fff9e6", "#ee903a"
    gem(0, .14, -.34, 3.84, 3.29, 3.74, cream)
    gem(0, .05, .31, 3.78, 3.13, 2.87, light)
    gem(-side*1.45, .06, .71, 1.6, 1.78, 1.86, cream)
    # Tiny four-point knitted star, slightly towards the outside of the glove.
    box(side*.27, .11, 1.77, .43, 1.68, .24, gold)
    box(side*.27, .11, 1.78, 1.38, .45, .24, gold)
    box(side*.27, .11, 1.86, .77, .83, .16, "#ffc85b")
    box(side*.27, .11, 1.97, .38, .39, .1, "#fff197")


def hand_prop(id, box, gem, rod):
    if id != "den":
        return
    gold, brass, bronze = "#ffbf45", "#a45a2c", "#4d2732"

    # Hai nửa thanh xách gặp nhau đúng trục xoay trong lòng bàn tay.
    for s in (-1, 1):
        rod((0, 0, 0), (s * 2.55, 0, 0), .76, gold)
    for s in (-1, 1):
        rod((s * 2.45, .26, 0), (s * 1.75, -3.17, 0), .77, bronze)
        rod((s * 2.45, .13, .28), (s * 1.75, -3.1, .28), .49, gold)
    box(0, -2.86, 0, 3.7, .65, 3.25, brass, .7)
    box(0, -3.27, 0, 4.8, .56, 4.8, gold, .8)
    box(0, -3.61, 0, 4.28, .38, 4.28, bronze, .64)

    # Hai dải kính hổ phách và bốn ô sáng đọc được ở mọi góc quay.
    box(0, -5.3, 0, 3.62, 3.22, 3.62, "#ff9c16", .65)
    box(0, -5.3, 0, 3.74, 2.47, 3.74, "#ffdf4a", .69)
    for s in (-1, 1):
        gem(0, -5.3, s * 1.86, 1.75, 2.38, .52, "#fffdd2")
        gem(s * 1.86, -5.3, 0, .52, 2.38, 1.75, "#fffdd2")
        for v in (-1, 1):
            box(v * 1.68, -5.3, s * 1.68, .56, 3.41, .56, brass)
    box(0, -7.06, 0, 4.65, .58, 4.65, gold, .78)
    box(0, -7.56, 0, 3.86, .57, 3.86, bronze, .71)
