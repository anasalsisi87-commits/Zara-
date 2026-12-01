/* =====================================================ZARA VIP - MAIN JAVASCRIPTCart + Search + Favorites + Order Calculator===================================================== */
document.addEventListener("DOMContentLoaded", function () {
    "use strict";
    /* ========================= STORAGE ========================= */
    const CART_KEY = "zara_vip_cart";
    const FAVORITES_KEY = "zara_vip_favorites";
    function readStorage(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value ?? fallback;
        } catch (error) {
            return fallback;
        }
    }

    let cart = readStorage(CART_KEY, []);
    let favorites = readStorage(FAVORITES_KEY, []);

    if (!Array.isArray(cart)) cart = [];
    if (!Array.isArray(favorites)) favorites = [];

    function saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartCount();
    }

    function saveFavorites() {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        updateFavoriteButtons();
    }
    /* ========================= STYLES ========================= */
    const style = document.createElement("style");
    style.textContent = `
        .zara-action-btn {
            width: 100%;
            padding: 12px;
            margin-top: 10px;
            border: 1px solid #111;
            background: #111;
            color: #fff;
            cursor: pointer;
            font-size: 14px;
            transition: .25s;
        }

        .zara-action-btn:hover {
            background: #fff;
            color: #111;
        }

        .zara-favorite-btn {
            position: absolute;
            top: 12px;
            left: 12px;
            z-index: 2;
            width: 38px;
            height: 38px;
            border: 1px solid #ddd;
            border-radius: 50%;
            background: #fff;
            color: #111;
            font-size: 22px;
            cursor: pointer;
        }

        .zara-favorite-btn.active {
            color: #d00;
        }

        .zara-modal {
            position: fixed;
            inset: 0;
            z-index: 100000;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 15px;
            background: rgba(0,0,0,.65);
        }

        .zara-modal.open {
            display: flex;
        }

        .zara-modal-box {
            position: relative;
            width: 100%;
            max-width: 650px;
            max-height: 85vh;
            overflow-y: auto;
            padding: 25px;
            background: #fff;
            color: #111;
        }

        .zara-modal-box h2 {
            margin-bottom: 20px;
            text-align: center;
        }

        .zara-close {
            position: absolute;
            top: 10px;
            left: 12px;
            border: none;
            background: none;
            font-size: 28px;
            cursor: pointer;
        }

        .zara-cart-item {
            display: grid;
            grid-template-columns: 75px 1fr auto;
            align-items: center;
            gap: 12px;
            padding: 12px 0;
            border-bottom: 1px solid #ddd;
        }

        .zara-cart-item img {
            width: 75px;
            height: 90px;
            object-fit: cover;
        }

        .zara-cart-item h3 {
            font-size: 15px;
            margin-bottom: 5px;
        }

        .zara-cart-item p {
            font-size: 13px;
            color: #555;
        }

        .zara-quantity {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-top: 8px;
        }

        .zara-quantity button,
        .zara-remove {
            padding: 4px 9px;
            border: 1px solid #ccc;
            background: #fff;
            cursor: pointer;
        }

        .zara-remove {
            color: #b00020;
            margin-top: 6px;
        }

        .zara-total {
            margin-top: 20px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
        }

        .zara-total p {
            margin: 8px 0;
        }

        .zara-field {
            width: 100%;
            padding: 12px;
            margin: 8px 0;
            border: 1px solid #ccc;
            font: inherit;
        }

        .zara-notice {
            position: fixed;
            bottom: 20px;
            left: 50%;
            z-index: 100001;
            max-width: 90%;
            transform: translateX(-50%);
            padding: 13px 22px;
            background: #111;
            color: #fff;
            text-align: center;
            box-shadow: 0 5px 20px #0002;
        }

        .zara-empty {
            padding: 25px 5px;
            text-align: center;
            color: #777;
        }

        .zara-hidden {
            display: none !important;
        }

        @media (max-width: 500px) {
            .zara-modal-box {
                padding: 20px 14px;
            }

            .zara-cart-item {
                grid-template-columns: 60px 1fr;
            }

            .zara-cart-item img {
                width: 60px;
                height: 75px;
            }

            .zara-cart-item > div:last-child {
                grid-column: 2;
            }
        }
    `;
    document.head.appendChild(style);
    /* ========================= NOTIFICATIONS ========================= */
    function notify(message) {
        const oldNotice = document.querySelector(".zara-notice");
        if (oldNotice) oldNotice.remove();

        const notice = document.createElement("div");
        notice.className = "zara-notice";
        notice.textContent = message;

        document.body.appendChild(notice);

        window.setTimeout(function () {
            notice.remove();
        }, 2500);
    }
    /* ========================= PRODUCTS ========================= */
    const productCards = Array.from(
        document.querySelectorAll(".product-card")
    );

    const products = productCards.map(function (card, index) {
        const image = card.querySelector("img");
        const nameElement = card.querySelector("h3");
        const priceElement = card.querySelector("p");

        const name =
            nameElement?.textContent.trim() ||
            image?.alt ||
            "منتج ZARA";

        const imageSrc = image?.getAttribute("src") || "";

        const priceText = priceElement?.textContent || "";
        const price = Number(
            priceText.replace(/[^\d.]/g, "")
        ) || 0;

        const id = imageSrc
            ? imageSrc + "|" + name
            : name + "|" + index;

        return {
            id,
            name,
            price,
            image: imageSrc,
            card
        };
    });

    function getProduct(id) {
        return products.find(function (product) {
            return product.id === id;
        });
    }

    function money(amount) {
        return amount.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " EGP";
    }
    /* ========================= CART BUTTONS ========================= */
    productCards.forEach(function (card, index) {

        const product = products[index];
        const imageBox = card.querySelector(".product-img");

        if (!product || !imageBox) return;

        if (!card.querySelector(".zara-action-btn")) {
            const addButton = document.createElement("button");

            addButton.className = "zara-action-btn";
            addButton.type = "button";
            addButton.textContent = "إضافة إلى السلة";

            addButton.addEventListener("click", function (event) {
                event.stopPropagation();
                addToCart(product.id);
            });

            card.appendChild(addButton);
        }

        if (!imageBox.querySelector(".zara-favorite-btn")) {
            const favoriteButton = document.createElement("button");

            favoriteButton.className = "zara-favorite-btn";
            favoriteButton.type = "button";
            favoriteButton.setAttribute(
                "aria-label",
                "إضافة إلى المفضلة"
            );
            favoriteButton.textContent = "♡";

            favoriteButton.addEventListener("click", function (event) {
                event.preventDefault();
                event.stopPropagation();
                toggleFavorite(product.id);
            });

            imageBox.appendChild(favoriteButton);
        }
    });

    function addToCart(id) {
        const product = getProduct(id);
        if (!product) return;

        const existing = cart.find(function (item) {
            return item.id === id;
        });

        if (existing) {
            existing.quantity++;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }

        saveCart();
        notify("تمت إضافة المنتج إلى السلة");
    }

    function updateCartCount() {
        const count = cart.reduce(function (sum, item) {
            return sum + item.quantity;
        }, 0);

        document.querySelectorAll(".nav-icons a").forEach(function (link) {
            if (link.textContent.includes("السلة")) {
                link.textContent = "السلة (" + count + ")";
            }
        });
    }
    /* ========================= FAVORITES ========================= */
    function toggleFavorite(id) {
        if (favorites.includes(id)) {
            favorites = favorites.filter(function (item) {
                return item !== id;
            });

            notify("تم حذف المنتج من المفضلة");
        } else {
            favorites.push(id);
            notify("تمت إضافة المنتج إلى المفضلة");
        }

        saveFavorites();
    }

    function updateFavoriteButtons() {
        productCards.forEach(function (card, index) {
            const button = card.querySelector(".zara-favorite-btn");
            const product = products[index];

            if (!button || !product) return;

            const active = favorites.includes(product.id);

            button.classList.toggle("active", active);
            button.textContent = active ? "♥" : "♡";
        });
    }
    /* ========================= MODAL CREATION ========================= */
    const modal = document.createElement("div");
    modal.className = "zara-modal";
    modal.innerHTML = `
        <div class="zara-modal-box" role="dialog" aria-modal="true">
            <button type="button" class="zara-close"
                aria-label="إغلاق">&times;</button>
            <div class="zara-modal-content"></div>
        </div>
    `;

    document.body.appendChild(modal);

    const modalContent = modal.querySelector(".zara-modal-content");

    function openModal() {
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        modal.classList.remove("open");
        document.body.style.overflow = "";
    }

    modal.querySelector(".zara-close").addEventListener(
        "click",
        closeModal
    );

    modal.addEventListener("click", function (event) {
        if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeModal();
    });
    /* ========================= CART VIEW ========================= */
    function renderCart() {
        let subtotal = cart.reduce(function (sum, item) {
            return sum + item.price * item.quantity;
        }, 0);

        const shipping = subtotal === 0 || subtotal >= 3000 ? 0 : 75;

        modalContent.innerHTML = `
            <h2>سلة مشتريات ZARA</h2>
            <div class="zara-cart-list"></div>

            <div class="zara-total">
                <p>إجمالي المنتجات:
                    <strong>${money(subtotal)}</strong>
                </p>
                <p>الشحن:
                    <strong>${shipping === 0 ? "مجاني" : money(shipping)}</strong>
                </p>
                <p>الإجمالي النهائي:
                    <strong>${money(subtotal + shipping)}</strong>
                </p>

                <button type="button" class="zara-action-btn"
                    data-action="checkout">
                    إتمام الطلب
                </button>

                <button type="button" class="zara-action-btn"
                    data-action="clear-cart">
                    إفراغ السلة
                </button>
            </div>
        `;

        const list = modalContent.querySelector(".zara-cart-list");

        if (cart.length === 0) {
            list.innerHTML = `
                <p class="zara-empty">سلة المشتريات فارغة حاليًا.</p>
            `;
        } else {
            cart.forEach(function (item) {
                const row = document.createElement("div");
                row.className = "zara-cart-item";

                const image = document.createElement("img");
                image.src = item.image;
                image.alt = item.name;

                const details = document.createElement("div");

                const title = document.createElement("h3");
                title.textContent = item.name;

                const price = document.createElement("p");
                price.textContent = money(item.price);

                const quantity = document.createElement("div");
                quantity.className = "zara-quantity";

                const minus = document.createElement("button");
                minus.type = "button";
                minus.textContent = "−";
                minus.setAttribute("aria-label", "تقليل الكمية");
                minus.addEventListener("click", function () {
                    changeQuantity(item.id, -1);
                });

                const number = document.createElement("span");
                number.textContent = item.quantity;

                const plus = document.createElement("button");
                plus.type = "button";
                plus.textContent = "+";
                plus.setAttribute("aria-label", "زيادة الكمية");
                plus.addEventListener("click", function () {
                    changeQuantity(item.id, 1);
                });

                quantity.append(minus, number, plus);
                details.append(title, price, quantity);

                const actions = document.createElement("div");
                const remove = document.createElement("button");

                remove.type = "button";
                remove.className = "zara-remove";
                remove.textContent = "حذف";

                remove.addEventListener("click", function () {
                    cart = cart.filter(function (entry) {
                        return entry.id !== item.id;
                    });

                    saveCart();
                    renderCart();
                });

                actions.appendChild(remove);
                row.append(image, details, actions);
                list.appendChild(row);
            });
        }

        modalContent.querySelector('[data-action="clear-cart"]')
            .addEventListener("click", function () {
                if (!cart.length) {
                    notify("السلة فارغة بالفعل");
                    return;
                }

                cart = [];
                saveCart();
                renderCart();
                notify("تم إفراغ السلة");
            });

        modalContent.querySelector('[data-action="checkout"]')
            .addEventListener("click", function () {
                if (!cart.length) {
                    notify("أضف منتجات إلى السلة أولًا");
                    return;
                }

                renderCheckout();
            });
    }

    function changeQuantity(id, change) {
        const item = cart.find(function (entry) {
            return entry.id === id;
        });

        if (!item) return;

        item.quantity += change;

        if (item.quantity <= 0) {
            cart = cart.filter(function (entry) {
                return entry.id !== id;
            });
        }

        saveCart();
        renderCart();
    }

    function renderCheckout() {
        const subtotal = cart.reduce(function (sum, item) {
            return sum + item.price * item.quantity;
        }, 0);

        const shipping = subtotal === 0 || subtotal >= 3000 ? 0 : 75;

        modalContent.innerHTML = `
            <h2>إتمام الطلب</h2>

            <p>إجمالي المنتجات: <strong>${money(subtotal)}</strong></p>
            <p>الشحن: <strong>${shipping === 0 ? "مجاني" : money(shipping)}</strong></p>

            <form id="zara-checkout-form">
                <label for="zara-customer-name">الاسم بالكامل</label>
                <input class="zara-field" id="zara-customer-name"
                    name="customerName" required
                    autocomplete="name" placeholder="اكتب اسمك">

                <label for="zara-customer-phone">رقم الهاتف</label>
                <input class="zara-field" id="zara-customer-phone"
                    name="phone" type="tel" required
                    autocomplete="tel" placeholder="رقم الهاتف">

                <label for="zara-customer-address">العنوان</label>
                <textarea class="zara-field" id="zara-customer-address"
                    name="address" required rows="3"
                    placeholder="المحافظة والمنطقة والعنوان"></textarea>

                <label for="zara-payment">طريقة الدفع</label>
                <select class="zara-field" id="zara-payment" name="payment">
                    <option value="cash">الدفع عند الاستلام</option>
                    <option value="online">الدفع الإلكتروني (تجريبي فقط)</option>
                </select>

                <p>الإجمالي النهائي:
                    <strong>${money(subtotal + shipping)}</strong>
                </p>

                <button class="zara-action-btn" type="submit">
                    تأكيد الطلب التجريبي
                </button>

                <button class="zara-action-btn" type="button"
                    id="zara-back-to-cart">
                    العودة إلى السلة
                </button>
            </form>

            <p class="zara-empty">
                هذا نموذج تجريبي؛ لن يتم إرسال البيانات إلى خادم.
            </p>
        `;

        modalContent.querySelector("#zara-back-to-cart")
            .addEventListener("click", renderCart);

        modalContent.querySelector("#zara-checkout-form")
            .addEventListener("submit", function (event) {
                event.preventDefault();

                const formData = new FormData(event.currentTarget);
                const customerName = String(
                    formData.get("customerName") || ""
                ).trim();

                if (!customerName) {
                    notify("اكتب الاسم بالكامل");
                    return;
                }

                const order = {
                    number: "ZARA-" + Date.now(),
                    customerName,
                    items: cart,
                    total: subtotal + shipping,
                    date: new Date().toISOString()
                };

                const orders = readStorage("zara_vip_demo_orders", []);
                orders.push(order);

                localStorage.setItem(
                    "zara_vip_demo_orders",
                    JSON.stringify(orders)
                );

                cart = [];
                saveCart();

                modalContent.innerHTML = `
                    <h2>تم تسجيل الطلب التجريبي</h2>
                    <p class="zara-empty">
                        رقم الطلب: ${order.number}
                        class="zara-empty">
                        رقم الطلب: ${order.number}
                    </p>
                    <p class="zara-empty">
                        إجمالي الطلب: ${money(order.total)}
                    </p>
                    <button class="zara-action-btn"
                        id="zara-finish-order">
                        العودة للتسوق
                    </button>
                `;

                modalContent.querySelector("#zara-finish-order")
                    .addEventListener("click", function () {
                        closeModal();
                    });
            });
    }
    /* ========================= CART LINK ========================= */
    document.querySelectorAll(".nav-icons a").forEach(function (link) {
        if (link.textContent.includes("السلة")) {
            link.href = "#zara-cart";
            link.addEventListener("click", function (event) {
                event.preventDefault();
                renderCart();
                openModal();
            });
        }
    });
    /* ========================= SEARCH ========================= */
    function renderSearch() {
        modalContent.innerHTML = `
            <h2>البحث عن المنتجات</h2>

            <input class="zara-field" type="search"
                id="zara-search-input"
                placeholder="اكتب اسم المنتج..."
                aria-label="البحث عن المنتجات">

            <div id="zara-search-results"></div>`;

        const input = modalContent.querySelector("#zara-search-input");
        const results = modalContent.querySelector("#zara-search-results");

        function updateResults() {
            const query = input.value.trim().toLowerCase();
            results.innerHTML = "";

            const matches = products.filter(function (product) {
                const searchable = (
                    product.name + " " + product.image
                ).toLowerCase();

                return searchable.includes(query);
            });

            if (matches.length === 0) {
                results.innerHTML = `
                    <p class="zara-empty">لا توجد منتجات مطابقة.</p>
                `;
                return;
            }
            matches.forEach(function (product) {
                const row = document.createElement("div");
                row.className = "zara-cart-item";

                const image = document.createElement("img");
                image.src = product.image;
                image.alt = product.name;

                const details = document.createElement("div");

                const title = document.createElement("h3");
                title.textContent = product.name;

                const price = document.createElement("p");
                price.textContent = money(product.price);

                details.append(title, price);

                const button = document.createElement("button");
                button.className = "zara-action-btn";
                button.type = "button";
                button.textContent = "عرض المنتج";

                button.addEventListener("click", function () {
                    closeModal();
                    product.card.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });
                });
                row.append(image, details, button);
                results.appendChild(row);
            });
        }

        input.addEventListener("input", updateResults);
        updateResults();
    }

    document.querySelectorAll(".nav-icons a").forEach(function (link) {
        if (link.textContent.trim() === "بحث") {
            link.href = "#zara-search";
            link.addEventListener("click", function (event) {
                event.preventDefault();
                renderSearch();
                openModal();

                const input = modalContent.querySelector(
                    "#zara-search-input"
                );

                if (input) input.focus();
            });
        }
    });
    /* ========================= FAVORITES VIEW ========================= */
    function renderFavorites() {
        modalContent.innerHTML = `
            <h2>قائمة المفضلة</h2>
            <div id="zara-favorites-list"></div>
        `;

        const list = modalContent.querySelector("#zara-favorites-list");

        const savedProducts = favorites
            .map(getProduct)
            .filter(Boolean);

        if (savedProducts.length === 0) {
            list.innerHTML = `
                <p class="zara-empty">لم تضف أي منتجات للمفضلة بعد</p>
            `;
            return;
        }

        savedProducts.forEach(function (product) {
            const row = document.createElement("div");
            row.className = "zara-cart-item";

            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = product.name;

            const price = document.createElement("p");
            price.textContent = money(product.price);

            details.append(title, price);

            const button = document.createElement("button");
            button.className = "zara-action-btn";
            button.type = "button";
            button.textContent = "إضافة إلى السلة";

            button.addEventListener("click", function () {
                addToCart(product.id);
            });
            row.append(image, details, button);
            list.appendChild(row);
        });
    }
    /* ========================= FAVORITES NAV LINK ========================= */
    const favoriteLink = document.createElement("a");
    favoriteLink.href = "#zara-favorites";
    favoriteLink.textContent = "المفضلة";

    favoriteLink.addEventListener("click", function (event) {
        event.preventDefault();
        renderFavorites();
        openModal();
    });

    const navIcons = document.querySelector(".nav-icons");

    if (navIcons) {
        navIcons.appendChild(favoriteLink);
    }
    /* ========================= PRICE CALCULATOR ========================= */
    function renderCalculator() {
        modalContent.innerHTML = `
            <h2>حاسبة سعر الطلب</h2>

            <label for="zara-calc-price">سعر المنتج (EGP)</label>
            <input class="zara-field" id="zara-calc-price"
                type="number" min="0" step="0.01" value="1000">

            <label for="zara-calc-quantity">الكمية</label>
            <input class="zara-field" id="zara-calc-quantity"
                type="number" min="1" step="1" value="1">

            <label for="zara-calc-discount">الخصم (%)</label>
            <input class="zara-field" id="zara-calc-discount"
                type="number" min="0" max="100" step="1" value="0">

            <label for="zara-calc-shipping">الشحن (EGP)</label>
            <input class="zara-field" id="zara-calc-shipping"
                type="number" min="0" step="0.01" value="75">

            <div class="zara-total" id="zara-calc-result">
                الإجمالي: 1,075.00 EGP
            </div>

            <button type="button" class="zara-action-btn"
                id="zara-calc-reset">
                إعادة ضبط الحاسبة
            </button>`;
        const priceInput = modalContent.querySelector("#zara-calc-price");
        const quantityInput = modalContent.querySelector("#zara-calc-quantity");
        const discountInput = modalContent.querySelector("#zara-calc-discount");
        const shippingInput = modalContent.querySelector("#zara-calc-shipping");
        const result = modalContent.querySelector("#zara-calc-result");

        function calculate() {
            const price = Math.max(0, Number(priceInput.value) || 0);
            const quantity = Math.max(
                1,
                Math.floor(Number(quantityInput.value) || 1)
            );

            const discount = Math.min(
                100,
                Math.max(0, Number(discountInput.value) || 0)
            );

            const shipping = Math.max(
                0,
                Number(shippingInput.value) || 0
            );

            const subtotal = price * quantity;
            const discountValue = subtotal * discount / 100;
            const total = subtotal - discountValue + shipping;

            result.innerHTML = `
                <p>المجموع قبل الخصم: <strong>${money(subtotal)}</strong></p>
                <p>قيمة الخصم: <strong>${money(discountValue)}</strong></p>
                <p>الشحن: <strong>${money(shipping)}</strong></p>
                <p>الإجمالي النهائي: <strong>${money(total)}</strong></p>
            `;
        }

        [
            priceInput,
            quantityInput,
            discountInput,
            shippingInput
        ].forEach(function (input) {
            input.addEventListener("input", calculate);
        });

        modalContent.querySelector("#zara-calc-reset")
            .addEventListener("click", function () {
                priceInput.value = 1000;
                quantityInput.value = 1;
                discountInput.value = 0;
                shippingInput.value = 75;
                calculate();
            });

        calculate();
    }

    const calculatorLink = document.createElement("a");
    calculatorLink.href = "#zara-calculator";
    calculatorLink.textContent = "حاسبة الطلب";

    calculatorLink.addEventListener("click", function (event) {
        event.preventDefault();
        renderCalculator();
        openModal();
    });

    if (navIcons) {
        navIcons.appendChild(calculatorLink);
    }
    /* ========================= NEWSLETTER ========================= */
    document.querySelectorAll(".newsletter-form").forEach(function (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();

            const emailInput = form.querySelector(
                'input[type="email"]'
            );

            if (!emailInput || !emailInput.checkValidity()) {
                if (emailInput) emailInput.reportValidity();
                return;
            }

            notify("تم التحقق من البريد الإلكتروني بنجاح");
            form.reset();
        });
    });
    /* ========================= LOGIN BUTTONS ========================= */
    document.querySelectorAll(".login-btn").forEach(function (button) {
        button.addEventListener("click", function (event) {
            if (button.getAttribute("href") === "#") {
                event.preventDefault();

                const text = button.textContent.toLowerCase();

                if (text.includes("google")) {
                    notify("تسجيل Google يحتاج إعداد خدمة مصادقة");
                } else if (text.includes("facebook")) {
                    notify("تسجيل Facebook يحتاج إعداد خدمة مصادقة");
                } else if (text.includes("الهاتف")) {
                    notify("تسجيل الهاتف يحتاج خدمة تحقق برمز");
                }
            }
        });
    });
    /* ========================= INITIAL UPDATE ========================= */
    updateCartCount();
    updateFavoriteButtons();

});