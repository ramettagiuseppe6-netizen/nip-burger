const { useState, useEffect, useMemo, useRef } = React;
// --- MENU DATA ---
const INITIAL_CATEGORIES = [
    { id: 'novita', name: 'Novità: GTA VI' },
    { id: 'combo', name: 'Menù Panini (Combo)' },
    { id: 'burgers', name: 'Smash Burger' },
    { id: 'sides', name: 'Sfiziosità' },
    { id: 'drinks', name: 'Bibite' },
    { id: 'sauces', name: 'Salse' },
    { id: 'desserts', name: 'Dolci' },
];
const MASCOT_BY_CATEGORY = {
    combo: '/images/mascot/mascot-combo.png',
    burgers: '/images/mascot/mascot-burger.png',
    novita: '/images/mascot/mascot-gta.png',
    sides: '/images/mascot/mascot-fries.png',
    drinks: '/images/mascot/mascot-drink.png',
    sauces: '/images/mascot/mascot-sauces.png',
    desserts: '/images/mascot/mascot-desserts.png',
};
const getOrderMascot = (status) => {
    if (status === 'annullato')
        return '/images/mascot/mascot-empty.png';
    if (status === 'ricevuto')
        return '/images/mascot/mascot-receipt.png';
    if (status === 'in_preparazione')
        return '/images/mascot/mascot-grill.png';
    if (status === 'pronto' || status === 'completato')
        return '/images/mascot/mascot-serve.png';
    return '/images/mascot/mascot-receipt.png';
};
const NIP_ICONS = {
    admin: '/images/icons/admin.png',
    location: '/images/icons/location.png',
    ritiro: '/images/icons/ritiro.png',
    consegna: '/images/icons/consegna.png',
    carta: '/images/icons/carta.png',
    contanti: '/images/icons/contanti.png',
    timer: '/images/icons/timer.png',
    lucchetto: '/images/icons/lucchetto.png',
    palma: '/images/icons/palma.png',
    danger: '/images/icons/danger.png',
    staff: '/images/icons/staff.png',
    avvento: '/images/icons/avvento.png',
};
const NIP_EMOJI_MAP = {
    '👑': 'admin',
    '📍': 'location',
    '🛍️': 'ritiro',
    '🛍': 'ritiro',
    '🛵': 'consegna',
    '💳': 'carta',
    '💵': 'contanti',
    '⏰': 'timer',
    '🔒': 'lucchetto',
    '🌴': 'palma',
    '⚠️': 'danger',
    '⚠': 'danger',
    '👨‍🍳': 'staff',
    '👩‍🍳': 'staff',
    '👨🍳': 'staff',
};
const NIP_EMOJI_RE = /(👨‍🍳|👩‍🍳|👨🍳|🛍️|🛍|⚠️|⚠|👑|📍|🛵|💳|💵|⏰|🔒|🌴)/g;
function NipIcon({ name, className = 'w-4 h-4', alt = '' }) {
    const src = NIP_ICONS[name];
    if (!src)
        return null;
    return (React.createElement("img", { src: src, alt: alt, "aria-hidden": alt ? undefined : 'true', draggable: "false", className: `inline-block object-contain shrink-0 align-middle select-none pointer-events-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)] ${className}` }));
}
function IconText({ text, iconClass = 'w-4 h-4' }) {
    if (text == null || text === '')
        return null;
    const str = String(text);
    const parts = str.split(NIP_EMOJI_RE);
    if (parts.length === 1)
        return str;
    return (React.createElement(React.Fragment, null, parts.map((part, i) => {
        const iconName = NIP_EMOJI_MAP[part];
        if (iconName) {
            return React.createElement(NipIcon, { key: i, name: iconName, className: `${iconClass} mx-0.5 -mt-0.5` });
        }
        return part ? React.createElement(React.Fragment, { key: i }, part) : null;
    })));
}
const MENU_FRIES_OPTIONS = [
    { label: 'Classiche', priceDelta: 0, default: true, image: '/uploads/customizer/patatine-classiche.jpg' },
    { label: 'Dolci', priceDelta: 1.0, image: '/uploads/customizer/patatine-dolci.jpg' }
];
const MENU_DRINK_OPTIONS = [
    { label: 'Coca Cola', priceDelta: 0, default: true, image: '/uploads/customizer/coca-cola.jpg' },
    { label: 'Coca Cola Zero', priceDelta: 0, image: '/uploads/customizer/coca-cola-zero.jpg' },
    { label: 'Fanta', priceDelta: 0, image: '/uploads/customizer/fanta.jpg' },
    { label: 'Sprite', priceDelta: 0, image: '/uploads/customizer/sprite.jpg' },
    { label: 'Lemon Soda', priceDelta: 0, image: '/uploads/customizer/lemon-soda.jpg' },
    { label: 'Chinotto', priceDelta: 0, image: '/uploads/customizer/chinotto.jpg' },
    { label: 'Acqua Naturale', priceDelta: 0, image: '/uploads/customizer/acqua-naturale.jpg' },
    { label: 'Acqua Frizzante', priceDelta: 0, image: '/uploads/customizer/acqua-frizzante.jpg' },
    { label: 'Birra 33CL', priceDelta: 0, image: '/uploads/customizer/birra-33cl.jpg' }
];
const BURGER_DIET_OPTIONS = [
    { label: 'Classico', priceDelta: 0, default: true },
    { label: 'Vegano', priceDelta: 1.5 },
    { label: 'Senza Glutine', priceDelta: 2.0 },
    { label: 'Senza Glutine e Vegano', priceDelta: 2.0 }
];
const BURGER_EXTRAS_LIST = [
    { name: 'Fried Eggo', price: 1.5 },
    { name: 'Jalapenos', price: 0.5 },
    { name: 'Bacon', price: 1.0 },
    { name: 'Bacon Jam', price: 2.0 },
    { name: 'Onions', price: 0.5 },
    { name: 'Lettuce', price: 0.5 },
    { name: 'Tomato', price: 0.5 },
    { name: 'Pickles', price: 0.5 },
    { name: 'Ufo Burger', price: 2.0 }
];
const INITIAL_PRODUCTS = [
    {
        "id": "menu-gta-nip",
        "category": "combo",
        "isGta": true,
        "pattyLock": "locked",
        "name": "Menu GTA Nip",
        "tagline": "Edizione Speciale GTA VI • Burger + Smash Fries + Bibita inclusi",
        "description": "Doppio smash burger di manzo con provola fusa (o cheddar bianco), crispy bacon caramellato, cipolla saltata al burro e pepe nero, jalapeño e salsa BBQ bianca.",
        "price": 20.0,
        "badge": "★ GTA VI EXCLUSIVE",
        "badgeColor": "bg-gradient-to-r from-[#8d4475] via-[#e36468] to-[#f9af6e] text-white font-black shadow-lg",
        "available": true,
        "image": "/uploads/burger_1795614471_48a6f04b.jpg",
        "removableIngredients": [
            "Provola fusa / Cheddar bianco",
            "Crispy bacon caramellato",
            "Cipolla saltata al burro",
            "Jalapeño",
            "Salsa BBQ bianca"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Ricetta Originale (Patty non modificabile)",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🟡 Senape"
        ],
        "haccpNote": "Ricetta speciale Vice City cotta su piastra >75°C"
    },
    {
        "id": "menu-classic-smash",
        "category": "combo",
        "name": "Menu Classic Smash",
        "tagline": "Nip's Classic Smash + Patatine + Bibita inclusi",
        "description": "Il Classic Smash è un delizioso burger con carne di manzo e formaggio cheddar che si fonde in bocca. Completato con croccanti cetriolini e la nostra esclusiva salsa Nip, saprà soddisfare ogni palato. Decisamente un must per tutti gli amanti del burger.",
        "price": 11.0,
        "badge": "MENÙ CLASSIC",
        "badgeColor": "bg-[#ffee00] text-black font-black",
        "available": true,
        "image": "/uploads/burger_1795615276_3ff7ac57.jpg",
        "removableIngredients": [
            "Cheddar",
            "Cetriolini",
            "Salsa Nip"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Beef)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Beef)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🟡 Senape"
        ],
        "haccpNote": "Carne Black Angus piastra 260°C + friggitrice dedicata"
    },
    {
        "id": "menu-smash-chicken",
        "category": "combo",
        "name": "Menu Smash Chicken",
        "tagline": "Nip's Smash Chicken + Patatine + Bibita inclusi",
        "description": "Prova il delizioso Nip Smash Chicken! Perfetta combinazione di pollo, salsa Nip, freschi cetrioli e croccante insalata, il tutto condito con formaggio cheddar e anelli di cipolla. Un piatto da provare al 100%, per un mix di sapori unico e irresistibile. Ordina ora e fatti conquistare!",
        "price": 12.0,
        "badge": "CHICKEN COMBO",
        "badgeColor": "bg-amber-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615279_fe82a127.jpg",
        "removableIngredients": [
            "Salsa Nip",
            "Cetrioli",
            "Insalata",
            "Cheddar",
            "Anelli di cipolla"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty Pollo (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Pollo)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Pollo)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🟡 Senape"
        ],
        "haccpNote": "Pollo cotto >75°C al cuore con olio altoleico dedicato"
    },
    {
        "id": "menu-smash-horse",
        "category": "combo",
        "name": "Menu Smash Horse",
        "tagline": "Nip's Smash Horse + Patatine + Bibita inclusi",
        "description": "Sperimenta l'inconfondibile gusto dell'ottima carne di cavallo accompagnata da provola affumicata, cipolla croccante, e un tocco di pomodoro fresco. Il tutto accompagnato dalla deliziosa maionese al salmoriglio. Un'esplosione di sapori da assaporare in ogni morso.",
        "price": 13.0,
        "badge": "HORSE SPECIAL",
        "badgeColor": "bg-red-700 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615284_6b4f1302.jpg",
        "removableIngredients": [
            "Provola affumicata",
            "Cipolla croccante",
            "Pomodoro fresco",
            "Maionese al salmoriglio"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty Cavallo (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Cavallo)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Cavallo)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo"
        ],
        "haccpNote": "Carne equina tracciata cotta su piastra dedicata"
    },
    {
        "id": "menu-smash-smoke",
        "category": "combo",
        "name": "Menu Smash Smoke",
        "tagline": "Nip's Smash Smoke + Patatine + Bibita inclusi",
        "description": "Prova il gusto avvolgente di Smash Smoke, il nostro delizioso smash burger con salsa smoke, cetriolini, bacon e formaggio cheddar. Combinazione perfetta di sapori audaci per un'esperienza di gusto unica. Provare per credere al 100% di delizia.",
        "price": 12.5,
        "badge": "SMOKY",
        "badgeColor": "bg-zinc-900 text-[#ffee00] border border-[#ffee00]/50 font-black",
        "available": true,
        "image": "/uploads/burger_1795615326_02ef977d.jpg",
        "removableIngredients": [
            "Salsa smoke",
            "Cetriolini",
            "Bacon",
            "Cheddar"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Beef)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Beef)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🍷 Solfiti"
        ],
        "haccpNote": "Cottura su piastra 260°C, catena del freddo certificata"
    },
    {
        "id": "menu-oklahoma",
        "category": "combo",
        "name": "Menu Oklahoma",
        "tagline": "Nip's Oklahoma Onion Smash + Patatine + Bibita inclusi",
        "description": "Scopri il sapore intenso dell’Oklahoma, il nostro irresistibile smash burger con patty di manzo e cipolla fresca smeshata, arricchito da cheddar filante, ketchup, mostarda e cetriolini croccanti.",
        "price": 12.5,
        "badge": "OKLAHOMA",
        "badgeColor": "bg-orange-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615293_e15c1731.jpg",
        "removableIngredients": [
            "Cipolla fresca smeshata",
            "Cheddar",
            "Ketchup",
            "Mostarda",
            "Cetriolini"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Beef)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Beef)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🟡 Senape"
        ],
        "haccpNote": "Piastra a 260°C e conservazione controllata"
    },
    {
        "id": "menu-double-truffle",
        "category": "combo",
        "pattyLock": "double_only",
        "name": "Menu Double Truffle",
        "tagline": "Doppio Smash al Tartufo + Patatine + Bibita (max Triplo Patty)",
        "description": "Questo delizioso smash burger è il piacere dei palati, con doppio formaggio che si fonde perfettamente con la croccante cipolla e la cremosa ma irresistibile mayo al tartufo. Goditi la fusione di sapori unica in ogni morso, grazie ai migliori ingredienti selezionati per il massimo gusto.",
        "price": 15.0,
        "badge": "DOUBLE TRUFFLE",
        "badgeColor": "bg-black text-[#ffee00] border border-[#ffee00] font-black",
        "available": true,
        "image": "/uploads/burger_1795615303_a938d013.jpg",
        "removableIngredients": [
            "Doppio formaggio",
            "Cipolla croccante",
            "Mayo al tartufo"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Doppio Patty (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Triplo Patty (+1 Patty Extra)",
                "priceDelta": 2.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo"
        ],
        "haccpNote": "Doppio patty Black Angus con salsa al tartufo refrigerata +4°C"
    },
    {
        "id": "menu-smash-special",
        "category": "combo",
        "pattyLock": "locked",
        "name": "Menu Smash Special",
        "tagline": "Edizione Speciale dello Chef + Patatine + Bibita inclusi",
        "description": "Scopri Nip's Special, uno smash burger unico che unisce sapori intensi e sorprendenti. La succulenta carne di manzo si fonde con la cremosità del burro d'arachidi, mentre la cipolla croccante aggiunge una piacevole nota di texture. Il bacon croccante e la dolcezza avvolgente della bacon jam completano questo capolavoro di gusto, regalando un'esperienza irresistibile ad ogni morso. Perfetto per chi cerca un burger fuori dal comune, capace di conquistare il palato con originalità e carattere.",
        "price": 17.0,
        "badge": "SPECIAL EDITION",
        "badgeColor": "bg-purple-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615317_686703a6.jpg",
        "removableIngredients": [
            "Burro d'arachidi",
            "Cipolla croccante",
            "Bacon croccante",
            "Bacon jam"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Ricetta Originale (Patty non modificabile)",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥜 Arachidi",
            "🥛 Latte & Lattosio",
            "🌱 Semi di Sesamo"
        ],
        "haccpNote": "Ricetta Special dello Chef, cottura >75°C al cuore"
    },
    {
        "id": "nip-special-gta",
        "category": "burgers",
        "isGta": true,
        "pattyLock": "locked",
        "name": "Nip's Special GTA",
        "tagline": "Edizione Speciale Vice City • Ricetta Fissa GTA VI",
        "description": "Doppio smash burger di manzo con provola fusa (o cheddar bianco), crispy bacon caramellato, cipolla saltata al burro e pepe nero, jalapeño e salsa BBQ bianca.",
        "price": 14.0,
        "badge": "★ GTA VI EXCLUSIVE",
        "badgeColor": "bg-gradient-to-r from-[#8d4475] via-[#e36468] to-[#f9af6e] text-white font-black shadow-lg",
        "available": true,
        "image": "/uploads/burger_1795615368_bea1497c.jpg",
        "removableIngredients": [
            "Provola fusa / Cheddar bianco",
            "Crispy bacon caramellato",
            "Cipolla saltata al burro",
            "Jalapeño",
            "Salsa BBQ bianca"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Ricetta Originale (Patty non modificabile)",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🟡 Senape"
        ],
        "haccpNote": "Ricetta speciale Vice City cotta su piastra a 260°C"
    },
    {
        "id": "nip-classic-smash",
        "category": "burgers",
        "name": "Nip's Classic Smash",
        "tagline": "L'autentico smash burger con crosticina croccante",
        "description": "Il Classic Smash è un delizioso burger con carne di manzo e formaggio cheddar che si fonde in bocca. Completato con croccanti cetriolini e la nostra esclusiva salsa Nip, saprà soddisfare ogni palato. Decisamente un must per tutti gli amanti del burger.",
        "price": 7.0,
        "badge": "BEST SELLER",
        "badgeColor": "bg-[#ffee00] text-black font-black",
        "available": true,
        "image": "/uploads/burger_1795615385_4677a676.jpg",
        "removableIngredients": [
            "Cheddar",
            "Cetriolini",
            "Salsa Nip"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Beef)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Beef)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🟡 Senape"
        ],
        "haccpNote": "Carne Black Angus 100%, piastra 260°C"
    },
    {
        "id": "nip-smash-chicken",
        "category": "burgers",
        "name": "Nip's Smash Chicken",
        "tagline": "Pollo croccante fuori e succoso dentro",
        "description": "Prova il delizioso Nip Smash Chicken! Perfetta combinazione di pollo, salsa Nip, freschi cetrioli e croccante insalata, il tutto condito con formaggio cheddar e anelli di cipolla. Un piatto da provare al 100%, per un mix di sapori unico e irresistibile. Ordina ora e fatti conquistare!",
        "price": 8.0,
        "badge": "CHICKEN",
        "badgeColor": "bg-amber-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615388_5a5bedef.jpg",
        "removableIngredients": [
            "Salsa Nip",
            "Cetrioli",
            "Insalata",
            "Cheddar",
            "Anelli di cipolla"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty Pollo (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Pollo)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Pollo)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🟡 Senape"
        ],
        "haccpNote": "Cottura pollo garantita >75°C al cuore"
    },
    {
        "id": "nip-smash-horse",
        "category": "burgers",
        "name": "Nip's Smash Horse",
        "tagline": "Smash di carne equina selezionata ad alto sapore",
        "description": "Sperimenta l'inconfondibile gusto dell'ottima carne di cavallo accompagnata da provola affumicata, cipolla croccante, e un tocco di pomodoro fresco. Il tutto accompagnato dalla deliziosa maionese al salmoriglio. Un'esplosione di sapori da assaporare in ogni morso.",
        "price": 9.0,
        "badge": "HORSE",
        "badgeColor": "bg-red-700 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615394_3ecdd512.jpg",
        "removableIngredients": [
            "Provola affumicata",
            "Cipolla croccante",
            "Pomodoro fresco",
            "Maionese al salmoriglio"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty Cavallo (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Cavallo)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Cavallo)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo"
        ],
        "haccpNote": "Carne equina certificata, piastra dedicata"
    },
    {
        "id": "nip-smash-smoke",
        "category": "burgers",
        "name": "Nip's Smash Smoke",
        "tagline": "Note affumicate intense e bacon croccante",
        "description": "Prova il gusto avvolgente di Smash Smoke, il nostro delizioso smash burger con salsa smoke, cetriolini, bacon e formaggio cheddar. Combinazione perfetta di sapori audaci per un'esperienza di gusto unica. Provare per credere al 100% di delizia.",
        "price": 8.5,
        "badge": "SMOKY",
        "badgeColor": "bg-zinc-900 text-[#ffee00] border border-[#ffee00]/50 font-black",
        "available": true,
        "image": "/uploads/burger_1795615400_ce81fbb2.jpg",
        "removableIngredients": [
            "Salsa smoke",
            "Cetriolini",
            "Bacon",
            "Cheddar"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Beef)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Beef)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🍷 Solfiti"
        ],
        "haccpNote": "Piastra 260°C, catena del freddo certificata"
    },
    {
        "id": "nip-oklahoma",
        "category": "burgers",
        "name": "Nip's Oklahoma",
        "tagline": "Cipolla caramellata fusa direttamente nello smash",
        "description": "Scopri il sapore intenso dell’Oklahoma, il nostro irresistibile smash burger con patty di manzo e cipolla fresca smeshata, arricchito da cheddar filante, ketchup, mostarda e cetriolini croccanti.",
        "price": 8.5,
        "badge": "OKLAHOMA",
        "badgeColor": "bg-orange-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615429_b9f9a48b.jpg",
        "removableIngredients": [
            "Cipolla fresca smeshata",
            "Cheddar",
            "Ketchup",
            "Mostarda",
            "Cetriolini"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Singolo Patty (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Doppio Patty (+1 Patty Beef)",
                "priceDelta": 2.0
            },
            {
                "label": "Triplo Patty (+2 Patty Beef)",
                "priceDelta": 4.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo",
            "🟡 Senape"
        ],
        "haccpNote": "Carne Black Angus fresca cotta su piastra 260°C"
    },
    {
        "id": "nip-double-truffle",
        "category": "burgers",
        "pattyLock": "double_only",
        "name": "Nip's Double Truffle",
        "tagline": "Già Doppio Patty • Espandibile al massimo fino a Triplo",
        "description": "Questo delizioso smash burger è il piacere dei palati, con doppio formaggio che si fonde perfettamente con la croccante cipolla e la cremosa ma irresistibile mayo al tartufo. Goditi la fusione di sapori unica in ogni morso, grazie ai migliori ingredienti selezionati per il massimo gusto.",
        "price": 11.0,
        "badge": "DOUBLE TRUFFLE",
        "badgeColor": "bg-black text-[#ffee00] border border-[#ffee00] font-black",
        "available": true,
        "image": "/uploads/burger_1795615433_61b0ee84.jpg",
        "removableIngredients": [
            "Doppio formaggio",
            "Cipolla croccante",
            "Mayo al tartufo"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Doppio Patty (Base)",
                "priceDelta": 0,
                "default": true
            },
            {
                "label": "Triplo Patty (+1 Patty Extra)",
                "priceDelta": 2.0
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🌱 Semi di Sesamo"
        ],
        "haccpNote": "Doppio patty Black Angus con salsa al tartufo refrigerata"
    },
    {
        "id": "nip-smash-special",
        "category": "burgers",
        "pattyLock": "locked",
        "name": "Nip's Smash Special",
        "tagline": "Creazione Special dello Chef • Ricetta Fissa",
        "description": "Scopri Nip's Special, uno smash burger unico che unisce sapori intensi e sorprendenti. La succulenta carne di manzo si fonde con la cremosità del burro d'arachidi, mentre la cipolla croccante aggiunge una piacevole nota di texture. Il bacon croccante e la dolcezza avvolgente della bacon jam completano questo capolavoro di gusto, regalando un'esperienza irresistibile ad ogni morso. Perfetto per chi cerca un burger fuori dal comune, capace di conquistare il palato con originalità e carattere.",
        "price": 13.0,
        "badge": "SPECIAL",
        "badgeColor": "bg-purple-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615437_dc15334d.jpg",
        "removableIngredients": [
            "Burro d'arachidi",
            "Cipolla croccante",
            "Bacon croccante",
            "Bacon jam"
        ],
        "extraToppings": [
            {
                "name": "Fried Eggo",
                "price": 1.5
            },
            {
                "name": "Jalapenos",
                "price": 0.5
            },
            {
                "name": "Bacon",
                "price": 1.0
            },
            {
                "name": "Bacon Jam",
                "price": 2.0
            },
            {
                "name": "Onions",
                "price": 0.5
            },
            {
                "name": "Lettuce",
                "price": 0.5
            },
            {
                "name": "Tomato",
                "price": 0.5
            },
            {
                "name": "Pickles",
                "price": 0.5
            },
            {
                "name": "Ufo Burger",
                "price": 2.0
            }
        ],
        "sizeOptions": [
            {
                "label": "Ricetta Originale (Patty non modificabile)",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥜 Arachidi",
            "🥛 Latte & Lattosio",
            "🌱 Semi di Sesamo"
        ],
        "haccpNote": "Ricetta special cotta su piastra a 260°C"
    },
    {
        "id": "smash-fries-gta",
        "category": "sides",
        "isGta": true,
        "name": "Smash Burger Fries GTA",
        "tagline": "Edizione Vice City • Patatine con carne smash e salse speciali",
        "description": "Porzione ricca di patatine croccanti guarnite con carne smash sbriciolata, formaggio fuso e salse speciali GTA VI.",
        "price": 8.0,
        "badge": "GTA VI FRIES",
        "badgeColor": "bg-gradient-to-r from-[#f07460] to-[#fce29a] text-zinc-950 font-black shadow-lg",
        "available": true,
        "image": "/uploads/burger_1795615445_78b1e24b.jpg",
        "removableIngredients": [
            "Salsa speciale",
            "Formaggio fuso"
        ],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Porzione GTA Special",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🥛 Latte & Lattosio",
            "🥚 Uova",
            "🟡 Senape",
            "🌾 Glutine (possibili tracce)"
        ],
        "haccpNote": "Friggitrice dedicata con olio altoleico controllato"
    },
    {
        "id": "classic-crispy-fries",
        "category": "sides",
        "name": "Classic Crispy Fries",
        "tagline": "Patatine fritte dorate ed extra-croccanti",
        "description": "Le classiche patatine croccanti fuori e morbide dentro, fritte al punto perfetto e servite calde.",
        "price": 3.5,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615452_ee214319.jpg",
        "removableIngredients": [
            "Sale"
        ],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Porzione Standard",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine (possibili tracce da laboratorio)"
        ],
        "haccpNote": "Friggitrice dedicata patate in olio altoleico"
    },
    {
        "id": "sweet-potato-fries",
        "category": "sides",
        "name": "Sweet Potato Fries",
        "tagline": "Patate dolci americane fritte croccanti",
        "description": "Stick croccanti di patata dolce americana dal gusto naturalmente caramellato.",
        "price": 3.9,
        "badge": "SWEET",
        "badgeColor": "bg-orange-500 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615456_fddb0765.jpg",
        "removableIngredients": [
            "Sale"
        ],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Porzione Standard",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine (possibili tracce da laboratorio)"
        ],
        "haccpNote": "Friggitrice dedicata con olio altoleico"
    },
    {
        "id": "pop-chicken-spicy",
        "category": "sides",
        "name": "Pop Chicken Spicy 6PZ",
        "tagline": "6 bocconcini di pollo croccanti e piccanti",
        "description": "6 pezzi di pollo croccante panato con mix speziato piccante, perfetti da sgranocchiare.",
        "price": 4.9,
        "badge": "SPICY 🌶️",
        "badgeColor": "bg-red-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615463_13336342.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "6 Pezzi",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥚 Uova",
            "🟡 Senape"
        ],
        "haccpNote": "Friggitrice separata dedicata esclusivamente al pollo"
    },
    {
        "id": "chicken-nuggets",
        "category": "sides",
        "name": "Chicken Nuggets 6PZ",
        "tagline": "6 croccanti nuggets di puro petto di pollo",
        "description": "6 pezzi di tenero filetto di pollo in panatura dorata croccante.",
        "price": 4.9,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615467_b3788f94.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "6 Pezzi",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥚 Uova"
        ],
        "haccpNote": "Friggitrice dedicata al pollo (>75°C al cuore)"
    },
    {
        "id": "smash-burger-fries",
        "category": "sides",
        "name": "Smash Burger Fries",
        "tagline": "Patatine ricoperte di carne smash e formaggio fuso",
        "description": "Le nostre patatine classiche arricchite con carne smashed sgranata sulla piastra e colata di cheddar caldo.",
        "price": 4.9,
        "badge": "MUST HAVE",
        "badgeColor": "bg-amber-500 text-black font-black",
        "available": true,
        "image": "/uploads/burger_1795615473_d206b24d.jpg",
        "removableIngredients": [
            "Formaggio fuso",
            "Salsa"
        ],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Porzione Standard",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🥛 Latte & Lattosio",
            "🌾 Glutine (possibili tracce)"
        ],
        "haccpNote": "Patatine olio altoleico + carne piastrata a 260°C"
    },
    {
        "id": "smashed-potatoes",
        "category": "sides",
        "name": "Smashed Potatoes",
        "tagline": "Patate novelle schiacciate sulla piastra e dorate",
        "description": "Patate schiacciate e rese croccantissime sulla piastra con spezie e condimento gourmet.",
        "price": 6.5,
        "badge": "NOVITÀ",
        "badgeColor": "bg-emerald-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615477_b0247d51.jpg",
        "removableIngredients": [
            "Spezie",
            "Salsa"
        ],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Porzione Standard",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🥛 Latte & Lattosio"
        ],
        "haccpNote": "Doratura su piastra rovente"
    },
    {
        "id": "jalapeno-bites",
        "category": "sides",
        "name": "Jalapeno Bites",
        "tagline": "Bocconcini croccanti con formaggio fuso e jalapeño",
        "description": "Croccanti pepite panate ripiene di formaggio fuso e jalapeño piccante.",
        "price": 4.5,
        "badge": "SPICY",
        "badgeColor": "bg-emerald-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615463_13336342.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Porzione Standard",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio"
        ],
        "haccpNote": "Friggitrice dedicata con olio altoleico"
    },
    {
        "id": "corn-dog",
        "category": "sides",
        "name": "Corn Dog Home Made",
        "tagline": "Fatto in casa • Pastella dorata di mais croccante",
        "description": "Il vero Corn Dog preparato artigianalmente nella nostra cucina con pastella al mais dorata e croccante.",
        "price": 3.0,
        "badge": "HOMEMADE",
        "badgeColor": "bg-amber-500 text-black font-black",
        "available": true,
        "image": "/uploads/burger_1795615484_9350550f.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "1 Pezzo",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥚 Uova",
            "🥛 Latte & Lattosio"
        ],
        "haccpNote": "Preparazione giornaliera fresca con controllo temperatura"
    },
    {
        "id": "acqua-naturale",
        "category": "drinks",
        "name": "Acqua Naturale",
        "tagline": "Bottiglietta 50cl fresca",
        "description": "Acqua minerale naturale servita fredda.",
        "price": 1.0,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615527_f680b6d6.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Bottiglia 50cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "acqua-frizzante",
        "category": "drinks",
        "name": "Acqua Frizzante",
        "tagline": "Bottiglietta 50cl fresca",
        "description": "Acqua minerale frizzante servita fredda.",
        "price": 1.0,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615529_d4883b7d.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Bottiglia 50cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "coca-cola",
        "category": "drinks",
        "name": "Coca Cola",
        "tagline": "Lattina 33cl ghiacciata",
        "description": "Coca Cola classica servita fredda.",
        "price": 2.5,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615532_42d3fd0a.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Lattina 33cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "coca-cola-zero",
        "category": "drinks",
        "name": "Coca Cola Zero",
        "tagline": "Lattina 33cl zero zuccheri",
        "description": "Coca Cola Zero Zuccheri servita fredda.",
        "price": 2.5,
        "badge": "ZERO",
        "badgeColor": "bg-zinc-900 text-white border border-zinc-600 font-black",
        "available": true,
        "image": "/uploads/burger_1795615534_229839f9.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Lattina 33cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "chinotto",
        "category": "drinks",
        "name": "Chinotto",
        "tagline": "Lattina 33cl agrumata",
        "description": "Chinotto classico dal gusto intenso e rinfrescante.",
        "price": 2.5,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615542_4c737ff8.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Lattina 33cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "fanta",
        "category": "drinks",
        "name": "Fanta",
        "tagline": "Lattina 33cl all'arancia",
        "description": "Fanta Orange frizzante servita fredda.",
        "price": 2.5,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615544_38955ba2.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Lattina 33cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "birra-33cl",
        "category": "drinks",
        "name": "Birra 33CL",
        "tagline": "Birra bionda fresca in bottiglia/lattina 33cl",
        "description": "Birra chiara rinfrescante perfetta in abbinamento agli smash burger.",
        "price": 3.5,
        "badge": "33CL",
        "badgeColor": "bg-amber-500 text-black font-black",
        "available": true,
        "image": "/uploads/burger_1795615547_b9250af2.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Formato 33cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine (Malto d'orzo)"
        ],
        "haccpNote": "Bevanda alcolica, conservazione +4°C"
    },
    {
        "id": "lemon-soda",
        "category": "drinks",
        "name": "Lemon Soda",
        "tagline": "Lattina 33cl al limone di Sicilia",
        "description": "Limonata frizzante dissetante servita fredda.",
        "price": 2.5,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615551_5beecd3d.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Lattina 33cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "sprite",
        "category": "drinks",
        "name": "Sprite",
        "tagline": "Lattina 33cl gusto lime e limone",
        "description": "Sprite frizzante servita fredda.",
        "price": 2.5,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615557_fe98ab93.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Lattina 33cl",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "salsa-smoke",
        "category": "sauces",
        "name": "Salsa Smoke",
        "tagline": "Affumicata e intensa per burger e patatine",
        "description": "La nostra salsa affumicata artigianale dal gusto BBQ deciso.",
        "price": 0.6,
        "badge": "",
        "badgeColor": "",
        "available": true,
        "image": "/uploads/burger_1795615623_dd6c32b0.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Vasetto Monodose",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🥚 Uova",
            "🟡 Senape",
            "🍷 Solfiti"
        ],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "mayo-salmoriglio",
        "category": "sauces",
        "name": "Mayo Salmoriglio",
        "tagline": "Maionese artigianale profumata al limone e origano",
        "description": "Maionese fresca emulsionata con profumi mediterranei di salmoriglio siciliano.",
        "price": 0.6,
        "badge": "SICILY",
        "badgeColor": "bg-emerald-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615692_4871687d.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Vasetto Monodose",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🥚 Uova",
            "🟡 Senape"
        ],
        "haccpNote": "Preparazione giornaliera, catena del freddo +2°C/+4°C"
    },
    {
        "id": "salsa-tartufo",
        "category": "sauces",
        "name": "Salsa al Tartufo",
        "tagline": "Vellutata crema al tartufo nero",
        "description": "Salsa cremosa aromatizzata al tartufo pregiato per accompagnare patatine e smash.",
        "price": 0.8,
        "badge": "PREMIUM",
        "badgeColor": "bg-black text-[#ffee00] font-black",
        "available": true,
        "image": "/uploads/burger_1795615654_0d153c8c.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Vasetto Monodose",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🥚 Uova",
            "🥛 Latte & Lattosio"
        ],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "salsa-nip",
        "category": "sauces",
        "name": "Salsa Nip",
        "tagline": "La ricetta segreta originale della casa",
        "description": "La salsa iconica di Nip Burger equilibrata tra cremosità, spezie e note agrodolci.",
        "price": 0.6,
        "badge": "SIGNATURE",
        "badgeColor": "bg-[#ffee00] text-black font-black",
        "available": true,
        "image": "/uploads/burger_1795615687_664ada81.jpg",
        "removableIngredients": [],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "Vasetto Monodose",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🥚 Uova",
            "🟡 Senape",
            "🍷 Solfiti"
        ],
        "haccpNote": "Conservazione refrigerata +2°C / +4°C"
    },
    {
        "id": "bun-nutella",
        "category": "desserts",
        "name": "Bun Nutella",
        "tagline": "Brioche bun caldo farcito con cuore di Nutella",
        "description": "Il nostro morbido bun piastrato e farcito generosamente con Nutella calda e zucchero a velo.",
        "price": 3.0,
        "badge": "CALDO",
        "badgeColor": "bg-amber-600 text-white font-black",
        "available": true,
        "image": "/uploads/burger_1795615706_f79c0ab2.jpg",
        "removableIngredients": [
            "Zucchero a velo"
        ],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "1 Pezzo Caldo",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥜 Frutta a guscio (Nocciole)",
            "🌿 Soia"
        ],
        "haccpNote": "Farcitura e servizio espresso caldo"
    },
    {
        "id": "churros-homemade",
        "category": "desserts",
        "name": "Churros Homemade 6PZ",
        "tagline": "6 churros artigianali fatti in casa caldi e croccanti",
        "description": "6 pezzi di churros preparati in casa, fritti dorati e passati in zucchero e cannella.",
        "price": 4.5,
        "badge": "HOMEMADE",
        "badgeColor": "bg-amber-500 text-black font-black",
        "available": true,
        "image": "/uploads/burger_1795615712_c90ff73b.jpg",
        "removableIngredients": [
            "Cannella"
        ],
        "extraToppings": [],
        "sizeOptions": [
            {
                "label": "6 Pezzi",
                "priceDelta": 0,
                "default": true
            }
        ],
        "allergens": [
            "🌾 Glutine",
            "🥛 Latte & Lattosio",
            "🥚 Uova"
        ],
        "haccpNote": "Friggitrice dedicata dolci in olio altoleico"
    }
];
// LE NOSTRE 6 SEDI CON LISTINO PREZZI DEDICATO E CREDENZIALI STAFF
const STORE_LOCATIONS = [
    {
        id: 'catania',
        name: 'Catania',
        address: 'Via Vittorio Emanuele Orlando, 44',
        query: 'Via vittorio emanuele orlando 44, Catania',
        priceMultiplier: 1.0,
        priceLabel: 'Listino Catania',
        phone: '+39 095 223344',
    },
    {
        id: 'sant-agata',
        name: "Sant'Agata li Battiati",
        address: 'Via Umberto, 105A',
        query: "Via Umberto 105A, Sant'Agata li Battiati",
        priceMultiplier: 1.0,
        priceLabel: "Listino S.A. li Battiati",
        phone: '+39 095 778899',
    },
    {
        id: 'ortigia',
        name: 'Ortigia, Siracusa',
        address: 'Via Savoia, 12',
        query: 'Via Savoia 12, Ortigia, Siracusa',
        priceMultiplier: 1.0,
        priceLabel: 'Listino Ortigia',
        phone: '+39 0931 445566',
        isWip: true,
        wipNote: 'Work in progress per apertura nuova sede, per ora chiuso.'
    },
    {
        id: 'messina',
        name: 'Messina',
        address: 'Via Risorgimento, 16',
        query: 'Via Risorgimento 16, Messina',
        priceMultiplier: 1.0,
        priceLabel: 'Listino Messina',
        phone: '+39 090 334455',
    },
    {
        id: 'bologna',
        name: 'Bologna',
        address: 'Via Don Giovanni Minzoni, 11/A',
        query: 'Via Don Giovanni Minzoni 11/A, Bologna',
        priceMultiplier: 1.0,
        priceLabel: 'Listino Bologna',
        phone: '+39 051 667788',
    },
    {
        id: 'milano',
        name: 'Milano',
        address: 'Via Cesare Correnti, 23',
        query: 'Via Cesare Correnti 23, Milano',
        priceMultiplier: 1.0,
        priceLabel: 'Listino Milano',
        phone: '+39 02 889900',
    },
];
function sanitizeExternalUrl(url, fallback = '#') {
    if (!url || typeof url !== 'string')
        return fallback;
    const trimmed = url.trim();
    if (trimmed.startsWith('/'))
        return trimmed;
    try {
        const parsed = new URL(trimmed);
        return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : fallback;
    }
    catch (e) {
        return fallback;
    }
}
// =========================================================================
// ORARI DI ORDINAZIONE UFFICIALI PER CIASCUNA SEDE
// day: 0=Domenica, 1=Lunedì, 2=Martedì, 3=Mercoledì, 4=Giovedì, 5=Venerdì, 6=Sabato
// =========================================================================
const STORE_SCHEDULES = {
    milano: {
        wip: false,
        deliveryCutoffMin: 22 * 60 + 30,
        windowsByDay: {
            0: [[660, 1380]],
            1: [[660, 1380]],
            2: [[660, 1380]],
            3: [[660, 1380]],
            4: [[660, 1380]],
            5: [[660, 1380]],
            6: [[660, 1380]]
        },
        weeklyRows: [
            { label: 'Tutti i giorni', labelEn: 'Every day', value: '11:00 – 23:00' },
            { label: 'Consegne Rider', labelEn: 'Rider delivery', value: 'fino alle 22:30', valueEn: 'until 22:30' }
        ]
    },
    bologna: {
        wip: false,
        deliveryCutoffMin: 23 * 60,
        windowsByDay: {
            0: [[1140, 1470]],
            1: [[720, 930], [1140, 1410]],
            2: [[720, 930], [1140, 1410]],
            3: [[720, 930], [1140, 1410]],
            4: [[720, 930], [1140, 1410]],
            5: [[720, 930], [1140, 1470]],
            6: [[720, 930], [1140, 1470]]
        },
        weeklyRows: [
            { label: 'Lun – Gio', labelEn: 'Mon – Thu', value: '12:00 – 15:30 · 19:00 – 23:30' },
            { label: 'Ven – Sab', labelEn: 'Fri – Sat', value: '12:00 – 15:30 · 19:00 – 00:30' },
            { label: 'Domenica', labelEn: 'Sunday', value: '19:00 – 00:30' },
            { label: 'Consegne Rider', labelEn: 'Rider delivery', value: 'fino alle 23:00', valueEn: 'until 23:00' }
        ]
    },
    messina: {
        wip: false,
        deliveryCutoffMin: 23 * 60,
        windowsByDay: {
            0: [[720, 900], [1140, 1410]],
            1: [[720, 900], [1140, 1410]],
            2: [[720, 900], [1140, 1410]],
            3: [[720, 900], [1140, 1410]],
            4: [[720, 900], [1140, 1410]],
            5: [[720, 900], [1140, 1680]],
            6: [[720, 900], [1140, 1680]]
        },
        weeklyRows: [
            { label: 'Dom – Gio', labelEn: 'Sun – Thu', value: '12:00 – 15:00 · 19:00 – 23:30' },
            { label: 'Ven – Sab', labelEn: 'Fri – Sat', value: '12:00 – 15:00 · 19:00 – 04:00' },
            { label: 'Consegne Rider', labelEn: 'Rider delivery', value: 'fino alle 23:00', valueEn: 'until 23:00' }
        ]
    },
    ortigia: {
        wip: true,
        deliveryCutoffMin: null,
        windowsByDay: {},
        weeklyRows: [
            { label: 'Stato', labelEn: 'Status', value: 'Apertura prossimamente', valueEn: 'Opening soon' }
        ]
    },
    'sant-agata': {
        wip: false,
        deliveryCutoffMin: 23 * 60,
        windowsByDay: {
            0: [[1140, 1410]],
            1: [[720, 900], [1140, 1410]],
            2: [[720, 900], [1140, 1410]],
            3: [[720, 900], [1140, 1410]],
            4: [[720, 900], [1140, 1410]],
            5: [[720, 900], [1140, 1440]],
            6: [[720, 900], [1140, 1440]]
        },
        weeklyRows: [
            { label: 'Lun – Gio', labelEn: 'Mon – Thu', value: '12:00 – 15:00 · 19:00 – 23:30' },
            { label: 'Ven – Sab', labelEn: 'Fri – Sat', value: '12:00 – 15:00 · 19:00 – 00:00' },
            { label: 'Domenica', labelEn: 'Sunday', value: '19:00 – 23:30' },
            { label: 'Consegne Rider', labelEn: 'Rider delivery', value: 'fino alle 23:00', valueEn: 'until 23:00' }
        ]
    },
    catania: {
        wip: false,
        deliveryCutoffMin: 23 * 60,
        windowsByDay: {
            0: [[1140, 1395]],
            1: [[720, 900], [1140, 1395]],
            2: [[720, 900], [1140, 1395]],
            3: [[720, 900], [1140, 1395]],
            4: [[720, 900], [1140, 1395]],
            5: [[720, 900], [1140, 1410]],
            6: [[720, 900], [1140, 1410]]
        },
        weeklyRows: [
            { label: 'Lun – Gio', labelEn: 'Mon – Thu', value: '12:00 – 15:00 · 19:00 – 23:15' },
            { label: 'Ven – Sab', labelEn: 'Fri – Sat', value: '12:00 – 15:00 · 19:00 – 23:30' },
            { label: 'Domenica', labelEn: 'Sunday', value: '19:00 – 23:15' },
            { label: 'Consegne Rider', labelEn: 'Rider delivery', value: 'fino alle 23:00', valueEn: 'until 23:00' }
        ]
    }
};
function formatScheduleMin(m) {
    const mm = ((m % 1440) + 1440) % 1440;
    const hh = String(Math.floor(mm / 60)).padStart(2, '0');
    const mi = String(mm % 60).padStart(2, '0');
    return `${hh}:${mi}`;
}
function getWeeklyScheduleRows(sched, lang = 'it') {
    const rows = Array.isArray(sched?.weeklyRows) ? sched.weeklyRows : [];
    return rows.map((r) => ({
        label: lang === 'en' && r.labelEn ? r.labelEn : r.label,
        value: lang === 'en' && r.valueEn ? r.valueEn : r.value,
    }));
}
function getStoreScheduleStatus(storeId, now = new Date(), orderType = null, lang = 'it') {
    const store = STORE_LOCATIONS.find(s => s.id === storeId);
    const sched = STORE_SCHEDULES[storeId];
    const storeName = store?.name || storeId || 'Sede';
    const s = (itText, enText) => (lang === 'en' ? enText : itText);
    if (!sched) {
        return {
            isOpen: true,
            isPickupOpen: true,
            isDeliveryOpen: true,
            pickupOnlyNow: false,
            isWip: false,
            deliveryCutoffLabel: null,
            badgeText: s('Aperto ora', 'Open now'),
            nextInfo: '',
            todayHours: '',
            todayLabel: '',
            weeklyRows: [],
            errorMessage: ''
        };
    }
    if (sched.wip) {
        return {
            isOpen: false,
            isPickupOpen: false,
            isDeliveryOpen: false,
            pickupOnlyNow: false,
            isWip: true,
            deliveryCutoffLabel: null,
            badgeText: s('In Apertura • Chiuso', 'Opening Soon • Closed'),
            nextInfo: s('Apertura prossimamente', 'Opening soon'),
            todayHours: s('Apertura prossimamente', 'Opening soon'),
            todayLabel: s('Work in progress — apertura prossimamente', 'Work in progress — opening soon'),
            weeklyRows: getWeeklyScheduleRows(sched, lang),
            errorMessage: s(`La sede di ${storeName} è al momento chiusa (Work in progress per apertura nuova sede). Seleziona un'altra sede per ordinare.`, `Our ${storeName} store is currently closed (work in progress). Please select another store to order.`)
        };
    }
    const day = now.getDay();
    const mins = now.getHours() * 60 + now.getMinutes();
    const todayWins = sched.windowsByDay[day] || [];
    const prevDay = (day + 6) % 7;
    const prevWins = sched.windowsByDay[prevDay] || [];
    const todayHours = todayWins.length > 0
        ? todayWins.map(([st, en]) => `${formatScheduleMin(st)} – ${formatScheduleMin(en)}`).join(' · ')
        : s('Solo sera', 'Dinner only');
    const todayLabel = todayWins.length > 0
        ? `${s('Oggi', 'Today')}: ${todayHours}`
        : s('Oggi: Solo fascia serale', 'Today: Dinner shift only');
    const todayMatch = todayWins.find(([st, en]) => mins >= st && mins < en);
    const prevMatch = prevWins.find(([st, en]) => en > 1440 && (mins + 1440) >= st && (mins + 1440) < en);
    const pickupMatch = todayMatch || prevMatch;
    const isPickupOpen = Boolean(pickupMatch);
    const cutoff = sched.deliveryCutoffMin ?? null;
    const deliveryCutoffLabel = cutoff != null ? formatScheduleMin(cutoff) : null;
    // Delivery con rider attivo solo nei turni diurni/serali fino al cutoff (i prolungamenti post-mezzanotte sono solo ritiro)
    const isDeliveryOpen = Boolean(todayMatch) && (cutoff == null || mins < cutoff);
    const pickupOnlyNow = isPickupOpen && !isDeliveryOpen;
    const pickupClosesStr = pickupMatch ? formatScheduleMin(pickupMatch[1]) : null;
    if (orderType === 'domicilio' && pickupOnlyNow) {
        return {
            isOpen: false,
            isPickupOpen: true,
            isDeliveryOpen: false,
            pickupOnlyNow: true,
            isWip: false,
            deliveryCutoffLabel,
            badgeText: s('Solo Ritiro', 'Pickup Only'),
            nextInfo: s(`Rider chiusi alle ${deliveryCutoffLabel} · Ritiro fino alle ${pickupClosesStr}`, `Delivery ended at ${deliveryCutoffLabel} · Pickup until ${pickupClosesStr}`),
            todayHours,
            todayLabel,
            weeklyRows: getWeeklyScheduleRows(sched, lang),
            errorMessage: s(`Le ordinazioni a domicilio con rider per ${storeName} terminano alle ${deliveryCutoffLabel}. Puoi comunque ordinare con Ritiro al Locale fino alle ${pickupClosesStr}.`, `Delivery orders for ${storeName} end at ${deliveryCutoffLabel}. You can still place a Store Pickup order until ${pickupClosesStr}.`)
        };
    }
    if (isPickupOpen) {
        const nextInfoText = pickupOnlyNow
            ? s(`Solo Ritiro fino alle ${pickupClosesStr}`, `Pickup only until ${pickupClosesStr}`)
            : (todayMatch
                ? s(`Aperto fino alle ${pickupClosesStr}`, `Open until ${pickupClosesStr}`)
                : s(`Aperto fino alle ${pickupClosesStr}`, `Open until ${pickupClosesStr}`));
        return {
            isOpen: true,
            isPickupOpen: true,
            isDeliveryOpen,
            pickupOnlyNow,
            isWip: false,
            deliveryCutoffLabel,
            badgeText: pickupOnlyNow ? s('Solo Ritiro', 'Pickup Only') : s('Aperto ora', 'Open now'),
            nextInfo: nextInfoText,
            todayHours,
            todayLabel,
            weeklyRows: getWeeklyScheduleRows(sched, lang),
            errorMessage: ''
        };
    }
    const nextToday = todayWins.find(([st]) => st > mins);
    let nextInfo = s('Attualmente chiuso', 'Currently closed');
    if (nextToday) {
        nextInfo = s(`Riapre alle ${formatScheduleMin(nextToday[0])}`, `Reopens at ${formatScheduleMin(nextToday[0])}`);
    }
    else {
        const tomorrowWins = sched.windowsByDay[(day + 1) % 7] || [];
        if (tomorrowWins.length > 0) {
            nextInfo = s(`Riapre domani alle ${formatScheduleMin(tomorrowWins[0][0])}`, `Reopens tomorrow at ${formatScheduleMin(tomorrowWins[0][0])}`);
        }
    }
    return {
        isOpen: false,
        isPickupOpen: false,
        isDeliveryOpen: false,
        pickupOnlyNow: false,
        isWip: false,
        deliveryCutoffLabel,
        badgeText: s('Chiuso ora', 'Closed now'),
        nextInfo,
        todayHours,
        todayLabel,
        weeklyRows: getWeeklyScheduleRows(sched, lang),
        errorMessage: s(`Ordinazioni chiuse per ${storeName} (${todayLabel}). ${nextInfo}.`, `Ordering closed for ${storeName} (${todayLabel}). ${nextInfo}.`)
    };
}
const ONLINE_PAYMENT_METHODS = [
    { id: 'card', icon: 'carta', iconImg: '/images/icons/carta.png', labelIt: 'Carta di Credito / Debito', labelEn: 'Credit / Debit Card', badgeIt: 'Istantaneo ✓', badgeEn: 'Instant ✓', descIt: 'Visa, Mastercard, American Express e carte prepagate.', descEn: 'Visa, Mastercard, Amex and debit cards.' },
    { id: 'apple_pay', icon: '📱', iconImg: '/images/logos/apple-google-pay.png', labelIt: 'Apple Pay / Google Pay', labelEn: 'Apple Pay / Google Pay', badgeIt: 'Tap & Pay ✓', badgeEn: 'Tap & Pay ✓', descIt: 'Paga in un tocco con Apple Pay o Google Pay.', descEn: 'Fast one-tap payment via Apple Pay or Google Pay.' },
    { id: 'paypal', icon: '🅿️', iconImg: '/images/logos/paypal.png', labelIt: 'PayPal', labelEn: 'PayPal', badgeIt: 'Express ✓', badgeEn: 'Express ✓', descIt: 'Paga rapidamente con il tuo account PayPal.', descEn: 'Pay quickly with your PayPal account.' },
];
const isOnlinePaymentMethod = (m) => ['card', 'apple_pay', 'paypal', 'stripe'].includes(m);
function validateClientPhoneNumber(rawPhone) {
    const input = String(rawPhone || '').trim();
    if (!input) {
        return { valid: false, error: 'Inserisci il numero di telefono per la comanda.' };
    }
    if (/[a-zA-Z]/.test(input) || /[^0-9+\s\-().]/.test(input)) {
        return { valid: false, error: 'Sono ammessi solo cifre, spazi, trattini e il prefisso +.' };
    }
    let compact = input.replace(/[\s\-().]/g, '');
    if (compact.startsWith('00'))
        compact = '+' + compact.slice(2);
    if ((compact.match(/\+/g) || []).length > 1 || (compact.includes('+') && !compact.startsWith('+'))) {
        return { valid: false, error: 'Formato prefisso internazionale non valido.' };
    }
    let localDigits = '';
    let normalized = '';
    if (compact.startsWith('+')) {
        const allDigits = compact.slice(1);
        if (!/^[1-9]\d{7,14}$/.test(allDigits)) {
            return { valid: false, error: 'Numero internazionale non valido (es. +39 347 1234567).' };
        }
        if (allDigits.startsWith('39')) {
            localDigits = allDigits.slice(2);
            if (!/^3[1-9]\d{7,8}$/.test(localDigits) && !/^0\d{5,10}$/.test(localDigits)) {
                return { valid: false, error: 'Inserisci un cellulare o fisso italiano valido.' };
            }
            normalized = '+39 ' + localDigits;
        }
        else {
            localDigits = allDigits;
            normalized = '+' + allDigits;
        }
    }
    else {
        localDigits = compact;
        if (!/^3[1-9]\d{7,8}$/.test(localDigits) && !/^0\d{5,10}$/.test(localDigits)) {
            return { valid: false, error: 'Inserisci un numero italiano valido (es. 347 1234567 o +39 ...).' };
        }
        normalized = '+39 ' + localDigits;
    }
    const hasSeqRun = (d, minRun = 7) => {
        if (d.length < minRun)
            return false;
        let asc = 1, desc = 1;
        for (let i = 1; i < d.length; i++) {
            const prev = d.charCodeAt(i - 1);
            const curr = d.charCodeAt(i);
            asc = curr === prev + 1 ? asc + 1 : 1;
            desc = curr === prev - 1 ? desc + 1 : 1;
            if (asc >= minRun || desc >= minRun)
                return true;
        }
        return false;
    };
    if (new Set(localDigits).size <= 1 || /(.)\1{6,}/.test(localDigits) || hasSeqRun(localDigits, 7)) {
        return { valid: false, error: 'Inserisci un numero reale (no cifre ripetute o sequenze fittizie).' };
    }
    return { valid: true, normalized };
}
function validateClientEmail(rawEmail) {
    const email = String(rawEmail || '').trim().toLowerCase();
    if (!email) {
        return { valid: false, error: 'Inserisci un indirizzo email per ricevere la conferma.' };
    }
    if (email.length > 150 || /\s/.test(email) || email.includes('..')) {
        return { valid: false, error: 'Formato email non valido.' };
    }
    const match = email.match(/^([a-z0-9.!#$%&'*+/=?^_`{|}~-]+)@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/);
    if (!match) {
        return { valid: false, error: 'Inserisci un indirizzo email valido (es. mario@email.it).' };
    }
    const domain = match[2];
    const tld = domain.split('.').pop() || '';
    if (tld.length < 2 || /^\d+$/.test(tld)) {
        return { valid: false, error: 'Dominio email non valido.' };
    }
    const typoMap = {
        'gmial.com': 'gmail.com',
        'gmal.com': 'gmail.com',
        'gamil.com': 'gmail.com',
        'gnail.com': 'gmail.com',
        'gmail.it': 'gmail.com',
        'gmail.con': 'gmail.com',
        'hotmal.com': 'hotmail.com',
        'hotmial.com': 'hotmail.com',
        'hotmail.con': 'hotmail.com',
        'outlok.com': 'outlook.com',
        'yaho.com': 'yahoo.com',
        'yaho.it': 'yahoo.it',
        'libero.con': 'libero.it',
    };
    if (typoMap[domain]) {
        return { valid: false, error: `Dominio sospetto (@${domain}): intendevi @${typoMap[domain]}?` };
    }
    return { valid: true, normalized: email };
}
// Calcola le fasce orarie da 15 minuti prenotabili SOLO PER OGGI (mai giorni futuri)
function getTodayReservationSlots(storeId, orderType = 'asporto', now = new Date()) {
    const sched = STORE_SCHEDULES[storeId];
    if (!sched || sched.wip)
        return [];
    const day = now.getDay();
    const todayWins = sched.windowsByDay[day] || [];
    if (todayWins.length === 0)
        return [];
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const minStart = Math.ceil((nowMins + 15) / 15) * 15;
    const cutoff = sched.deliveryCutoffMin ?? null;
    const slots = [];
    todayWins.forEach(([wStart, wEnd], winIdx) => {
        let effectiveEnd = Math.min(wEnd, 1440); // Solo nello stesso giorno (max 24:00)
        if (orderType === 'domicilio' && cutoff != null) {
            effectiveEnd = Math.min(effectiveEnd, cutoff);
        }
        const startFrom = Math.max(wStart, minStart);
        for (let s = Math.ceil(startFrom / 15) * 15; s + 15 <= effectiveEnd; s += 15) {
            const e = s + 15;
            const endLabel = e === 1440 ? '00:00' : formatScheduleMin(e);
            const label = `${formatScheduleMin(s)}–${endLabel}`;
            slots.push({
                value: label,
                startMin: s,
                endMin: e,
                shift: s < 16 * 60 ? 'pranzo' : 'cena',
                windowIndex: winIdx,
            });
        }
    });
    return slots;
}
// STRADARIO E SUGGERIMENTI INDIRIZZI PER SEDE CON CAP PREDEFINITI
const CITY_STREETS = {
    catania: {
        defaultCap: '95124',
        streets: [
            'Via Vittorio Emanuele Orlando',
            'Via Etnea',
            'Corso Italia',
            'Viale XX Settembre',
            'Via Umberto I',
            'Via Antonino di Sangiuliano',
            'Piazza Duomo',
            'Via Plebiscito',
            'Viale Vittorio Veneto',
            'Corso delle Province',
            'Via Androne',
            'Via Garibaldi',
            'Via Crociferi',
            'Viale Jonio'
        ]
    },
    'sant-agata': {
        defaultCap: '95030',
        streets: [
            'Via Umberto',
            'Via San Michele Martire',
            'Via Vincenzo Bellini',
            'Via Kennedy',
            'Via Roma',
            'Via Francicanava',
            'Via Scala di Betta',
            'Via Leucatia',
            'Via Cavour'
        ]
    },
    ortigia: {
        defaultCap: '96100',
        streets: [
            'Via Savoia',
            'Corso Giacomo Matteotti',
            'Via Roma',
            'Piazza Duomo',
            'Lungomare Alfeo',
            'Via della Maestranza',
            'Via Cavour',
            'Riva della Posta',
            'Via Amalfitania',
            'Via della Giudecca'
        ]
    },
    messina: {
        defaultCap: '98122',
        streets: [
            'Via Risorgimento',
            'Viale San Martino',
            'Via Garibaldi',
            'Corso Cavour',
            'Via Tommaso Cannizzaro',
            'Viale Boccetta',
            'Via I Settembre',
            'Piazza Cairoli',
            'Via Cesare Battisti'
        ]
    },
    bologna: {
        defaultCap: '40121',
        streets: [
            'Via Don Giovanni Minzoni',
            "Via dell'Indipendenza",
            'Via Ugo Bassi',
            'Via Rizzoli',
            'Via San Felice',
            "Via D'Azeglio",
            'Via Santo Stefano',
            'Via Saragozza',
            'Via Castiglione',
            'Via Guglielmo Marconi',
            'Via Galliera',
            'Piazza Maggiore'
        ]
    },
    milano: {
        defaultCap: '20123',
        streets: [
            'Via Cesare Correnti',
            'Corso di Porta Ticinese',
            'Corso Magenta',
            'Via Torino',
            'Corso Buenos Aires',
            'Via Dante',
            'Corso Vittorio Emanuele II',
            'Via della Moscova',
            'Corso Como',
            'Via Brera',
            'Viale Papiniano',
            'Via Marghera',
            'Viale Coni Zugna',
            'Corso Genova'
        ]
    }
};
// Helper per applicare moltiplicatore sede in modo uniforme (exact cents per mult === 1.0)
function applyStoreMultiplier(amount, mult) {
    const val = parseFloat(amount) || 0;
    if (!mult || mult === 1.0)
        return Math.round(val * 100) / 100;
    return Math.round(val * mult * 10) / 10;
}
// Helper per calcolare il prezzo dinamico per sede (supporta prodotto oggetto con storePrices dedicati, oppure basePrice numerico)
function getStorePrice(productOrBasePrice, storeId) {
    if (!storeId || productOrBasePrice == null)
        return null;
    if (typeof productOrBasePrice === 'object') {
        const prod = productOrBasePrice;
        if (prod.storePrices && prod.storePrices[storeId] != null && prod.storePrices[storeId] !== '') {
            const custom = parseFloat(prod.storePrices[storeId]);
            if (!isNaN(custom) && custom > 0)
                return custom;
        }
        const store = STORE_LOCATIONS.find(s => s.id === storeId);
        const mult = store ? (store.priceMultiplier || 1.0) : 1.0;
        const baseP = parseFloat(prod.price) || 0;
        if (mult === 1.0)
            return baseP;
        return Math.round(baseP * mult * 10) / 10;
    }
    const store = STORE_LOCATIONS.find(s => s.id === storeId);
    const mult = store ? (store.priceMultiplier || 1.0) : 1.0;
    const baseP = parseFloat(productOrBasePrice) || 0;
    if (mult === 1.0)
        return baseP;
    return Math.round(baseP * mult * 10) / 10;
}
// CONFIGURAZIONE STRUTTURALE DI BASE DEL SITO (SUPERADMIN CMS)
// =========================================================================
// GEOFENCING: RAGGIO DI CONSEGNA (5 KM) E STRADARIO UFFICIALE DELLE 6 BOTTEGHE
// =========================================================================
const DELIVERY_ZONES = {
    catania: {
        name: 'Catania',
        maxKm: 5.0,
        lat: 37.5165,
        lng: 15.0970,
        validCaps: ['95121', '95122', '95123', '95124', '95125', '95126', '95127', '95128', '95129', '95131'],
        streetsWithDistance: {
            'Via Vittorio Emanuele Orlando': 0.1,
            'Corso Italia': 0.6,
            'Viale XX Settembre': 0.9,
            'Via Etnea': 1.2,
            'Via Umberto I': 1.1,
            'Piazza Duomo': 1.8,
            'Via Antonino di Sangiuliano': 1.5,
            'Viale Vittorio Veneto': 1.4,
            'Via Crociferi': 2.0,
            'Via Garibaldi': 2.2,
            'Via Plebiscito': 2.5,
            'Corso delle Province': 1.0,
            'Via Androne': 1.3,
            'Viale Jonio': 0.8
        }
    },
    'sant-agata': {
        name: "Sant'Agata li Battiati",
        maxKm: 5.0,
        lat: 37.5583,
        lng: 15.0811,
        validCaps: ['95030', '95027', '95037', '95041', '95039'],
        streetsWithDistance: {
            'Via Umberto': 0.2,
            'Via Roma': 0.5,
            'Via San Michele Martire': 0.8,
            'Via Vincenzo Bellini': 0.7,
            'Via Kennedy': 1.1,
            'Via Francicanava': 1.4,
            'Via Scala di Betta': 1.6,
            'Via Leucatia': 2.0,
            'Via Cavour': 1.8
        }
    },
    santagata: {
        name: "Sant'Agata li Battiati",
        maxKm: 5.0,
        lat: 37.5583,
        lng: 15.0811,
        validCaps: ['95030', '95027', '95037', '95041', '95039'],
        streetsWithDistance: {
            'Via Umberto': 0.2,
            'Via Roma': 0.5,
            'Via San Michele Martire': 0.8,
            'Via Vincenzo Bellini': 0.7,
            'Via Kennedy': 1.1,
            'Via Francicanava': 1.4,
            'Via Scala di Betta': 1.6,
            'Via Leucatia': 2.0,
            'Via Cavour': 1.8
        }
    },
    ortigia: {
        name: 'Ortigia (Siracusa)',
        maxKm: 5.0,
        lat: 37.0645,
        lng: 15.2925,
        validCaps: ['96100'],
        streetsWithDistance: {
            'Via Savoia': 0.1,
            'Riva della Posta': 0.3,
            'Corso Giacomo Matteotti': 0.4,
            'Via Cavour': 0.6,
            'Piazza Duomo': 0.8,
            'Via della Maestranza': 0.9,
            'Via della Giudecca': 1.1,
            'Lungomare Alfeo': 1.0,
            'Via Roma': 0.5,
            'Via Amalfitania': 0.7
        }
    },
    messina: {
        name: 'Messina',
        maxKm: 5.0,
        lat: 38.1885,
        lng: 15.5512,
        validCaps: ['98121', '98122', '98123', '98124', '98125'],
        streetsWithDistance: {
            'Via Risorgimento': 0.1,
            'Via Cesare Battisti': 0.4,
            'Piazza Cairoli': 0.6,
            'Viale San Martino': 0.8,
            'Via Tommaso Cannizzaro': 0.7,
            'Via Garibaldi': 1.1,
            'Corso Cavour': 1.3,
            'Via I Settembre': 0.9,
            'Viale Boccetta': 2.2
        }
    },
    bologna: {
        name: 'Bologna',
        maxKm: 5.0,
        lat: 44.5020,
        lng: 11.3385,
        validCaps: ['40121', '40122', '40123', '40124', '40125', '40126', '40131', '40134'],
        streetsWithDistance: {
            'Via Don Giovanni Minzoni': 0.1,
            'Via Guglielmo Marconi': 0.4,
            'Via San Felice': 0.7,
            'Via Ugo Bassi': 0.8,
            "Via dell'Indipendenza": 0.9,
            'Via Galliera': 0.6,
            'Piazza Maggiore': 1.2,
            'Via Rizzoli': 1.3,
            "Via D'Azeglio": 1.4,
            'Via Santo Stefano': 1.8,
            'Via Castiglione': 1.7,
            'Via Saragozza': 1.9
        }
    },
    milano: {
        name: 'Milano',
        maxKm: 5.0,
        lat: 45.4595,
        lng: 9.1805,
        validCaps: ['20121', '20122', '20123', '20124', '20135', '20136', '20144', '20145'],
        streetsWithDistance: {
            'Via Cesare Correnti': 0.1,
            'Via Torino': 0.5,
            'Corso di Porta Ticinese': 0.6,
            'Corso Magenta': 0.8,
            'Piazza Duomo': 1.2,
            'Corso Buenos Aires': 3.4,
            'Via Dante': 1.0,
            'Navigli': 1.1,
            'Corso di Porta Romana': 1.6,
            'Viale Papiniano': 1.2
        }
    }
};
function checkDeliveryCoverage(storeId, cap, street) {
    const zone = DELIVERY_ZONES[storeId] || DELIVERY_ZONES['catania'];
    const cleanCap = (cap || '').trim();
    if (!cleanCap || cleanCap.length < 5) {
        return {
            status: 'INCOMPLETE',
            isDeliverable: false,
            distanceKm: null,
            maxKm: zone.maxKm,
            message: 'Inserisci il CAP a 5 cifre per verificare la copertura di consegna'
        };
    }
    if (!zone.validCaps.includes(cleanCap)) {
        return {
            status: 'OUT_OF_RANGE',
            isDeliverable: false,
            distanceKm: null,
            maxKm: zone.maxKm,
            message: `Il CAP ${cleanCap} non rientra nel raggio di consegna (circa ${zone.maxKm} km) della bottega di ${zone.name}.`
        };
    }
    let dist = 2.4;
    if (street) {
        const sLower = street.toLowerCase();
        for (const [stName, d] of Object.entries(zone.streetsWithDistance || {})) {
            if (sLower.includes(stName.toLowerCase()) || stName.toLowerCase().includes(sLower)) {
                dist = d;
                break;
            }
        }
    }
    if (dist <= zone.maxKm) {
        const minMins = Math.round(15 + dist * 3.5);
        const maxMins = minMins + 10;
        return {
            status: 'IN_RANGE',
            isDeliverable: true,
            distanceKm: dist,
            maxKm: zone.maxKm,
            timeEstimate: `${minMins}-${maxMins} min`,
            message: `Bottega di ${zone.name}: indirizzo coperto (~${dist.toFixed(1)} km) • Consegna stimata in ${minMins}-${maxMins} min 🛵`
        };
    }
    else {
        return {
            status: 'OUT_OF_RANGE',
            isDeliverable: false,
            distanceKm: dist,
            maxKm: zone.maxKm,
            message: `Distanza stimata: ${dist.toFixed(1)} km (Supera il limite massimo di ${zone.maxKm} km per ${zone.name}).`
        };
    }
}
// =========================================================================
// REGISTRO UFFICIALE ALLERGENI & PROTOCOLLO HACCP (REG. UE 1169/2011)
// =========================================================================
const ALLERGENS_CATALOG = [
    { id: 'glutine', label: 'Glutine', icon: '🌾', desc: 'Cereali contenenti glutine (grano, segale, orzo, farro)' },
    { id: 'latte', label: 'Latte & Lattosio', icon: '🥛', desc: 'Latte e derivati, cheddar fuso, fontina DOP, burro chiarificato' },
    { id: 'uova', label: 'Uova', icon: '🥚', desc: 'Uova fresche e maionesi artigianali emulsionate' },
    { id: 'sesamo', label: 'Semi di Sesamo', icon: '🌱', desc: 'Semi di sesamo tostati sui bun potato artigianali' },
    { id: 'soia', label: 'Soia', icon: '🌿', desc: 'Proteine di soia nel patty vegetale e salse fusion' },
    { id: 'senape', label: 'Senape', icon: '🟡', desc: 'Senape in grani e salse burger speciali' },
    { id: 'solfiti', label: 'Solfiti', icon: '🍷', desc: "Cipolle caramellate all'aceto e cetriolini sottaceto" },
    { id: 'arachidi', label: 'Arachidi', icon: '🥜', desc: "Burro d'arachidi (Nip's Special) e preparazioni speciali" },
    { id: 'frutta_guscio', label: 'Frutta a guscio', icon: '🌰', desc: 'Possibili tracce di lavorazione in laboratorio' }
];
const PRODUCT_ALLERGENS_MAP = {
    "menu-gta-nip": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🟡 Senape"
    ],
    "menu-classic-smash": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🟡 Senape"
    ],
    "menu-smash-chicken": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🟡 Senape"
    ],
    "menu-smash-horse": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo"
    ],
    "menu-smash-smoke": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🍷 Solfiti"
    ],
    "menu-oklahoma": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🟡 Senape"
    ],
    "menu-double-truffle": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo"
    ],
    "menu-smash-special": [
        "🌾 Glutine",
        "🥜 Arachidi",
        "🥛 Latte & Lattosio",
        "🌱 Semi di Sesamo"
    ],
    "nip-special-gta": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🟡 Senape"
    ],
    "nip-classic-smash": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🟡 Senape"
    ],
    "nip-smash-chicken": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🟡 Senape"
    ],
    "nip-smash-horse": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo"
    ],
    "nip-smash-smoke": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🍷 Solfiti"
    ],
    "nip-oklahoma": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo",
        "🟡 Senape"
    ],
    "nip-double-truffle": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🌱 Semi di Sesamo"
    ],
    "nip-smash-special": [
        "🌾 Glutine",
        "🥜 Arachidi",
        "🥛 Latte & Lattosio",
        "🌱 Semi di Sesamo"
    ],
    "smash-fries-gta": [
        "🥛 Latte & Lattosio",
        "🥚 Uova",
        "🟡 Senape",
        "🌾 Glutine (possibili tracce)"
    ],
    "classic-crispy-fries": [
        "🌾 Glutine (possibili tracce da laboratorio)"
    ],
    "sweet-potato-fries": [
        "🌾 Glutine (possibili tracce da laboratorio)"
    ],
    "pop-chicken-spicy": [
        "🌾 Glutine",
        "🥚 Uova",
        "🟡 Senape"
    ],
    "chicken-nuggets": [
        "🌾 Glutine",
        "🥚 Uova"
    ],
    "smash-burger-fries": [
        "🥛 Latte & Lattosio",
        "🌾 Glutine (possibili tracce)"
    ],
    "smashed-potatoes": [
        "🥛 Latte & Lattosio"
    ],
    "corn-dog": [
        "🌾 Glutine",
        "🥚 Uova",
        "🥛 Latte & Lattosio"
    ],
    "acqua-naturale": [],
    "acqua-frizzante": [],
    "coca-cola": [],
    "coca-cola-zero": [],
    "chinotto": [],
    "fanta": [],
    "birra-33cl": [
        "🌾 Glutine (Malto d'orzo)"
    ],
    "lemon-soda": [],
    "sprite": [],
    "salsa-smoke": [
        "🥚 Uova",
        "🟡 Senape",
        "🍷 Solfiti"
    ],
    "mayo-salmoriglio": [
        "🥚 Uova",
        "🟡 Senape"
    ],
    "salsa-tartufo": [
        "🥚 Uova",
        "🥛 Latte & Lattosio"
    ],
    "salsa-nip": [
        "🥚 Uova",
        "🟡 Senape",
        "🍷 Solfiti"
    ],
    "bun-nutella": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥜 Frutta a guscio (Nocciole)",
        "🌿 Soia"
    ],
    "churros-homemade": [
        "🌾 Glutine",
        "🥛 Latte & Lattosio",
        "🥚 Uova"
    ]
};
const INITIAL_SITE_CONFIG = {
    brandName: 'Nip Burger - Smash In Town',
    logoUrl: '/logo.png',
    hero: {
        "backgroundMode": "video",
        "backgroundImageUrl": "",
        "videoUrl": "/uploads/video_1795616888_ce36d4e7.mov",
        "posterUrl": "/uploads/media_1795773897_6fabf076.jpg",
        "badgeText": "TAKE A NIP",
        "title": "SMASH REVOLUTION",
        "subtitle": "Carne di prima scelta, pane artigianale proveniente da forni vicini alle nostre location. Uno smash come si deve!",
        "ctaMenuText": "ORDINA ORA",
        "ctaLocationsText": "LE NOSTRE 6 BOTTEGHE"
    },
    blackBox: {
        "storyPhoto": "/uploads/media_1795616933_f08e6054.jpg",
        "subtitle": "Small Spaces.",
        "title1": "Big Flavor.",
        "title2": "Massive Scale.",
        "text1": "Nip nasce a fine 2024 dall'idea di due giovani imprenditori: un brand di smash burger pensato per crescere.",
        "text2": "Locali piccoli ed essenziali, pensati per take away e delivery. Niente sala, niente fronzoli: più attenzione alla piastra, più velocità per te.",
        "photo1": "/uploads/media_1795616939_7a5e8f5a.jpg",
        "photo2": "/uploads/media_1795616942_b5eb641a.jpg"
    },
    instagram: {
        "handle": "@nip.burger",
        "link": "https://instagram.com/nip.burger",
        "buttonText": "Segui su Instagram",
        "accessToken": "",
        "lastSync": null,
        "posts": [
            {
                "id": "ig-1",
                "image": "/uploads/ig_Df-Hx5oin09_1795617759_4e5d85e9.jpg",
                "caption": "🚨È arrivata la NIP VICE CITY COLLECTION!\n\n🍔 Nip Vice City Special: doppio patty di manzo, provola, cheddar, cipolla saltata con burro e pepe, jalapeño, Candy Crime Bacon e salsa BBQ bianca.\n\n🍟 Nip Vice City Smash Burger Fries: patatine classiche e dolci, sommerse dagli stessi ingredienti Vice style.\n\n🥤 Bevanda a scelta per completare la missione.\n🍔 Disponibile in tutte le sedi\n\n #ViceCityCollection #ViceCitySpecial #BurgerLovers #gtavı",
                "permalink": "https://www.instagram.com/p/Df-Hx5oin09/",
                "media_type": "IMAGE"
            },
            {
                "id": "ig-2",
                "image": "/uploads/ig_Df67NO3Dm70_1795619061_08e366d7.jpg",
                "caption": "Un nuovo indirizzo per gli amanti degli smash burger a Milano! 🍔 \n\nSi chiama NIP Burger e la particolarità è il loro tocco di Sicilia, con ingredienti come il salmoriglio e la carne di cavallo. 😳\n\nQui tutto viene preparato al momento, con tanta attenzione all'artigianalità, e i prezzi partono da 7€. ✨\n\nSalva questo nuovo indirizzo e seguici per tutte le novità su Milano! 📲\n\n @nip.burger \n📍 Via Cesare Correnti 23, Milano\n\n #secretmilano #milano #smashburger #burgerlover #foodmilano Visualizza tutti i commenti",
                "permalink": "https://www.instagram.com/p/Df67NO3Dm70/",
                "media_type": "IMAGE"
            },
            {
                "id": "ig-3",
                "image": "/uploads/ig_Df6w6X7IL3Y_1795619063_69124191.jpg",
                "caption": "𝗤𝗨𝗘𝗦𝗧𝗢 𝗡𝗢𝗡 𝗘’ 𝗜𝗟 𝗦𝗢𝗟𝗜𝗧𝗢 𝗦𝗠𝗔𝗦𝗛 𝗕𝗨𝗥𝗚𝗘𝗥🍔✨ \n\nTi do tre motivi (più uno!) per cui questa nuova apertura a Milano va provata 👇🏻\n\n📍Da Catania è arrivato @nip.burger e fidatevi che non è uguale agli altri✨. Tra i motivi per cui vale la pena farci un salto:\n\n1️⃣ 𝙉𝙤𝙣 𝙨𝙞 𝙛𝙚𝙧𝙢𝙖𝙣𝙤 𝙖𝙡 𝙘𝙡𝙖𝙨𝙨𝙞𝙘𝙤 𝙢𝙖𝙣𝙯𝙤: in menu trovate anche il 🍗pollo smashato e — super fedele alle origini siciliane — la carne di cavallo con provola affumicata e mayo al salmoriglio😍\n\n2️⃣ 𝙄𝙡 𝙗𝙪𝙣 𝙖𝙧𝙩𝙞𝙜𝙞𝙖𝙣𝙖𝙡𝙚: è fatto apposta per loro con un ingrediente segreto e risulta davvero morbidissimo🫠🫠\n\n3️⃣ 𝘼𝙗𝙗𝙞𝙣𝙖𝙢𝙚𝙣𝙩𝙞 𝙥𝙖𝙧𝙩𝙞𝙘𝙤𝙡𝙖𝙧𝙞: il 𝗡𝗶𝗽’𝘀 𝗦𝗽𝗲𝗰𝗶𝗮𝗹 ha doppio patty, doppio cheddar, bacon jam e… burro d’arachidi. Sulla carta sembra strano, ma insieme stanno benissimo! \n\n➕ I prezzi: con +4€ fate la formula menù (quindi con 11-12€ avete tutto) e hanno tantissime convenzioni per gli studenti📚\n\n📍 Nip Burger – Via Cesare Correnti 23, Milano\n🚊 De Amicis (M4)\n\nadv\n #milanofood #smashburger #foodblogger #newopeningmilano #dovemangiareamilano Visualizza tutti i commenti: 5",
                "permalink": "https://www.instagram.com/reel/Df6w6X7IL3Y/",
                "media_type": "IMAGE"
            },
            {
                "id": "ig-4",
                "image": "/uploads/ig_Df2aKVVKgvW_1795619064_b2debf04.jpg",
                "caption": "🍔 E’ ARRIVATO IL NOSTRO MENÙ VICE CITY COLLECTION \n🗓️ Disponibile in tutte le sedi Nip\n🎟️ E guarda il video fino alla fine, perché c’è una sorpresa per voi… 👀\n\nFidatevi, ne vale la pena.\nIl gioco è appena iniziato. 🕹️🍔 \n\n #gta #gtavi #nipburger #smashburger Visualizza tutti i commenti: 7",
                "permalink": "https://www.instagram.com/reel/Df2aKVVKgvW/",
                "media_type": "IMAGE"
            },
            {
                "id": "ig-5",
                "image": "/uploads/ig_Dfz1uljxnPI_1795619066_f4759a52.jpg",
                "caption": "A Milano arriva uno smash fuori dagli schemi 🍔🔥\n\nQui ho trovato una proposta di personalità, dai classici burger di manzo a quelli decisamente più particolari con carne di cavallo e sovracoscia di pollo 🤯\n\nIl tutto racchiuso in un pane artigianale morbidissimo e prezzi che non ti aspetti per Milano 💸\n\n📍 Nip Burger - Via Cesare Correnti, 23 (M4 De Amicis, zona Colonne San Lorenzo)\n\n📲 Mandalo a chi cerca uno smash burger diverso dal solito e seguimi per altre novità su Milano\n\nAdv @nip.burger \n #smashburger #milano #milanofood #burger #dovemangiareamilano Visualizza tutti i commenti: 23",
                "permalink": "https://www.instagram.com/reel/Dfz1uljxnPI/",
                "media_type": "IMAGE"
            },
            {
                "id": "ig-6",
                "image": "/uploads/ig_DfutvGrMTuR_1795619067_1816faa5.jpg",
                "caption": "🎮 Jason e Lucia approdano, dopo un’attesa lunga 13 anni, nel cuore di Vice City. E per festeggiare il loro arrivo stiamo preparando un MENÙ SPECIALE in EDIZIONE LIMITATA per tutto novembre! \n\n👉🏼 Seguici per scoprire tutte le novità.\n\n #nipburger #smashburgers #gta #gtavi Visualizza tutti i commenti",
                "permalink": "https://www.instagram.com/p/DfutvGrMTuR/",
                "media_type": "IMAGE"
            }
        ],
        "hasAccessToken": false
    },
    contacts: {
        "title": "Fame? Take a NIP.",
        "subtitle": "Ordina online, ritira in negozio o seguici su Instagram per le novità.",
        "btn1Text": "Contattaci",
        "btn1Link": "mailto:nipgroupsite@gmail.com?subject=Richiesta%20Informazioni%20-%20NIP%20Burger",
        "btn2Text": "@NIP.BURGER",
        "btn2Link": "https://www.instagram.com/nip.burger/",
        "email": "nipgroupsite@gmail.com",
        "phone": "+39 095 223344"
    },
    storePhones: STORE_LOCATIONS.reduce((acc, loc) => {
        acc[loc.id] = loc.phone;
        return acc;
    }, {}),
    adventCalendar: {
        enabled: true,
        eyebrow: 'SPECIALE DICEMBRE • 1 – 25 DICEMBRE',
        title: "Il Calendario dell'Avvento di Nip",
        subtitle: 'Ogni giorno fino a Natale una promo speciale per te! Le caselle seguono l’orario ufficiale italiano del server.',
        offers: Array.from({ length: 25 }, (_, idx) => {
            const day = idx + 1;
            return {
                day,
                badge: `${day} DICEMBRE`,
                title: 'Sorpresa Segreta',
                titleEn: 'Secret Surprise',
                description: `Questa offerta è segreta e si sbloccherà il ${day} Dicembre secondo l'orario italiano del server.`,
                descriptionEn: `This offer is secret and unlocks on December ${day} (Italian server time).`,
                promoCode: '',
                discountType: 'fixed',
                discountValue: 0,
                minOrder: 0,
                targetProductIds: [],
                targetPrice: 0,
                timeWindow: 'all',
                sealed: true
            };
        })
    }
};
function getStorePhone(storeOrId, siteConfig) {
    const id = typeof storeOrId === 'string' ? storeOrId : storeOrId?.id;
    if (id && siteConfig?.storePhones && siteConfig.storePhones[id] && String(siteConfig.storePhones[id]).trim()) {
        return String(siteConfig.storePhones[id]).trim();
    }
    const found = typeof storeOrId === 'object' ? storeOrId : STORE_LOCATIONS.find(s => s.id === id);
    return found?.phone || siteConfig?.contacts?.phone || '';
}
function formatTelHref(phone) {
    const clean = String(phone || '').replace(/[^\d+]/g, '');
    return clean ? `tel:${clean}` : '#contatti';
}
function mergeSiteConfig(base, override) {
    const b = base || INITIAL_SITE_CONFIG;
    const o = override || {};
    return {
        ...b,
        ...o,
        hero: { ...(b.hero || {}), ...(o.hero || {}) },
        blackBox: { ...(b.blackBox || {}), ...(o.blackBox || {}) },
        instagram: {
            ...(b.instagram || {}),
            ...(o.instagram || {}),
            posts: Array.isArray(o.instagram?.posts) && o.instagram.posts.length > 0 ? o.instagram.posts : (b.instagram?.posts || [])
        },
        contacts: { ...(b.contacts || {}), ...(o.contacts || {}) },
        storePhones: { ...(b.storePhones || {}), ...(o.storePhones || {}) },
        adventCalendar: normalizeClientAdventConfig({ ...(b.adventCalendar || {}), ...(o.adventCalendar || {}) })
    };
}
function normalizeClientAdventConfig(raw) {
    const def = INITIAL_SITE_CONFIG.adventCalendar;
    const src = raw && typeof raw === 'object' ? raw : {};
    const rawOffers = Array.isArray(src.offers) ? src.offers : [];
    return {
        enabled: src.enabled !== false,
        eyebrow: src.eyebrow || def.eyebrow,
        eyebrowEn: typeof src.eyebrowEn === 'string' ? src.eyebrowEn : '',
        title: src.title || def.title,
        titleEn: typeof src.titleEn === 'string' ? src.titleEn : '',
        subtitle: src.subtitle || def.subtitle,
        subtitleEn: typeof src.subtitleEn === 'string' ? src.subtitleEn : '',
        offers: def.offers.map((d) => {
            const found = rawOffers.find((o) => Number(o?.day) === d.day);
            return found ? { ...d, ...found, day: d.day } : { ...d };
        })
    };
}
function getServerRomeDateInfo(serverClockAnchor) {
    if (!serverClockAnchor || !Number.isFinite(serverClockAnchor.serverUtcMs)) {
        return { ready: false, year: 0, month: 0, day: 0, hour: 0, minute: 0, minutesOfDay: 0 };
    }
    // Anti-tampering clock: anchor exclusively on server UTC time + monotonic elapsed performance.now(), ignoring phone date/timezone!
    const elapsed = Math.max(0, performance.now() - (serverClockAnchor.perfAtFetch || 0));
    const authoritativeDate = new Date(serverClockAnchor.serverUtcMs + elapsed);
    try {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Europe/Rome',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).formatToParts(authoritativeDate);
        const get = (tp) => Number(parts.find(p => p.type === tp)?.value || 0);
        const hour = get('hour') % 24;
        const minute = get('minute');
        return {
            ready: true,
            year: get('year'),
            month: get('month'),
            day: get('day'),
            hour,
            minute,
            minutesOfDay: hour * 60 + minute
        };
    }
    catch (e) {
        return {
            ready: true,
            year: serverClockAnchor.year || 0,
            month: serverClockAnchor.month || 0,
            day: serverClockAnchor.day || 0,
            hour: Math.floor((serverClockAnchor.minutesOfDay || 0) / 60),
            minute: (serverClockAnchor.minutesOfDay || 0) % 60,
            minutesOfDay: serverClockAnchor.minutesOfDay || 0
        };
    }
}
function getMgmtAuthToken(sessionObj) {
    return sessionObj?.token || '';
}
function uploadSiteImageFile(file, token, onPreview, onComplete, maxDim = 1600) {
    if (!file || !file.type.startsWith('image/') || file.type === 'image/svg+xml') {
        if (onComplete)
            onComplete(null, 'Seleziona un file immagine valido (JPG, PNG, WEBP, GIF — SVG non consentito).');
        return;
    }
    const sendToServer = (dataUrl) => {
        if (onPreview)
            onPreview(dataUrl);
        const reqHeaders = { 'Content-Type': 'application/json' };
        if (token)
            reqHeaders['Authorization'] = 'Bearer ' + token;
        fetch('/api/upload', {
            method: 'POST',
            credentials: 'same-origin',
            headers: reqHeaders,
            body: JSON.stringify({ image: dataUrl })
        })
            .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success && data.url) {
                if (onComplete)
                    onComplete(data.url, null);
            }
            else {
                if (onComplete)
                    onComplete(null, data.error || `Errore caricamento foto (HTTP ${res.status})`);
            }
        })
            .catch((err) => {
            if (onComplete)
                onComplete(null, 'Errore di rete durante caricamento foto: ' + err.message);
        });
    };
    const reader = new FileReader();
    reader.onload = (e) => {
        const rawDataUrl = e.target.result;
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            if (width > height) {
                if (width > maxDim) {
                    height *= maxDim / width;
                    width = maxDim;
                }
            }
            else {
                if (height > maxDim) {
                    width *= maxDim / height;
                    height = maxDim;
                }
            }
            canvas.width = Math.max(1, Math.round(width));
            canvas.height = Math.max(1, Math.round(height));
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const outMime = file.type === 'image/png' ? 'image/png' : (file.type === 'image/webp' ? 'image/webp' : 'image/jpeg');
            const outUrl = outMime === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL(outMime, 0.88);
            sendToServer(outUrl);
        };
        img.onerror = () => {
            if (onComplete)
                onComplete(null, 'Impossibile leggere il file immagine.');
        };
        img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
}
function isVideoMedia(url, mediaType) {
    if (mediaType === 'VIDEO')
        return true;
    if (!url || typeof url !== 'string')
        return false;
    return /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i.test(url) || /^data:video\//i.test(url);
}
function uploadSiteMediaFile(file, token, onPreview, onComplete, options = {}) {
    const { maxDim = 1600, allowImage = true, allowVideo = true } = options;
    if (!file)
        return;
    const isVid = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv)$/i.test(file.name || '');
    const isImg = (file.type.startsWith('image/') && file.type !== 'image/svg+xml') || /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name || '');
    if (isVid) {
        if (!allowVideo) {
            if (onComplete)
                onComplete(null, 'In questo campo è consentito caricare solo immagini.');
            return;
        }
        if (file.size > 50 * 1024 * 1024) {
            if (onComplete)
                onComplete(null, 'Video troppo grande (massimo 50 MB).');
            return;
        }
        const reqHeaders = { 'Content-Type': file.type || 'video/mp4' };
        if (token)
            reqHeaders['Authorization'] = 'Bearer ' + token;
        fetch('/api/upload-media?filename=' + encodeURIComponent(file.name || 'video.mp4'), {
            method: 'POST',
            credentials: 'same-origin',
            headers: reqHeaders,
            body: file
        })
            .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success && data.url) {
                if (onComplete)
                    onComplete(data.url, null, 'VIDEO');
            }
            else {
                if (onComplete)
                    onComplete(null, data.error || `Errore caricamento video (HTTP ${res.status})`);
            }
        })
            .catch((err) => {
            if (onComplete)
                onComplete(null, 'Errore di rete durante caricamento video: ' + err.message);
        });
        return;
    }
    if (isImg) {
        if (!allowImage) {
            if (onComplete)
                onComplete(null, 'In questo campo è consentito caricare solo file video (MP4, WEBM, MOV).');
            return;
        }
        uploadSiteImageFile(file, token, onPreview, (url, errMsg) => {
            if (onComplete)
                onComplete(url, errMsg, 'IMAGE');
        }, maxDim);
        return;
    }
    if (onComplete)
        onComplete(null, 'Formato file non supportato. Seleziona un\'immagine o un video.');
}
// ULTIMI 6 POST INSTAGRAM (@nip.burger)
const INSTAGRAM_POSTS = [
    {
        "id": "ig-1",
        "image": "/uploads/ig_Df-Hx5oin09_1795617759_4e5d85e9.jpg",
        "caption": "🚨È arrivata la NIP VICE CITY COLLECTION!\n\n🍔 Nip Vice City Special: doppio patty di manzo, provola, cheddar, cipolla saltata con burro e pepe, jalapeño, Candy Crime Bacon e salsa BBQ bianca.\n\n🍟 Nip Vice City Smash Burger Fries: patatine classiche e dolci, sommerse dagli stessi ingredienti Vice style.\n\n🥤 Bevanda a scelta per completare la missione.\n🍔 Disponibile in tutte le sedi\n\n #ViceCityCollection #ViceCitySpecial #BurgerLovers #gtavı",
        "permalink": "https://www.instagram.com/p/Df-Hx5oin09/",
        "media_type": "IMAGE"
    },
    {
        "id": "ig-2",
        "image": "/uploads/ig_Df67NO3Dm70_1795619061_08e366d7.jpg",
        "caption": "Un nuovo indirizzo per gli amanti degli smash burger a Milano! 🍔 \n\nSi chiama NIP Burger e la particolarità è il loro tocco di Sicilia, con ingredienti come il salmoriglio e la carne di cavallo. 😳\n\nQui tutto viene preparato al momento, con tanta attenzione all'artigianalità, e i prezzi partono da 7€. ✨\n\nSalva questo nuovo indirizzo e seguici per tutte le novità su Milano! 📲\n\n @nip.burger \n📍 Via Cesare Correnti 23, Milano\n\n #secretmilano #milano #smashburger #burgerlover #foodmilano Visualizza tutti i commenti",
        "permalink": "https://www.instagram.com/p/Df67NO3Dm70/",
        "media_type": "IMAGE"
    },
    {
        "id": "ig-3",
        "image": "/uploads/ig_Df6w6X7IL3Y_1795619063_69124191.jpg",
        "caption": "𝗤𝗨𝗘𝗦𝗧𝗢 𝗡𝗢𝗡 𝗘’ 𝗜𝗟 𝗦𝗢𝗟𝗜𝗧𝗢 𝗦𝗠𝗔𝗦𝗛 𝗕𝗨𝗥𝗚𝗘𝗥🍔✨ \n\nTi do tre motivi (più uno!) per cui questa nuova apertura a Milano va provata 👇🏻\n\n📍Da Catania è arrivato @nip.burger e fidatevi che non è uguale agli altri✨. Tra i motivi per cui vale la pena farci un salto:\n\n1️⃣ 𝙉𝙤𝙣 𝙨𝙞 𝙛𝙚𝙧𝙢𝙖𝙣𝙤 𝙖𝙡 𝙘𝙡𝙖𝙨𝙨𝙞𝙘𝙤 𝙢𝙖𝙣𝙯𝙤: in menu trovate anche il 🍗pollo smashato e — super fedele alle origini siciliane — la carne di cavallo con provola affumicata e mayo al salmoriglio😍\n\n2️⃣ 𝙄𝙡 𝙗𝙪𝙣 𝙖𝙧𝙩𝙞𝙜𝙞𝙖𝙣𝙖𝙡𝙚: è fatto apposta per loro con un ingrediente segreto e risulta davvero morbidissimo🫠🫠\n\n3️⃣ 𝘼𝙗𝙗𝙞𝙣𝙖𝙢𝙚𝙣𝙩𝙞 𝙥𝙖𝙧𝙩𝙞𝙘𝙤𝙡𝙖𝙧𝙞: il 𝗡𝗶𝗽’𝘀 𝗦𝗽𝗲𝗰𝗶𝗮𝗹 ha doppio patty, doppio cheddar, bacon jam e… burro d’arachidi. Sulla carta sembra strano, ma insieme stanno benissimo! \n\n➕ I prezzi: con +4€ fate la formula menù (quindi con 11-12€ avete tutto) e hanno tantissime convenzioni per gli studenti📚\n\n📍 Nip Burger – Via Cesare Correnti 23, Milano\n🚊 De Amicis (M4)\n\nadv\n #milanofood #smashburger #foodblogger #newopeningmilano #dovemangiareamilano Visualizza tutti i commenti: 5",
        "permalink": "https://www.instagram.com/reel/Df6w6X7IL3Y/",
        "media_type": "IMAGE"
    },
    {
        "id": "ig-4",
        "image": "/uploads/ig_Df2aKVVKgvW_1795619064_b2debf04.jpg",
        "caption": "🍔 E’ ARRIVATO IL NOSTRO MENÙ VICE CITY COLLECTION \n🗓️ Disponibile in tutte le sedi Nip\n🎟️ E guarda il video fino alla fine, perché c’è una sorpresa per voi… 👀\n\nFidatevi, ne vale la pena.\nIl gioco è appena iniziato. 🕹️🍔 \n\n #gta #gtavi #nipburger #smashburger Visualizza tutti i commenti: 7",
        "permalink": "https://www.instagram.com/reel/Df2aKVVKgvW/",
        "media_type": "IMAGE"
    },
    {
        "id": "ig-5",
        "image": "/uploads/ig_Dfz1uljxnPI_1795619066_f4759a52.jpg",
        "caption": "A Milano arriva uno smash fuori dagli schemi 🍔🔥\n\nQui ho trovato una proposta di personalità, dai classici burger di manzo a quelli decisamente più particolari con carne di cavallo e sovracoscia di pollo 🤯\n\nIl tutto racchiuso in un pane artigianale morbidissimo e prezzi che non ti aspetti per Milano 💸\n\n📍 Nip Burger - Via Cesare Correnti, 23 (M4 De Amicis, zona Colonne San Lorenzo)\n\n📲 Mandalo a chi cerca uno smash burger diverso dal solito e seguimi per altre novità su Milano\n\nAdv @nip.burger \n #smashburger #milano #milanofood #burger #dovemangiareamilano Visualizza tutti i commenti: 23",
        "permalink": "https://www.instagram.com/reel/Dfz1uljxnPI/",
        "media_type": "IMAGE"
    },
    {
        "id": "ig-6",
        "image": "/uploads/ig_DfutvGrMTuR_1795619067_1816faa5.jpg",
        "caption": "🎮 Jason e Lucia approdano, dopo un’attesa lunga 13 anni, nel cuore di Vice City. E per festeggiare il loro arrivo stiamo preparando un MENÙ SPECIALE in EDIZIONE LIMITATA per tutto novembre! \n\n👉🏼 Seguici per scoprire tutte le novità.\n\n #nipburger #smashburgers #gta #gtavi Visualizza tutti i commenti",
        "permalink": "https://www.instagram.com/p/DfutvGrMTuR/",
        "media_type": "IMAGE"
    }
];
// Icona panino PNG trasparente con rotazione al click
function BurgerLocationIcon({ isRotated }) {
    return (React.createElement("div", { className: `w-24 h-24 sm:w-28 sm:h-28 shrink-0 transition-transform duration-300 ease-out select-none flex items-center justify-center ${isRotated ? 'rotate-12 scale-110 drop-shadow-xl' : 'rotate-0 group-hover:rotate-6'}` },
        React.createElement("img", { src: "/dove-trovarci-burger.png", alt: "Nip Smash Burger", className: "w-full h-full object-contain drop-shadow-md pointer-events-none", loading: "lazy" })));
}
// MODALE SELEZIONE SEDE E MODALITÀ ORDINE (RITIRO O CONSEGNA)
function LocationOrderModal({ isOpen, onClose, selectedStoreId, currentOrderType, onConfirm, siteConfig }) {
    const { t, lang } = React.useContext(LangContext);
    if (!isOpen)
        return null;
    const [tempStoreId, setTempStoreId] = React.useState(selectedStoreId && selectedStoreId !== 'ortigia' ? selectedStoreId : 'catania');
    const [tempOrderType, setTempOrderType] = React.useState(currentOrderType || 'asporto');
    return (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4" },
        React.createElement("div", { className: "fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity animate-in fade-in", onClick: selectedStoreId ? onClose : undefined }),
        React.createElement("div", { className: "relative bg-[#12151e] text-white border border-zinc-700/80 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 flex flex-col max-h-[92vh] overflow-hidden animate-in zoom-in-95 duration-200" },
            selectedStoreId && (React.createElement("button", { onClick: onClose, className: "absolute top-4 right-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white w-9 h-9 rounded-full flex items-center justify-center transition-colors text-sm font-bold" }, "\u2715")),
            React.createElement("div", { className: "mb-5 text-center sm:text-left" },
                React.createElement("div", { className: `flex items-center justify-between gap-2 sm:gap-3 mb-3 ${selectedStoreId ? 'pr-10' : ''}` },
                    React.createElement("div", { className: "flex items-center gap-3" },
                        React.createElement("img", { src: "/logo.png", alt: "Nip Burger - Smash In Town", className: "h-12 w-auto object-contain drop-shadow" }),
                        React.createElement("img", { src: "/images/mascot/mascot-phone.png", alt: "Ordina online", className: "h-12 sm:h-14 w-auto object-contain drop-shadow" })),
                    React.createElement("span", { className: "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase bg-[#ffee00] text-black shadow-sm" },
                        React.createElement(NipIcon, { name: "location", className: "w-4 h-4" }),
                        " ",
                        t('SELEZIONA LOCATION', 'SELECT LOCATION'))),
                React.createElement("h3", { className: "font-display font-black text-2xl sm:text-3xl text-white tracking-tight" }, t('Prima di ordinare, scegli la tua sede', 'Before ordering, choose your store')),
                React.createElement("p", { className: "text-zinc-400 text-xs sm:text-sm mt-1" }, t('Seleziona da quale bottega desideri ordinare e come vuoi ricevere il tuo smash.', 'Pick your nearest Nip Burger kitchen and how you want to receive your smash.'))),
            React.createElement("div", { className: "overflow-y-auto space-y-6 pr-1 custom-scrollbar flex-1" },
                React.createElement("div", null,
                    React.createElement("label", { className: "font-display font-bold text-xs uppercase tracking-wider text-zinc-300 block mb-2.5" },
                        React.createElement("span", null, t(`1. Seleziona la Sede (${STORE_LOCATIONS.length} botteghe)`, `1. Select Store (${STORE_LOCATIONS.length} locations)`))),
                    React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5" }, STORE_LOCATIONS.map(loc => {
                        const isSelected = tempStoreId === loc.id;
                        const sched = getStoreScheduleStatus(loc.id, new Date(), tempOrderType, lang);
                        return (React.createElement("button", { key: loc.id, type: "button", disabled: sched.isWip, onClick: () => {
                                if (sched.isWip)
                                    return;
                                setTempStoreId(loc.id);
                                const pickupSched = getStoreScheduleStatus(loc.id, new Date(), 'asporto');
                                if (pickupSched.pickupOnlyNow && tempOrderType === 'domicilio') {
                                    setTempOrderType('asporto');
                                }
                            }, className: `p-3.5 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 group ${sched.isWip
                                ? 'bg-zinc-900/70 text-zinc-500 border-zinc-800 cursor-not-allowed opacity-75'
                                : isSelected
                                    ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-lg shadow-[#ffee00]/20 font-bold scale-[1.01] cursor-pointer'
                                    : 'bg-[#181c28] hover:bg-[#202534] text-zinc-200 border-zinc-700/70 hover:border-zinc-500 cursor-pointer'}` },
                            React.createElement("div", { className: "flex-1 min-w-0" },
                                React.createElement("div", { className: "flex items-center justify-between gap-1.5 flex-wrap" },
                                    React.createElement("span", { className: "font-display font-black text-sm tracking-tight" }, loc.name),
                                    React.createElement("span", { className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${sched.isWip
                                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                            : sched.pickupOnlyNow
                                                ? (isSelected ? 'bg-amber-700 text-white' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30')
                                                : sched.isOpen
                                                    ? (isSelected ? 'bg-emerald-700 text-white' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30')
                                                    : (isSelected ? 'bg-red-700 text-white' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30')}` }, sched.badgeText)),
                                React.createElement("p", { className: `text-[11px] mt-0.5 truncate ${isSelected ? 'text-zinc-800' : 'text-zinc-400'}` }, loc.address),
                                React.createElement("p", { className: `text-[11px] mt-1 leading-snug tabular-nums ${sched.isWip ? 'text-amber-400 font-semibold' : (isSelected ? 'text-zinc-900 font-semibold' : 'text-zinc-300')}` }, sched.isWip
                                    ? t('Apertura prossimamente', 'Opening soon')
                                    : `${sched.todayHours}${!sched.isOpen && sched.nextInfo ? ` · ${sched.nextInfo}` : ''}`),
                                !sched.isWip && sched.deliveryCutoffLabel && (React.createElement("p", { className: `text-[10px] mt-0.5 font-semibold ${isSelected ? 'text-zinc-800' : 'text-amber-300/90'}` },
                                    React.createElement(NipIcon, { name: "consegna", className: "w-3.5 h-3.5 mr-1 -mt-0.5" }),
                                    t('Rider entro le', 'Riders until'),
                                    " ",
                                    sched.deliveryCutoffLabel)),
                                React.createElement("p", { className: `text-[11px] font-mono mt-0.5 ${isSelected ? 'text-zinc-900 font-bold' : 'text-zinc-300'}` },
                                    "\uD83D\uDCDE ",
                                    getStorePhone(loc, siteConfig))),
                            React.createElement("span", { className: `w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${sched.isWip ? 'border-zinc-700 text-zinc-600 text-[10px]' : (isSelected ? 'border-black bg-black text-[#ffee00] text-xs font-black' : 'border-zinc-600')}` }, sched.isWip ? '✕' : (isSelected ? '✓' : ''))));
                    }))),
                React.createElement("div", null,
                    React.createElement("label", { className: "font-display font-bold text-xs uppercase tracking-wider text-zinc-300 block mb-2.5" }, t("2. Come vuoi ricevere l'ordine?", "2. How would you like to receive your order?")),
                    React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" },
                        React.createElement("button", { type: "button", onClick: () => setTempOrderType('asporto'), className: `p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${tempOrderType === 'asporto'
                                ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-md font-bold'
                                : 'bg-[#181c28] hover:bg-[#202534] text-zinc-200 border-zinc-700/70'}` },
                            React.createElement(NipIcon, { name: "ritiro", className: "w-8 h-8" }),
                            React.createElement("div", null,
                                React.createElement("div", { className: "font-display font-black text-sm" }, t('Ritiro al Locale (Asporto)', 'Store Pickup (Takeaway)')),
                                React.createElement("div", { className: `text-[11px] mt-0.5 ${tempOrderType === 'asporto' ? 'text-zinc-800' : 'text-zinc-400'}` }, t('Pronto al banco in ~15-20 min • Zero costi', 'Ready at the counter in ~15-20 min • Free')))),
                        (() => {
                            const selectedSched = tempStoreId ? getStoreScheduleStatus(tempStoreId, new Date(), 'domicilio', lang) : null;
                            const deliveryBlockedNow = selectedSched && selectedSched.pickupOnlyNow;
                            return (React.createElement("button", { type: "button", disabled: Boolean(deliveryBlockedNow), onClick: () => !deliveryBlockedNow && setTempOrderType('domicilio'), className: `p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${deliveryBlockedNow
                                    ? 'bg-zinc-900/70 text-zinc-500 border-zinc-800 cursor-not-allowed opacity-75'
                                    : tempOrderType === 'domicilio'
                                        ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-md font-bold'
                                        : 'bg-[#181c28] hover:bg-[#202534] text-zinc-200 border-zinc-700/70'}` },
                                React.createElement(NipIcon, { name: "consegna", className: "w-8 h-8" }),
                                React.createElement("div", null,
                                    React.createElement("div", { className: "font-display font-black text-sm" },
                                        t('Consegna a Domicilio', 'Home Delivery'),
                                        deliveryBlockedNow && React.createElement("span", { className: "ml-1.5 text-[10px] text-amber-400 font-bold" },
                                            "(Stop ore ",
                                            selectedSched.deliveryCutoffLabel,
                                            ")")),
                                    React.createElement("div", { className: `text-[11px] mt-0.5 ${deliveryBlockedNow ? 'text-zinc-400' : (tempOrderType === 'domicilio' ? 'text-zinc-800' : 'text-zinc-400')}` }, deliveryBlockedNow
                                        ? `Rider terminati alle ${selectedSched.deliveryCutoffLabel} • Disponibile solo Ritiro al Locale`
                                        : t(`Caldo a casa tua in ~35 min • Rider entro le ${selectedSched?.deliveryCutoffLabel || '23:00'}`, `Hot to your door in ~35 min • Riders until ${selectedSched?.deliveryCutoffLabel || '23:00'}`)))));
                        })()))),
            React.createElement("div", { className: "pt-5 mt-4 border-t border-zinc-800 shrink-0" },
                React.createElement("button", { type: "button", disabled: !tempStoreId, onClick: () => onConfirm(tempStoreId, tempOrderType), className: `w-full py-4 rounded-2xl font-display font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all ${tempStoreId
                        ? 'bg-[#ffee00] hover:bg-[#ffe600] text-black shadow-[#ffee00]/25 cursor-pointer transform hover:scale-[1.01] active:scale-95'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}` },
                    React.createElement("span", null, t('CONFERMA E VAI AL MENÙ', 'CONFIRM & GO TO MENU')),
                    React.createElement("span", null, "\u2192"))))));
}
// =========================================================
// VISTA LOGIN GESTIONALE (ACCESSO RISERVATO STAFF & SUPERADMIN)
// =========================================================
function ManagementLoginView({ onLoginSuccess, onBackToStore }) {
    const [loginTab, setLoginTab] = React.useState('staff'); // 'staff' | 'superadmin'
    const [selectedStore, setSelectedStore] = React.useState('catania');
    const [pin, setPin] = React.useState('');
    const [error, setError] = React.useState('');
    const [failedAttempts, setFailedAttempts] = React.useState(0);
    const [lockoutUntil, setLockoutUntil] = React.useState(0);
    const isLocked = Date.now() < lockoutUntil;
    const handleDigit = (d) => {
        if (pin.length < 12 && !isLocked) {
            setPin(prev => prev + d);
        }
    };
    const handleBackspace = () => {
        setPin(prev => prev.slice(0, -1));
    };
    React.useEffect(() => {
        const onKey = (e) => {
            if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName))
                return;
            if (/^[0-9]$/.test(e.key)) {
                e.preventDefault();
                handleDigit(e.key);
            }
            else if (e.key === 'Backspace') {
                e.preventDefault();
                handleBackspace();
            }
            else if (e.key === 'Escape') {
                setPin('');
            }
            else if (e.key === 'Enter' && pin.length >= 4 && !isLocked) {
                e.preventDefault();
                handleSubmit(e);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [pin, isLocked, loginTab, selectedStore]);
    const handleSubmit = async (e) => {
        if (e)
            e.preventDefault();
        if (isLocked || pin.length < 4)
            return;
        // Autenticazione esclusiva lato server (HttpOnly cookie + token in memoria)
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    pin,
                    loginTab,
                    storeId: loginTab === 'staff' ? selectedStore : null
                })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success && data.user) {
                if (loginTab === 'superadmin' && data.user.role !== 'superadmin') {
                    const next = failedAttempts + 1;
                    setFailedAttempts(next);
                    setError(next >= 3 ? 'Troppi tentativi falliti! Riprova tra 30 secondi.' : `PIN non valido (${3 - next} tentativi rimasti)`);
                    if (next >= 3)
                        setLockoutUntil(Date.now() + 30000);
                    return;
                }
                if (loginTab === 'staff' && data.user.role !== 'superadmin' && data.user.storeId) {
                    const userStoreNormalized = data.user.storeId === 'santagata' ? 'sant-agata' : data.user.storeId;
                    if (userStoreNormalized !== selectedStore) {
                        const next = failedAttempts + 1;
                        setFailedAttempts(next);
                        setError(next >= 3 ? 'Troppi tentativi falliti! Riprova tra 30 secondi.' : `PIN non valido (${3 - next} tentativi rimasti)`);
                        if (next >= 3)
                            setLockoutUntil(Date.now() + 30000);
                        return;
                    }
                }
                setError('');
                setFailedAttempts(0);
                const resolvedStoreId = data.user.storeId === 'santagata' ? 'sant-agata' : data.user.storeId;
                const userStore = STORE_LOCATIONS.find(s => s.id === resolvedStoreId);
                onLoginSuccess({
                    role: data.user.role === 'superadmin' ? 'superadmin' : 'staff',
                    storeId: resolvedStoreId || (loginTab === 'staff' ? selectedStore : 'all'),
                    storeName: userStore ? userStore.name : (resolvedStoreId ? resolvedStoreId : 'Tutte le Sedi'),
                    operatorName: data.user.displayName
                });
                return;
            }
            if (res.status === 429 || data.rateLimited) {
                setLockoutUntil(Date.now() + 60000);
                setError(data.error || 'Troppi tentativi falliti. Riprova più tardi.');
                return;
            }
            const next = failedAttempts + 1;
            setFailedAttempts(next);
            if (next >= 3) {
                setLockoutUntil(Date.now() + 30000);
                setError('Troppi tentativi falliti! Riprova tra 30 secondi.');
            }
            else {
                setError(data.error || `PIN non valido (${3 - next} tentativi rimasti)`);
            }
        }
        catch (netErr) {
            setError('Impossibile contattare il server di autenticazione.');
        }
    };
    return (React.createElement("div", { className: "min-h-screen bg-[#08090D] flex flex-col items-center justify-center p-4 text-zinc-100" },
        React.createElement("div", { className: "max-w-md w-full bg-[#11141C] border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95" },
            React.createElement("div", { className: "text-center mb-6" },
                React.createElement("img", { src: "/logo.png", alt: "Nip Burger", className: "h-12 w-auto mx-auto mb-3 object-contain drop-shadow" }),
                React.createElement("span", { className: "inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-zinc-800 border border-zinc-700 text-amber-400" },
                    React.createElement(NipIcon, { name: "lucchetto", className: "w-3.5 h-3.5" }),
                    React.createElement("span", null, "NIP OS \u00B7 PORTALE GESTIONALE")),
                React.createElement("h2", { className: "font-display font-black text-2xl text-white mt-2" }, "Area Riservata"),
                React.createElement("p", { className: "text-zinc-400 text-xs mt-1" }, "Accesso dedicato a Staff Cucina Botteghe e Direzione Superadmin.")),
            React.createElement("div", { className: "grid grid-cols-2 gap-2 p-1 bg-[#181B26] rounded-2xl mb-6 border border-zinc-800" },
                React.createElement("button", { type: "button", onClick: () => { setLoginTab('staff'); setPin(''); setError(''); }, className: `py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${loginTab === 'staff'
                        ? 'bg-[#ffee00] text-black shadow-md font-black'
                        : 'text-zinc-400 hover:text-white'}` },
                    React.createElement(NipIcon, { name: "staff", className: "w-5 h-5" }),
                    React.createElement("span", null, "Staff Bottega")),
                React.createElement("button", { type: "button", onClick: () => { setLoginTab('superadmin'); setPin(''); setError(''); }, className: `py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${loginTab === 'superadmin'
                        ? 'bg-[#ffee00] text-black shadow-md font-black'
                        : 'text-zinc-400 hover:text-white'}` },
                    React.createElement(NipIcon, { name: "admin", className: "w-5 h-5" }),
                    React.createElement("span", null, "Superadmin"))),
            loginTab === 'staff' && (React.createElement("div", { className: "mb-5" },
                React.createElement("label", { className: "block text-xs font-bold text-zinc-300 mb-2" }, "1. Seleziona la tua Bottega:"),
                React.createElement("select", { value: selectedStore, onChange: (e) => { setSelectedStore(e.target.value); setError(''); setPin(''); }, className: "w-full bg-[#181B26] border border-zinc-700/80 rounded-2xl p-3 text-xs font-bold text-white focus:border-[#ffee00] outline-none" }, STORE_LOCATIONS.map(s => (React.createElement("option", { key: s.id, value: s.id, className: "bg-[#181B26] text-white" },
                    "\uD83D\uDCCD ",
                    s.name,
                    " (",
                    s.address,
                    ")")))),
                React.createElement("div", { className: "text-[10px] text-zinc-400 mt-1 flex justify-between" },
                    React.createElement("span", null,
                        "Sede selezionata: ",
                        React.createElement("strong", { className: "text-zinc-300" }, STORE_LOCATIONS.find(s => s.id === selectedStore)?.name)),
                    React.createElement("span", { className: "text-zinc-500" }, "Autenticazione protetta server-side")))),
            loginTab === 'superadmin' && (React.createElement("div", { className: "mb-5 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200" },
                React.createElement("div", { className: "font-bold flex items-center gap-1.5 text-amber-300 mb-1" },
                    React.createElement(NipIcon, { name: "admin", className: "w-4 h-4" }),
                    React.createElement("span", null, "Controllo Globale Superadmin")),
                "Controllo totale di tutte le 6 sedi, fatturato globale, cambio sede e comande.")),
            React.createElement("div", { className: "mb-4" },
                React.createElement("label", { className: "block text-xs font-bold text-zinc-300 mb-2 text-center" }, loginTab === 'superadmin' ? 'Inserisci il PIN Superadmin:' : 'Inserisci il PIN Operatore Bottega:'),
                React.createElement("div", { className: "flex justify-center gap-2.5 my-2 flex-wrap" }, Array.from({ length: Math.max(4, pin.length) }).map((_, idx) => (React.createElement("div", { key: idx, className: `w-3.5 h-3.5 rounded-full border-2 transition-all ${idx < pin.length
                        ? 'bg-[#ffee00] border-[#ffee00] shadow-[0_0_12px_rgba(255,238,0,0.6)] scale-110'
                        : 'border-zinc-700 bg-zinc-800/60'}` }))))),
            error && (React.createElement("div", { className: "text-xs text-red-400 bg-red-950/60 border border-red-500/30 rounded-xl py-2 px-3 mb-4 text-center font-medium animate-pulse" }, error)),
            React.createElement("div", { className: "grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto mb-5" },
                ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (React.createElement("button", { key: d, type: "button", disabled: isLocked, type: "button", "aria-label": `Inserisci cifra ${d}`, onClick: () => handleDigit(d), className: "h-12 rounded-2xl bg-[#181C28] hover:bg-zinc-700 text-lg font-mono font-bold text-white transition-all active:scale-95 border border-zinc-700/60 shadow-sm" }, d))),
                React.createElement("button", { type: "button", "aria-label": "Cancella tutto il PIN", onClick: () => setPin(''), className: "h-12 rounded-2xl bg-[#181C28] hover:bg-zinc-700 text-xs font-bold text-zinc-400 border border-zinc-700/60" }, "C"),
                React.createElement("button", { type: "button", disabled: isLocked, type: "button", "aria-label": "Inserisci cifra 0", onClick: () => handleDigit('0'), className: "h-12 rounded-2xl bg-[#181C28] hover:bg-zinc-700 text-lg font-mono font-bold text-white transition-all active:scale-95 border border-zinc-700/60 shadow-sm" }, "0"),
                React.createElement("button", { type: "button", "aria-label": "Cancella ultima cifra", onClick: handleBackspace, className: "h-12 rounded-2xl bg-[#181C28] hover:bg-zinc-700 text-sm font-bold text-zinc-300 border border-zinc-700/60" }, "\u232B")),
            React.createElement("p", { className: "hidden sm:block text-center text-[11px] text-zinc-500 -mt-3 mb-4" }, "\u2328\uFE0F Puoi usare anche la tastiera fisica (0-9, Invio, Cancella)"),
            React.createElement("button", { type: "button", disabled: pin.length < 4 || isLocked, onClick: handleSubmit, className: `w-full py-4 rounded-2xl font-display font-black text-xs uppercase tracking-wider transition-all shadow-xl ${pin.length >= 4 && !isLocked
                    ? 'bg-[#ffee00] hover:bg-[#ffe600] text-black shadow-[#ffee00]/25 cursor-pointer transform hover:scale-[1.01] active:scale-95'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}` }, loginTab === 'superadmin' ? 'Accedi come Superadmin →' : 'Accedi a KDS Bottega →'),
            React.createElement("div", { className: "mt-5 text-center" },
                React.createElement("button", { type: "button", onClick: onBackToStore, className: "text-zinc-500 hover:text-zinc-300 text-xs transition-colors flex items-center justify-center gap-1 mx-auto" },
                    React.createElement("span", null, "\u2190"),
                    React.createElement("span", null, "Torna all'App Cliente (Front Office)"))))));
}
// =========================================================
// VISTA GESTIONE DISPONIBILITÀ MENÙ PER SEDE
// (Utilizzata sia dallo Staff di bottega per la propria sede,
//  sia dal Superadmin con selettore multi-sede o vista matrice)
// =========================================================
function AvailabilityManagerView({ session, products, storeAvailability, onToggleStoreProductAvailability }) {
    const isSuperadmin = session.role === 'superadmin';
    const [selectedStore, setSelectedStore] = React.useState(isSuperadmin ? 'catania' : session.storeId);
    const [categoryFilter, setCategoryFilter] = React.useState('all');
    const [searchQuery, setSearchQuery] = React.useState('');
    const [toastMsg, setToastMsg] = React.useState('');
    const showToast = (msg) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(''), 3500);
    };
    const handleToggle = (storeId, productId, prodName) => {
        onToggleStoreProductAvailability(storeId, productId);
        const storeMap = storeAvailability[storeId] || {};
        const isCurrentlyAvailable = storeMap[productId] !== undefined ? storeMap[productId] : true;
        const storeObj = STORE_LOCATIONS.find(s => s.id === storeId);
        showToast(isCurrentlyAvailable
            ? `⚠️ ${prodName} segnato come ESAURITO a ${storeObj?.name || storeId}`
            : `✓ ${prodName} riattivato come DISPONIBILE a ${storeObj?.name || storeId}`);
    };
    const currentStoreObj = STORE_LOCATIONS.find(s => s.id === selectedStore) || STORE_LOCATIONS[0];
    const storeMap = storeAvailability[selectedStore] || {};
    const filteredProducts = products.filter(p => {
        if (categoryFilter === 'out_of_stock') {
            const isAvail = storeMap[p.id] !== undefined ? storeMap[p.id] : true;
            if (isAvail)
                return false;
        }
        else if (categoryFilter === 'novita') {
            if (p.category !== 'novita' && !p.isGta)
                return false;
        }
        else if (categoryFilter !== 'all') {
            if (p.category !== categoryFilter)
                return false;
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            return p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q);
        }
        return true;
    });
    const outOfStockCount = products.filter(p => (storeMap[p.id] !== undefined ? storeMap[p.id] : true) === false).length;
    return (React.createElement("div", { className: "space-y-6 animate-in fade-in duration-200" },
        React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 shadow-xl relative overflow-hidden" },
            React.createElement("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800" },
                React.createElement("div", null,
                    React.createElement("div", { className: "flex items-center gap-2 mb-1" },
                        React.createElement("span", { className: "text-xl" }, isSuperadmin ? '🍔' : '🚫'),
                        React.createElement("h3", { className: "font-display font-black text-xl text-white" }, isSuperadmin
                            ? 'Disponibilità Menù per Sede'
                            : `Prodotti Esauriti · ${session.storeName}`),
                        React.createElement("span", { className: "bg-[#ffee00]/10 text-[#ffee00] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-[#ffee00]/30" }, isSuperadmin ? 'Controllo Manuale' : 'Sede ' + session.storeName)),
                    React.createElement("p", { className: "text-xs text-zinc-400 max-w-2xl" }, isSuperadmin
                        ? 'La disponibilità è gestita manualmente per ogni singola bottega. Seleziona la sede per attivare o impostare come "Esaurito" qualsiasi piatto.'
                        : `Tocca un prodotto se oggi è finito in cucina a ${session.storeName}: i clienti non potranno ordinarlo finché non lo riattivi.`)),
                React.createElement("div", { className: "flex items-center gap-2" },
                    React.createElement("div", { className: "bg-[#171A24] px-4 py-2 rounded-2xl border border-zinc-800 text-right" },
                        React.createElement("div", { className: "text-[10px] text-zinc-400 uppercase font-bold" },
                            "Esauriti a ",
                            currentStoreObj.name,
                            ":"),
                        React.createElement("div", { className: `text-base font-black font-mono ${outOfStockCount > 0 ? 'text-red-400' : 'text-emerald-400'}` },
                            outOfStockCount,
                            " / ",
                            products.length)))),
            isSuperadmin && (React.createElement("div", { className: "pt-4" },
                React.createElement("label", { className: "text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-2" }, "Seleziona Sede da gestire:"),
                React.createElement("div", { className: "flex flex-wrap gap-2" }, STORE_LOCATIONS.map(s => {
                    const isSel = selectedStore === s.id;
                    const sMap = storeAvailability[s.id] || {};
                    const sOut = products.filter(p => (sMap[p.id] !== undefined ? sMap[p.id] : true) === false).length;
                    return (React.createElement("button", { key: s.id, type: "button", onClick: () => setSelectedStore(s.id), className: `px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer border ${isSel
                            ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-md shadow-[#ffee00]/20 font-black'
                            : 'bg-[#181C26] text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'}` },
                        React.createElement("span", { className: "inline-flex items-center gap-1.5" },
                            React.createElement(NipIcon, { name: "location", className: "w-3.5 h-3.5" }),
                            React.createElement("span", null, s.name)),
                        sOut > 0 && (React.createElement("span", { className: `text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${isSel ? 'bg-red-600 text-white' : 'bg-red-950 text-red-300 border border-red-500/40'}` },
                            sOut,
                            " esauriti"))));
                })))),
            toastMsg && (React.createElement("div", { className: "mt-4 p-3 bg-zinc-900 border border-[#ffee00]/40 text-[#ffee00] rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2" },
                React.createElement("span", null, "\u26A1"),
                React.createElement(IconText, { text: toastMsg, iconClass: "w-4 h-4" })))),
        React.createElement("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3" },
            React.createElement("div", { className: "flex flex-wrap items-center gap-1.5" }, [
                { id: 'all', label: 'Tutti i Prodotti', count: products.length },
                { id: 'burgers', label: '🍔 Smash Burger' },
                { id: 'novita', label: '🌴 Novità GTA' },
                { id: 'sides', label: '🍟 Sfizi & Patatine' },
                { id: 'drinks', label: '🥤 Bibite' },
                { id: 'out_of_stock', label: `✕ Esauriti (${outOfStockCount})`, isAlert: outOfStockCount > 0 }
            ].map(f => (React.createElement("button", { key: f.id, type: "button", onClick: () => setCategoryFilter(f.id), className: `px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${categoryFilter === f.id
                    ? (f.isAlert ? 'bg-red-500 text-white font-black' : 'bg-zinc-200 text-black font-black')
                    : (f.isAlert ? 'bg-red-950/60 text-red-300 border border-red-500/30 hover:bg-red-900' : 'bg-[#151822] text-zinc-400 hover:text-white border border-zinc-800')}` },
                React.createElement("span", { className: "inline-flex items-center gap-1" },
                    React.createElement(IconText, { text: f.label, iconClass: "w-3.5 h-3.5" })))))),
            React.createElement("div", { className: "flex items-center gap-2" },
                React.createElement("input", { type: "text", placeholder: "Cerca piatto (es. Patatine, Nip...)", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), className: "bg-[#141722] border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-[#ffee00] outline-none w-full sm:w-56" }))),
        React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" }, filteredProducts.map(p => {
            const isAvailable = storeMap[p.id] !== undefined ? storeMap[p.id] : (p.available !== false);
            const storePrice = getStorePrice(p, selectedStore);
            return (React.createElement("div", { key: p.id, className: `rounded-2xl border p-4 transition-all duration-200 flex flex-col justify-between ${isAvailable
                    ? 'bg-[#151822] border-zinc-800 hover:border-zinc-700'
                    : 'bg-red-950/15 border-red-500/40 ring-1 ring-red-500/20'}` },
                React.createElement("div", { className: "flex gap-3" },
                    React.createElement("div", { className: "relative w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800" },
                        React.createElement("img", { src: p.image, alt: p.name, className: `w-full h-full object-cover transition-opacity ${!isAvailable ? 'opacity-40 grayscale' : ''}` }),
                        !isAvailable && (React.createElement("div", { className: "absolute inset-0 bg-red-950/70 flex items-center justify-center p-1" },
                            React.createElement("span", { className: "text-[10px] font-black text-red-200 uppercase tracking-tighter text-center leading-tight" }, "ESAURITO")))),
                    React.createElement("div", { className: "flex-1 min-w-0" },
                        React.createElement("div", { className: "flex items-start justify-between gap-1" },
                            React.createElement("h4", { className: "font-display font-bold text-sm text-white truncate" }, p.name),
                            React.createElement("span", { className: "font-mono text-xs font-bold text-[#ffee00]" },
                                "\u20AC",
                                storePrice ? storePrice.toFixed(2) : (p.price || 0).toFixed(2))),
                        React.createElement("p", { className: "text-[10px] text-zinc-400 capitalize mt-0.5" }, p.category),
                        React.createElement("div", { className: "mt-2 flex items-center gap-1.5" },
                            React.createElement("span", { className: `inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${isAvailable
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : 'bg-red-500/20 text-red-300 border border-red-500/40'}` },
                                React.createElement("span", null, isAvailable ? '●' : '✕'),
                                React.createElement("span", null, isAvailable ? `Disponibile a ${currentStoreObj.name}` : `Esaurito a ${currentStoreObj.name}`))))),
                React.createElement("div", { className: "mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2" },
                    React.createElement("span", { className: "text-[10px] text-zinc-500" }, isAvailable ? 'Ordinabile dai clienti' : 'Non ordinabile dai clienti'),
                    React.createElement("button", { type: "button", onClick: () => handleToggle(selectedStore, p.id, p.name), className: `px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${isAvailable
                            ? 'bg-red-500/15 hover:bg-red-500 text-red-300 hover:text-white border border-red-500/30'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20'}` },
                        React.createElement("span", null, isAvailable ? '✕ Segna Esaurito' : '✓ Riattiva Disponibile')))));
        })),
        filteredProducts.length === 0 && (React.createElement("div", { className: "text-center py-12 bg-[#12141F] rounded-3xl border border-zinc-800 text-zinc-400 text-xs" }, "Nessun prodotto trovato con i filtri selezionati."))));
}
// =========================================================
// VISTA GESTIONE CATALOGO MENÙ & SMASH (SOLO SUPERADMIN)
// =========================================================
function MenuEditorView({ session, products, onSaveProduct, onDeleteProduct, onResetMenu }) {
    const [editingProduct, setEditingProduct] = React.useState(null);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [categoryFilter, setCategoryFilter] = React.useState('all');
    const [searchQuery, setSearchQuery] = React.useState('');
    const [isUploading, setIsUploading] = React.useState(false);
    const [uploadingCardId, setUploadingCardId] = React.useState(null);
    const [saveFeedback, setSaveFeedback] = React.useState('');
    const [saveError, setSaveError] = React.useState('');
    const getAuthToken = () => getMgmtAuthToken(session);
    const showFeedback = (msg) => {
        setSaveError('');
        setSaveFeedback(msg);
        setTimeout(() => setSaveFeedback(''), 3500);
    };
    const showError = (msg) => {
        setSaveFeedback('');
        setSaveError(msg);
        setTimeout(() => setSaveError(''), 5500);
    };
    // Helper condiviso per compressione Canvas e upload diretto su server (senza link esterni)
    const processAndUploadImageFile = (file, onPreview, onComplete) => {
        uploadSiteImageFile(file, getAuthToken(), onPreview, (finalUrl, errMsg) => {
            if (errMsg && errMsg.includes('valido'))
                alert(errMsg);
            onComplete(finalUrl, errMsg);
        }, 1200);
    };
    const handleImageUpload = (file) => {
        if (!file)
            return;
        setIsUploading(true);
        setSaveError('');
        processAndUploadImageFile(file, (previewUrl) => setEditingProduct(prev => prev ? ({ ...prev, image: previewUrl }) : prev), (finalUrl, errMsg) => {
            if (finalUrl) {
                setEditingProduct(prev => prev ? ({ ...prev, image: finalUrl }) : prev);
            }
            else if (errMsg) {
                showError(errMsg);
            }
            setIsUploading(false);
        });
    };
    // Upload rapido 1-click direttamente dalla card del prodotto
    const handleQuickCardPhotoUpload = (product, file) => {
        if (!file)
            return;
        setUploadingCardId(product.id);
        processAndUploadImageFile(file, null, async (finalUrl, errMsg) => {
            if (finalUrl) {
                const saveRes = await onSaveProduct({ ...product, image: finalUrl });
                if (saveRes && saveRes.success) {
                    showFeedback(`Foto di "${product.name}" caricata e salvata sul server!`);
                }
                else {
                    showError(saveRes?.error || 'Errore salvataggio prodotto sul database.');
                }
            }
            else {
                showError(errMsg || 'Upload foto fallito.');
            }
            setUploadingCardId(null);
        });
    };
    const handleOpenNew = () => {
        setEditingProduct({
            id: 'nip-custom-' + Date.now(),
            category: 'burgers',
            name: '',
            tagline: '',
            description: '',
            price: 10.90,
            storePrices: {},
            badge: '',
            badgeColor: 'bg-[#ffee00] text-black font-black',
            available: true,
            image: '',
            removableIngredients: ['Cheddar fuso', 'Cipolla caramellata', 'Salsa Nip'],
            extraToppings: BURGER_EXTRAS_LIST.map(e => ({ ...e })),
            sizeOptions: [
                { label: 'Singolo Patty (Base)', priceDelta: 0, default: true },
                { label: 'Doppio Patty (+1 Patty)', priceDelta: 2.00 },
                { label: 'Triplo Patty (+2 Patty)', priceDelta: 4.00 }
            ],
            allergens: ['🌾 Glutine', '🥛 Latte & Lattosio', '🥚 Uova', '🌱 Semi di Sesamo'],
            haccpNote: 'Carne Black Angus cotta su piastra a 260°C'
        });
        setIsModalOpen(true);
    };
    const handleOpenEdit = (product) => {
        const defaultAllergens = product.allergens != null
            ? product.allergens
            : (PRODUCT_ALLERGENS_MAP[product.id] || ['🌾 Glutine', '🥛 Latte & Lattosio', '🌱 Semi di Sesamo']);
        setEditingProduct({
            ...product,
            storePrices: product.storePrices || {},
            removableIngredients: product.removableIngredients || [],
            extraToppings: product.extraToppings || [],
            sizeOptions: product.sizeOptions || [],
            allergens: defaultAllergens,
            haccpNote: product.haccpNote || ''
        });
        setIsModalOpen(true);
    };
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!editingProduct.name.trim()) {
            alert('Inserisci il nome del piatto.');
            return;
        }
        if (!editingProduct.image) {
            alert('Carica una foto del prodotto dal tuo dispositivo prima di salvare.');
            return;
        }
        const saveRes = await onSaveProduct(editingProduct);
        if (saveRes && saveRes.success) {
            showFeedback(`"${editingProduct.name}" salvato nel menù ufficiale!`);
            setIsModalOpen(false);
            setEditingProduct(null);
        }
        else {
            showError(saveRes?.error || 'Errore salvataggio prodotto nel database.');
        }
    };
    const filtered = products.filter(p => {
        if (categoryFilter === 'novita') {
            if (p.category !== 'novita' && !p.isGta)
                return false;
        }
        else if (categoryFilter !== 'all' && p.category !== categoryFilter) {
            return false;
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            return p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q);
        }
        return true;
    });
    return (React.createElement("div", { className: "space-y-6 animate-in fade-in duration-200" },
        React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4" },
            React.createElement("div", null,
                React.createElement("div", { className: "flex items-center gap-2 mb-1" },
                    React.createElement("span", { className: "text-xl" }, "\uD83C\uDF54"),
                    React.createElement("h3", { className: "font-display font-black text-xl text-white" }, "Gestione Completa Men\u00F9, Prezzi & Foto (Superadmin)")),
                React.createElement("p", { className: "text-xs text-zinc-400 max-w-2xl" }, "Modifica ogni prodotto di tutti i men\u00F9, cambia prezzi per singola sede, formati, extra, allergeni e carica le foto dei panini direttamente dal dispositivo senza alcun link.")),
            React.createElement("div", { className: "flex items-center gap-2 shrink-0" },
                React.createElement("button", { type: "button", onClick: handleOpenNew, className: "bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs px-4 py-2.5 rounded-2xl shadow-lg transition-transform transform active:scale-95 flex items-center gap-1.5 cursor-pointer" },
                    React.createElement("span", null, "+"),
                    React.createElement("span", null, "Nuovo Smash / Piatto")),
                React.createElement("button", { type: "button", onClick: onResetMenu, className: "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold px-3 py-2.5 rounded-2xl border border-zinc-700 transition-colors cursor-pointer", title: "Ripristina catalogo predefinito di fabbrica" }, "\uD83D\uDD04 Reset"))),
        saveFeedback && (React.createElement("div", { className: "p-3.5 bg-emerald-950/85 border border-emerald-500/40 text-emerald-300 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in" },
            React.createElement("span", null, "\u2713"),
            React.createElement("span", null, saveFeedback))),
        saveError && (React.createElement("div", { className: "p-3.5 bg-red-950/85 border border-red-500/40 text-red-300 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in" },
            React.createElement(NipIcon, { name: "danger", className: "w-4 h-4 shrink-0" }),
            React.createElement("span", null, saveError))),
        React.createElement("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3" },
            React.createElement("div", { className: "flex flex-wrap items-center gap-1.5" }, [
                { id: 'all', label: `Tutti (${products.length})` },
                { id: 'combo', label: 'Menù Combo' },
                { id: 'burgers', label: 'Smash Burger' },
                { id: 'novita', label: 'Novità GTA' },
                { id: 'sides', label: 'Sfiziosità' },
                { id: 'drinks', label: 'Bibite' },
                { id: 'sauces', label: 'Salse' },
                { id: 'desserts', label: 'Dolci' }
            ].map(f => (React.createElement("button", { key: f.id, type: "button", onClick: () => setCategoryFilter(f.id), className: `px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${categoryFilter === f.id
                    ? 'bg-[#ffee00] text-black font-black'
                    : 'bg-[#151822] text-zinc-400 hover:text-white border border-zinc-800'}` },
                React.createElement("span", { className: "inline-flex items-center gap-1" },
                    React.createElement(IconText, { text: f.label, iconClass: "w-3.5 h-3.5" })))))),
            React.createElement("input", { type: "text", placeholder: "Cerca prodotto...", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), className: "bg-[#141722] border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-[#ffee00] outline-none w-full sm:w-56" })),
        React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" }, filtered.map(p => (React.createElement("div", { key: p.id, className: "bg-[#151822] border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors" },
            React.createElement("div", null,
                React.createElement("div", { className: "flex gap-3" },
                    React.createElement("div", { className: "relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-zinc-800 group bg-zinc-900" },
                        p.image ? (React.createElement("img", { src: p.image, alt: p.name, className: "w-full h-full object-cover" })) : (React.createElement("div", { className: "w-full h-full flex items-center justify-center text-xl text-zinc-600" }, "\uD83D\uDCF7")),
                        React.createElement("label", { className: "absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-[10px] font-bold text-[#ffee00] cursor-pointer text-center px-1", title: "Carica nuova foto direttamente dal dispositivo" },
                            React.createElement("span", null, uploadingCardId === p.id ? '⏳...' : '📷 Cambia'),
                            React.createElement("input", { type: "file", accept: "image/*", className: "hidden", onChange: (e) => {
                                    const file = e.target.files?.[0];
                                    if (file)
                                        handleQuickCardPhotoUpload(p, file);
                                    e.target.value = '';
                                } }))),
                    React.createElement("div", { className: "flex-1 min-w-0" },
                        React.createElement("div", { className: "flex justify-between items-start gap-2" },
                            React.createElement("h4", { className: "font-display font-bold text-sm text-white truncate" }, p.name),
                            React.createElement("span", { className: "font-mono text-xs font-bold text-[#ffee00] shrink-0" },
                                "\u20AC",
                                (p.price || 0).toFixed(2))),
                        React.createElement("div", { className: "flex items-center gap-2 mt-0.5" },
                            React.createElement("p", { className: "text-[10px] text-zinc-400 capitalize" }, p.category),
                            p.available === false && (React.createElement("span", { className: "text-[9px] bg-red-950 text-red-400 border border-red-500/30 px-1.5 py-0.2 rounded font-bold" }, "Nascosto"))),
                        p.tagline && (React.createElement("p", { className: "text-[10px] text-amber-400 truncate mt-1" }, p.tagline)),
                        p.badge && (React.createElement("span", { className: "inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded-md mt-1.5 bg-black/60 text-white border border-white/20" }, p.badge)))),
                React.createElement("p", { className: "text-xs text-zinc-400 mt-3 line-clamp-2 leading-relaxed" }, p.description),
                p.storePrices && Object.values(p.storePrices).some(v => v !== '' && v != null) && (React.createElement("div", { className: "mt-2.5 p-2 bg-[#0E1017] rounded-xl border border-zinc-800/80 text-[10px] text-zinc-400 flex flex-wrap gap-2" },
                    React.createElement("span", { className: "font-bold text-zinc-300" }, "Prezzi specifici:"),
                    Object.entries(p.storePrices).map(([sId, prc]) => prc && (React.createElement("span", { key: sId, className: "bg-zinc-800 px-1.5 py-0.5 rounded text-white font-mono" },
                        sId.slice(0, 3).toUpperCase(),
                        ": \u20AC",
                        parseFloat(prc).toFixed(2))))))),
            React.createElement("div", { className: "mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2" },
                React.createElement("label", { className: "px-2.5 py-1 bg-[#1D2233] hover:bg-[#272E45] text-amber-300 text-[11px] font-bold rounded-xl border border-amber-500/20 transition-colors cursor-pointer flex items-center gap-1 shrink-0" },
                    React.createElement("span", null, uploadingCardId === p.id ? '⏳' : '📷'),
                    React.createElement("span", null, uploadingCardId === p.id ? 'Salvo...' : 'Carica Foto'),
                    React.createElement("input", { type: "file", accept: "image/*", className: "hidden", onChange: (e) => {
                            const file = e.target.files?.[0];
                            if (file)
                                handleQuickCardPhotoUpload(p, file);
                            e.target.value = '';
                        } })),
                React.createElement("div", { className: "flex items-center gap-1.5" },
                    React.createElement("button", { type: "button", onClick: () => handleOpenEdit(p), className: "px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer" }, "\u270F\uFE0F Modifica"),
                    React.createElement("button", { type: "button", onClick: () => onDeleteProduct(p.id), className: "px-2.5 py-1 bg-red-950/60 hover:bg-red-900 text-red-300 text-xs font-bold rounded-xl border border-red-500/30 transition-colors cursor-pointer", title: "Elimina dal catalogo" }, "\uD83D\uDDD1\uFE0F"))))))),
        isModalOpen && editingProduct && (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4" },
            React.createElement("div", { className: "fixed inset-0 bg-black/80 backdrop-blur-md", onClick: () => setIsModalOpen(false) }),
            React.createElement("div", { className: "relative bg-[#141722] border border-zinc-700 rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl z-10 max-h-[90vh] overflow-y-auto custom-scrollbar text-white" },
                React.createElement("div", { className: "flex justify-between items-center pb-4 border-b border-zinc-800 mb-4" },
                    React.createElement("h4", { className: "font-display font-black text-lg text-white" }, editingProduct.id.includes('custom') ? 'Nuovo Smash / Piatto' : `Modifica: ${editingProduct.name}`),
                    React.createElement("button", { type: "button", onClick: () => setIsModalOpen(false), className: "text-zinc-400 hover:text-white font-bold text-sm" }, "\u2715")),
                React.createElement("form", { onSubmit: handleFormSubmit, className: "space-y-4 text-xs" },
                    saveError && (React.createElement("div", { className: "p-3 bg-red-950/90 border border-red-500/40 text-red-200 rounded-xl text-xs font-bold flex items-center gap-2" },
                        React.createElement(NipIcon, { name: "danger", className: "w-4 h-4 shrink-0" }),
                        React.createElement("span", null, saveError))),
                    React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" },
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Nome Piatto *"),
                            React.createElement("input", { type: "text", required: true, value: editingProduct.name, onChange: (e) => setEditingProduct({ ...editingProduct, name: e.target.value }), placeholder: "es. Double Bacon Crunch", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Categoria *"),
                            React.createElement("select", { value: editingProduct.category, onChange: (e) => setEditingProduct({ ...editingProduct, category: e.target.value }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00] cursor-pointer" },
                                React.createElement("option", { value: "combo" }, "Men\u00F9 Panini (Combo)"),
                                React.createElement("option", { value: "burgers" }, "Smash Burger"),
                                React.createElement("option", { value: "novita" }, "Novit\u00E0: GTA VI"),
                                React.createElement("option", { value: "sides" }, "Sfiziosit\u00E0 & Patatine"),
                                React.createElement("option", { value: "drinks" }, "Bibite & Shakes"),
                                React.createElement("option", { value: "sauces" }, "Salse"),
                                React.createElement("option", { value: "desserts" }, "Dolci")))),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Slogan / Tagline"),
                        React.createElement("input", { type: "text", value: editingProduct.tagline || '', onChange: (e) => setEditingProduct({ ...editingProduct, tagline: e.target.value }), placeholder: "es. Croccantissimo sulla piastra rovente a 260\u00B0", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Descrizione Piatto & Ingredienti"),
                        React.createElement("textarea", { rows: 3, value: editingProduct.description || '', onChange: (e) => setEditingProduct({ ...editingProduct, description: e.target.value }), placeholder: "Descrivi la carne Black Angus, il bun burrato, il formaggio fuso...", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                    React.createElement("div", { className: "bg-[#11131C] p-3.5 rounded-2xl border border-zinc-800 space-y-3" },
                        React.createElement("div", { className: "flex justify-between items-center" },
                            React.createElement("span", { className: "font-bold text-white text-xs" }, "Prezzi e Listini per Sede"),
                            React.createElement("span", { className: "text-[10px] text-zinc-400" }, "Se lasci vuoto il campo sede, usa moltiplicatore automatico")),
                        React.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5" },
                            React.createElement("div", null,
                                React.createElement("label", { className: "block text-[10px] font-bold text-amber-400 mb-0.5" }, "Prezzo Base (\u20AC) *"),
                                React.createElement("input", { type: "number", step: "0.10", min: "0", required: true, value: editingProduct.price, onChange: (e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white font-mono font-bold outline-none" })),
                            STORE_LOCATIONS.map(s => (React.createElement("div", { key: s.id },
                                React.createElement("label", { className: "block text-[10px] text-zinc-300 mb-0.5" },
                                    "Prezzo ",
                                    s.name,
                                    " (\u20AC)"),
                                React.createElement("input", { type: "number", step: "0.10", min: "0", placeholder: `auto (~€${(editingProduct.price * s.priceMultiplier).toFixed(2)})`, value: editingProduct.storePrices?.[s.id] || '', onChange: (e) => {
                                        const val = e.target.value;
                                        setEditingProduct({
                                            ...editingProduct,
                                            storePrices: {
                                                ...(editingProduct.storePrices || {}),
                                                [s.id]: val ? parseFloat(val) : ''
                                            }
                                        });
                                    }, className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white font-mono text-xs outline-none" })))))),
                    React.createElement("div", { className: "space-y-2" },
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300" }, "Foto del Panino / Piatto (Carica direttamente da Telefono o PC) *"),
                        React.createElement("input", { type: "file", id: "product-photo-file-input", accept: "image/*", className: "hidden", onChange: (e) => {
                                const file = e.target.files?.[0];
                                if (file)
                                    handleImageUpload(file);
                            } }),
                        React.createElement("div", { onClick: () => document.getElementById('product-photo-file-input').click(), onDragOver: (e) => e.preventDefault(), onDrop: (e) => {
                                e.preventDefault();
                                const file = e.dataTransfer.files?.[0];
                                if (file)
                                    handleImageUpload(file);
                            }, onPaste: (e) => {
                                const items = e.clipboardData?.items || [];
                                for (const it of items) {
                                    if (it.type.startsWith('image/')) {
                                        const f = it.getAsFile();
                                        if (f)
                                            handleImageUpload(f);
                                        break;
                                    }
                                }
                            }, tabIndex: 0, className: "border-2 border-dashed border-zinc-700 hover:border-[#ffee00] bg-[#12151E] hover:bg-[#181D2A] rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all group outline-none" }, editingProduct.image ? (React.createElement("div", { className: "flex flex-col sm:flex-row items-center gap-4 w-full" },
                            React.createElement("div", { className: "relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-[#ffee00] shrink-0 shadow-lg" },
                                React.createElement("img", { src: editingProduct.image, alt: "Anteprima foto", className: "w-full h-full object-cover" }),
                                isUploading && (React.createElement("div", { className: "absolute inset-0 bg-black/75 flex items-center justify-center text-[10px] text-amber-300 font-bold" }, "Salvataggio..."))),
                            React.createElement("div", { className: "text-left flex-1 space-y-1" },
                                React.createElement("span", { className: "text-xs font-bold text-white block" }, "Foto pronta senza link esterni \u2713"),
                                React.createElement("p", { className: "text-[11px] text-zinc-400" }, "Tocca, trascina o incolla (Ctrl+V) un'altra immagine dal tuo dispositivo per sostituirla."),
                                React.createElement("div", { className: "flex items-center gap-2 pt-1" },
                                    React.createElement("button", { type: "button", onClick: (e) => {
                                            e.stopPropagation();
                                            document.getElementById('product-photo-file-input').click();
                                        }, className: "px-3 py-1 bg-[#ffee00] text-black text-xs font-bold rounded-lg hover:bg-[#ffe600] transition-colors cursor-pointer" }, "Sostituisci Foto"),
                                    React.createElement("button", { type: "button", onClick: (e) => {
                                            e.stopPropagation();
                                            setEditingProduct(prev => ({ ...prev, image: '' }));
                                        }, className: "px-2.5 py-1 bg-red-950/60 hover:bg-red-900 text-red-300 text-xs font-bold rounded-lg border border-red-500/30 transition-colors cursor-pointer" }, "Rimuovi"))))) : (React.createElement("div", { className: "space-y-2 py-2" },
                            React.createElement("div", { className: "w-12 h-12 rounded-2xl bg-zinc-800 text-amber-400 flex items-center justify-center text-2xl mx-auto group-hover:scale-110 transition-transform" }, "\uD83D\uDCF7"),
                            React.createElement("div", null,
                                React.createElement("span", { className: "text-xs font-bold text-white block" }, isUploading ? "Elaborazione e salvataggio foto..." : "Carica foto direttamente dal tuo dispositivo (Senza Link)"),
                                React.createElement("span", { className: "text-[11px] text-zinc-400 block mt-0.5" }, "Seleziona da Galleria/Fotocamera o trascina il file qui sopra")),
                            React.createElement("span", { className: "inline-block px-3.5 py-1.5 bg-[#ffee00] text-black text-xs font-bold rounded-xl shadow mt-1 cursor-pointer" }, "Scegli Foto dal Dispositivo"))))),
                    React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3" },
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Badge (es. \u2605 BEST SELLER)"),
                            React.createElement("input", { type: "text", value: editingProduct.badge || '', onChange: (e) => setEditingProduct({ ...editingProduct, badge: e.target.value }), placeholder: "es. \u2605 BEST SELLER", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white outline-none" })),
                        React.createElement("div", { className: "flex items-end" },
                            React.createElement("label", { className: "w-full flex items-center justify-between bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 cursor-pointer" },
                                React.createElement("span", { className: "text-[11px] font-bold text-zinc-200" }, "Visibile nel Men\u00F9"),
                                React.createElement("input", { type: "checkbox", checked: editingProduct.available !== false, onChange: (e) => setEditingProduct({ ...editingProduct, available: e.target.checked }), className: "w-4 h-4 accent-[#ffee00]" })))),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Ingredienti Rimovibili (separati da virgola)"),
                        React.createElement("input", { type: "text", value: (editingProduct.removableIngredients || []).join(', '), onChange: (e) => setEditingProduct({
                                ...editingProduct,
                                removableIngredients: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                            }), placeholder: "es. Cheddar, Cipolla marinata, Cetriolini, Salsa Nip", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white outline-none" })),
                    React.createElement("div", { className: "bg-[#11131C] p-3.5 rounded-2xl border border-zinc-800 space-y-2.5" },
                        React.createElement("div", { className: "flex items-center justify-between" },
                            React.createElement("span", { className: "font-bold text-white text-xs" }, "Formati & Taglie (es. Doppio / Triplo / Maxi)"),
                            React.createElement("button", { type: "button", onClick: () => setEditingProduct(prev => ({
                                    ...prev,
                                    sizeOptions: [...(prev.sizeOptions || []), { label: '', priceDelta: 0, default: false }]
                                })), className: "text-[11px] font-bold px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-[#ffee00] rounded-lg cursor-pointer" }, "+ Aggiungi Formato")),
                        (editingProduct.sizeOptions || []).map((sz, idx) => (React.createElement("div", { key: idx, className: "grid grid-cols-12 gap-2 items-center" },
                            React.createElement("input", { type: "text", placeholder: "Etichetta formato (es. Triplo Smash 270g)", value: sz.label || '', onChange: (e) => {
                                    const list = [...(editingProduct.sizeOptions || [])];
                                    list[idx] = { ...list[idx], label: e.target.value };
                                    setEditingProduct({ ...editingProduct, sizeOptions: list });
                                }, className: "col-span-6 bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white text-xs outline-none" }),
                            React.createElement("input", { type: "number", step: "0.10", placeholder: "\u0394 \u20AC", value: sz.priceDelta ?? 0, onChange: (e) => {
                                    const list = [...(editingProduct.sizeOptions || [])];
                                    list[idx] = { ...list[idx], priceDelta: parseFloat(e.target.value) || 0 };
                                    setEditingProduct({ ...editingProduct, sizeOptions: list });
                                }, className: "col-span-3 bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white font-mono text-xs outline-none" }),
                            React.createElement("label", { className: "col-span-2 flex items-center gap-1 text-[10px] text-zinc-400 cursor-pointer" },
                                React.createElement("input", { type: "radio", name: "defaultSizeOpt", checked: Boolean(sz.default), onChange: () => {
                                        const list = (editingProduct.sizeOptions || []).map((item, i) => ({ ...item, default: i === idx }));
                                        setEditingProduct({ ...editingProduct, sizeOptions: list });
                                    } }),
                                React.createElement("span", null, "Base")),
                            React.createElement("button", { type: "button", onClick: () => setEditingProduct(prev => ({
                                    ...prev,
                                    sizeOptions: (prev.sizeOptions || []).filter((_, i) => i !== idx)
                                })), className: "col-span-1 text-red-400 hover:text-red-300 font-bold text-center cursor-pointer" }, "\u2715"))))),
                    React.createElement("div", { className: "bg-[#11131C] p-3.5 rounded-2xl border border-zinc-800 space-y-2.5" },
                        React.createElement("div", { className: "flex items-center justify-between" },
                            React.createElement("span", { className: "font-bold text-white text-xs" }, "Extra & Aggiunte Personalizzabili"),
                            React.createElement("button", { type: "button", onClick: () => setEditingProduct(prev => ({
                                    ...prev,
                                    extraToppings: [...(prev.extraToppings || []), { name: '', price: 1.50 }]
                                })), className: "text-[11px] font-bold px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-[#ffee00] rounded-lg cursor-pointer" }, "+ Aggiungi Extra")),
                        (editingProduct.extraToppings || []).map((ex, idx) => (React.createElement("div", { key: idx, className: "grid grid-cols-12 gap-2 items-center" },
                            React.createElement("input", { type: "text", placeholder: "Nome extra (es. Extra Patty 90g)", value: ex.name || '', onChange: (e) => {
                                    const list = [...(editingProduct.extraToppings || [])];
                                    list[idx] = { ...list[idx], name: e.target.value };
                                    setEditingProduct({ ...editingProduct, extraToppings: list });
                                }, className: "col-span-8 bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white text-xs outline-none" }),
                            React.createElement("input", { type: "number", step: "0.10", min: "0", placeholder: "\u20AC", value: ex.price ?? 0, onChange: (e) => {
                                    const list = [...(editingProduct.extraToppings || [])];
                                    list[idx] = { ...list[idx], price: parseFloat(e.target.value) || 0 };
                                    setEditingProduct({ ...editingProduct, extraToppings: list });
                                }, className: "col-span-3 bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white font-mono text-xs outline-none" }),
                            React.createElement("button", { type: "button", onClick: () => setEditingProduct(prev => ({
                                    ...prev,
                                    extraToppings: (prev.extraToppings || []).filter((_, i) => i !== idx)
                                })), className: "col-span-1 text-red-400 hover:text-red-300 font-bold text-center cursor-pointer" }, "\u2715"))))),
                    React.createElement("div", { className: "bg-[#11131C] p-3.5 rounded-2xl border border-zinc-800 space-y-2.5" },
                        React.createElement("span", { className: "font-bold text-white text-xs block" }, "Allergeni & Note HACCP (visibili nel registro del Footer)"),
                        React.createElement("div", { className: "flex flex-wrap gap-1.5" }, ALLERGENS_CATALOG.map(alg => {
                            const tag = `${alg.icon} ${alg.label}`;
                            const current = editingProduct.allergens || [];
                            const isSelected = current.some(a => a.toLowerCase().includes(alg.label.toLowerCase()) || a === tag);
                            return (React.createElement("button", { key: alg.id, type: "button", onClick: () => {
                                    const next = isSelected
                                        ? current.filter(a => !(a.toLowerCase().includes(alg.label.toLowerCase()) || a === tag))
                                        : [...current, tag];
                                    setEditingProduct({ ...editingProduct, allergens: next });
                                }, className: `px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${isSelected
                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                    : 'bg-[#1A1E29] text-zinc-400 border-zinc-700 hover:text-white'}` }, tag));
                        })),
                        React.createElement("input", { type: "text", value: editingProduct.haccpNote || '', onChange: (e) => setEditingProduct({ ...editingProduct, haccpNote: e.target.value }), placeholder: "Nota HACCP specifica (es. Cottura piastra 260\u00B0C, olio altoleico dedicato)", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2 text-white text-xs outline-none" })),
                    saveError && (React.createElement("div", { className: "p-3 bg-red-950/90 border border-red-500/40 text-red-200 rounded-xl text-xs font-bold flex items-center gap-2" },
                        React.createElement(NipIcon, { name: "danger", className: "w-4 h-4 shrink-0" }),
                        React.createElement("span", null, saveError))),
                    React.createElement("div", { className: "pt-3 flex justify-end gap-2 border-t border-zinc-800" },
                        React.createElement("button", { type: "button", onClick: () => setIsModalOpen(false), className: "px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl font-bold cursor-pointer" }, "Annulla"),
                        React.createElement("button", { type: "submit", disabled: isUploading, className: "px-5 py-2 bg-[#ffee00] hover:bg-[#ffe600] disabled:opacity-50 text-black font-display font-black rounded-xl cursor-pointer shadow-lg" }, isUploading ? 'Caricamento Foto...' : 'Salva Prodotto nel Menù →'))))))));
}
function CmsImageUploader({ label, hint, value, defaultValue, token, onUploaded, onUrlChange, aspectClass = 'h-36', maxDim = 1600, compact = false, previewBg = 'bg-[#0B0D14]', imageFitClass = 'object-cover', allowImage = true, allowVideo = false, mediaType = null }) {
    const [isUploading, setIsUploading] = React.useState(false);
    const [isDragging, setIsDragging] = React.useState(false);
    const [uploadError, setUploadError] = React.useState('');
    const inputRef = React.useRef(null);
    const acceptAttr = allowImage && allowVideo
        ? 'image/*,video/*'
        : (allowVideo ? 'video/*' : 'image/*');
    const isCurrentVideo = isVideoMedia(value, mediaType);
    const handleFile = (file) => {
        if (!file)
            return;
        setIsUploading(true);
        setUploadError('');
        uploadSiteMediaFile(file, token, null, (finalUrl, errMsg, detectedType) => {
            setIsUploading(false);
            if (finalUrl) {
                onUploaded(finalUrl, detectedType || (isVideoMedia(finalUrl) ? 'VIDEO' : 'IMAGE'));
            }
            else {
                setUploadError(errMsg || 'Upload file fallito');
            }
        }, { maxDim, allowImage, allowVideo });
    };
    return (React.createElement("div", { className: "space-y-2" },
        label && (React.createElement("div", { className: "flex items-center justify-between gap-2" },
            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300" }, label),
            defaultValue && value && value !== defaultValue && (React.createElement("button", { type: "button", onClick: () => onUploaded(defaultValue, isVideoMedia(defaultValue) ? 'VIDEO' : 'IMAGE'), className: "text-[10px] font-bold text-zinc-400 hover:text-amber-400 underline cursor-pointer" }, "Ripristina default")))),
        React.createElement("div", { onClick: () => !isUploading && inputRef.current?.click(), onDragOver: (e) => { e.preventDefault(); setIsDragging(true); }, onDragLeave: () => setIsDragging(false), onDrop: (e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer?.files?.[0];
                if (dropped)
                    handleFile(dropped);
            }, className: `relative border-2 border-dashed rounded-2xl overflow-hidden cursor-pointer transition-all group ${isDragging ? 'border-[#ffee00] bg-[#ffee00]/10' : 'border-zinc-700 hover:border-[#ffee00]/70'} ${previewBg} ${compact ? 'h-28' : aspectClass}` },
            React.createElement("input", { ref: inputRef, type: "file", accept: acceptAttr, className: "hidden", onChange: (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f)
                        handleFile(f);
                } }),
            value ? (React.createElement(React.Fragment, null,
                isCurrentVideo ? (React.createElement("video", { key: value, src: value, autoPlay: true, loop: true, muted: true, playsInline: true, className: `w-full h-full ${imageFitClass} transition-opacity ${isUploading ? 'opacity-40' : 'group-hover:opacity-80'}` })) : (React.createElement("img", { src: value, alt: label || 'Anteprima', className: `w-full h-full ${imageFitClass} transition-opacity ${isUploading ? 'opacity-40' : 'group-hover:opacity-75'}` })),
                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-between p-2.5" },
                    React.createElement("div", { className: "flex justify-end" }, isCurrentVideo && (React.createElement("span", { className: "bg-black/75 text-[#ffee00] border border-[#ffee00]/40 text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider" }, "VIDEO"))),
                    React.createElement("div", { className: "flex items-center justify-between gap-2" },
                        React.createElement("span", { className: "text-[10px] text-zinc-300 truncate font-mono max-w-[60%]" }, value.startsWith('/uploads/') ? 'Caricato dal dispositivo' : (isCurrentVideo ? 'Video attivo' : 'Immagine attiva')),
                        React.createElement("span", { className: "bg-[#ffee00] text-black font-black text-[10px] px-2.5 py-1 rounded-lg shadow shrink-0" }, isUploading ? 'Caricamento...' : (allowVideo && !allowImage ? 'Cambia Video' : (allowVideo ? 'Cambia Media' : 'Cambia Foto'))))))) : (React.createElement("div", { className: "w-full h-full flex flex-col items-center justify-center p-3 text-center gap-1.5" },
                React.createElement("span", { className: "text-xl" }, allowVideo && !allowImage ? '🎬' : '📸'),
                React.createElement("span", { className: "text-[11px] font-bold text-white" }, isUploading ? 'Caricamento in corso...' : (allowVideo && allowImage ? 'Carica foto o video dal dispositivo' : (allowVideo ? 'Carica video dal dispositivo' : 'Carica foto dal dispositivo'))),
                !compact && (React.createElement("span", { className: "text-[10px] text-zinc-400" }, allowVideo && allowImage
                    ? 'Clicca o trascina JPG, PNG, WEBP, MP4, WEBM o MOV'
                    : (allowVideo ? 'Clicca o trascina un file MP4, WEBM o MOV' : 'Clicca o trascina un file JPG, PNG, WEBP o SVG'))))),
            isUploading && (React.createElement("div", { className: "absolute inset-0 bg-black/60 flex items-center justify-center" },
                React.createElement("span", { className: "w-6 h-6 border-2 border-[#ffee00] border-t-transparent rounded-full animate-spin" })))),
        uploadError && (React.createElement("p", { className: "text-[10px] font-bold text-rose-400" }, uploadError)),
        hint && !uploadError && (React.createElement("p", { className: "text-[10px] text-zinc-500" }, hint)),
        onUrlChange && (React.createElement("input", { type: "text", value: value || '', onChange: (e) => onUrlChange(e.target.value), placeholder: allowVideo ? 'Oppure incolla link foto/video (opzionale)...' : 'Oppure incolla link immagine (opzionale)...', className: "w-full bg-[#10121A] border border-zinc-800 rounded-xl px-2.5 py-1.5 text-[11px] text-zinc-300 outline-none focus:border-[#ffee00]" }))));
}
// =========================================================
// VISTA MODIFICHE STRUTTURALI & MEDIA DEL SITO (SUPERADMIN)
// =========================================================
function SiteStructuralCmsView({ session, siteConfig, onSaveSiteConfig, onResetSiteConfig }) {
    const [formConfig, setFormConfig] = React.useState(() => mergeSiteConfig(INITIAL_SITE_CONFIG, siteConfig));
    const [activeSection, setActiveSection] = React.useState('hero'); // 'hero' | 'blackBox' | 'instagram' | 'contacts' | 'brand'
    const [savedAlert, setSavedAlert] = React.useState('');
    const [syncStatus, setSyncStatus] = React.useState('idle'); // 'idle' | 'syncing' | 'success' | 'error'
    const [syncMessage, setSyncMessage] = React.useState('');
    const [showToken, setShowToken] = React.useState(false);
    const [resolvingIdx, setResolvingIdx] = React.useState(null);
    const [slotFeedback, setSlotFeedback] = React.useState({});
    const [contactMessages, setContactMessages] = React.useState([]);
    const [loadingContacts, setLoadingContacts] = React.useState(false);
    const [editingAdventDay, setEditingAdventDay] = React.useState(2);
    const authToken = getMgmtAuthToken(session);
    const loadContactMessages = React.useCallback(() => {
        setLoadingContacts(true);
        const reqHeaders = {};
        if (authToken)
            reqHeaders['Authorization'] = 'Bearer ' + authToken;
        fetch('/api/contact', { credentials: 'same-origin', headers: reqHeaders })
            .then(res => res.json())
            .then(data => {
            if (data.success && Array.isArray(data.messages)) {
                setContactMessages(data.messages);
            }
        })
            .catch(() => { })
            .finally(() => setLoadingContacts(false));
    }, [authToken]);
    React.useEffect(() => {
        if (activeSection === 'contacts') {
            loadContactMessages();
        }
    }, [activeSection, loadContactMessages]);
    React.useEffect(() => {
        setFormConfig(mergeSiteConfig(INITIAL_SITE_CONFIG, siteConfig));
    }, [siteConfig]);
    const applyImageUpdate = (updater, feedbackLabel) => {
        setFormConfig(prev => {
            const next = updater(prev);
            onSaveSiteConfig(next);
            return next;
        });
        setSavedAlert(feedbackLabel || 'Immagine caricata e salvata live sul sito!');
        setTimeout(() => setSavedAlert(''), 3500);
    };
    const handleResolveInstagramLink = async (idx, targetUrl) => {
        const cleanUrl = (targetUrl || '').trim();
        if (!cleanUrl)
            return;
        setResolvingIdx(idx);
        setSlotFeedback(prev => ({ ...prev, [idx]: null }));
        try {
            const reqHeaders = { 'Content-Type': 'application/json' };
            if (authToken)
                reqHeaders['Authorization'] = 'Bearer ' + authToken;
            const res = await fetch('/api/instagram/resolve-link', {
                method: 'POST',
                credentials: 'same-origin',
                headers: reqHeaders,
                body: JSON.stringify({ url: cleanUrl })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                setFormConfig(prev => {
                    const newPosts = [...(prev.instagram?.posts || [])];
                    const curr = newPosts[idx] || {};
                    newPosts[idx] = {
                        ...curr,
                        permalink: data.permalink || cleanUrl,
                        image: data.image || curr.image,
                        media_type: data.media_type || (isVideoMedia(data.image) ? 'VIDEO' : 'IMAGE'),
                        caption: (data.caption && data.caption.trim()) ? data.caption.trim() : (curr.caption || '')
                    };
                    const next = { ...prev, instagram: { ...prev.instagram, posts: newPosts } };
                    onSaveSiteConfig(next);
                    return next;
                });
                setSlotFeedback(prev => ({
                    ...prev,
                    [idx]: {
                        ok: true,
                        msg: data.caption
                            ? `Importati ${data.media_type === 'VIDEO' ? 'video' : 'foto'} e didascalia dal link!`
                            : `Importato ${data.media_type === 'VIDEO' ? 'video' : 'foto'} dal link!`
                    }
                }));
            }
            else {
                setSlotFeedback(prev => ({
                    ...prev,
                    [idx]: { ok: false, msg: data.error || 'Impossibile recuperare media/didascalia dal link.' }
                }));
            }
        }
        catch (e) {
            setSlotFeedback(prev => ({
                ...prev,
                [idx]: { ok: false, msg: 'Errore di connessione: ' + e.message }
            }));
        }
        finally {
            setResolvingIdx(null);
        }
    };
    const handleSyncInstagram = async () => {
        setSyncStatus('syncing');
        setSyncMessage('');
        try {
            const reqHeaders = { 'Content-Type': 'application/json' };
            if (authToken)
                reqHeaders['Authorization'] = 'Bearer ' + authToken;
            const res = await fetch('/api/instagram/sync', {
                method: 'POST',
                credentials: 'same-origin',
                headers: reqHeaders,
                body: JSON.stringify({ token: formConfig.instagram?.accessToken || '' })
            });
            const data = await res.json();
            if (data.success && data.posts) {
                const updatedConfig = {
                    ...formConfig,
                    instagram: {
                        ...formConfig.instagram,
                        posts: data.posts,
                        lastSync: data.lastSync || new Date().toISOString()
                    }
                };
                setFormConfig(updatedConfig);
                onSaveSiteConfig(updatedConfig);
                setSyncStatus('success');
                setSyncMessage(`Sincronizzati con successo ${data.posts.length} post reali dal profilo Instagram!`);
            }
            else {
                setSyncStatus('error');
                setSyncMessage(data.error || 'Errore durante la sincronizzazione');
            }
        }
        catch (e) {
            setSyncStatus('error');
            setSyncMessage('Errore di connessione: ' + e.message);
        }
    };
    const handleResetToDefaultInstagramPosts = () => {
        if (!window.confirm('Ripristinare i 6 post ufficiali verificati di @nip.burger?'))
            return;
        const updatedConfig = {
            ...formConfig,
            instagram: {
                ...formConfig.instagram,
                posts: INITIAL_SITE_CONFIG.instagram.posts,
                lastSync: new Date().toISOString()
            }
        };
        setFormConfig(updatedConfig);
        onSaveSiteConfig(updatedConfig);
        setSyncStatus('success');
        setSyncMessage('Post ufficiali ripristinati con successo!');
    };
    const handleSave = (e) => {
        if (e)
            e.preventDefault();
        onSaveSiteConfig(formConfig);
        setSavedAlert('Modifiche strutturali salvate con successo! Il sito pubblico è stato aggiornato in tempo reale.');
        setTimeout(() => setSavedAlert(''), 3500);
    };
    return (React.createElement("div", { className: "space-y-6 animate-in fade-in duration-200" },
        React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4" },
            React.createElement("div", null,
                React.createElement("div", { className: "flex items-center gap-2 mb-1" },
                    React.createElement("span", { className: "text-xl" }, "\uD83D\uDEE0\uFE0F"),
                    React.createElement("h3", { className: "font-display font-black text-xl text-white" }, "Modifiche Strutturali & Media del Sito"),
                    React.createElement("span", { className: "bg-[#ffee00]/10 text-[#ffee00] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-[#ffee00]/30" }, "CMS Globale")),
                React.createElement("p", { className: "text-xs text-zinc-400 max-w-2xl" }, "Personalizza video di sfondo, immagini delle sezioni, testi del brand \"Small Spaces. Big Flavor.\", feed Instagram e contatti. Le modifiche sono visibili immediatamente ai visitatori.")),
            React.createElement("div", { className: "flex items-center gap-2 shrink-0" },
                React.createElement("button", { type: "button", onClick: handleSave, className: "bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs px-5 py-3 rounded-2xl shadow-xl shadow-[#ffee00]/20 flex items-center gap-1.5 cursor-pointer transform active:scale-95" },
                    React.createElement("span", null, "\uD83D\uDCBE"),
                    React.createElement("span", null, "Salva Modifiche Sito")),
                React.createElement("button", { type: "button", onClick: onResetSiteConfig, className: "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold px-3 py-3 rounded-2xl border border-zinc-700 transition-colors cursor-pointer", title: "Ripristina valori predefiniti di fabbrica" }, "\uD83D\uDD04 Reset"))),
        savedAlert && (React.createElement("div", { className: "p-3.5 bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg animate-in fade-in" },
            React.createElement("span", null, "\u2713"),
            React.createElement("span", null, typeof savedAlert === 'string' ? savedAlert : 'Modifiche strutturali salvate con successo! Il sito pubblico è stato aggiornato in tempo reale.'))),
        React.createElement("div", { className: "flex flex-wrap gap-2" }, [
            { id: 'hero', label: '1. Hero & Sfondo' },
            { id: 'blackBox', label: '2. Storia & Box "Small Spaces"' },
            { id: 'instagram', label: '3. Galleria Instagram (6 Post)' },
            { id: 'contacts', label: '4. Contatti & Footer' },
            { id: 'brand', label: '5. Brand & Logo' },
            { id: 'advent', label: "6. Calendario dell'Avvento" }
        ].map(sec => (React.createElement("button", { key: sec.id, type: "button", onClick: () => setActiveSection(sec.id), className: `px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer border ${activeSection === sec.id
                ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-md font-black'
                : 'bg-[#151822] text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'}` }, sec.label)))),
        activeSection === 'hero' && (React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 space-y-5" },
            React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800" },
                React.createElement("h4", { className: "font-display font-black text-base text-white flex items-center gap-2" },
                    React.createElement("span", null, "Configurazione Copertina & Sfondo Hero")),
                React.createElement("div", { className: "flex items-center gap-1.5 bg-[#0C0E14] p-1 rounded-xl border border-zinc-800" },
                    React.createElement("button", { type: "button", onClick: () => applyImageUpdate(prev => ({
                            ...prev,
                            hero: { ...prev.hero, backgroundMode: 'video' }
                        }), 'Sfondo Hero impostato su Video MP4!'), className: `px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${(formConfig.hero.backgroundMode || 'video') === 'video'
                            ? 'bg-[#ffee00] text-black'
                            : 'text-zinc-400 hover:text-white'}` }, "Video MP4"),
                    React.createElement("button", { type: "button", onClick: () => applyImageUpdate(prev => ({
                            ...prev,
                            hero: { ...prev.hero, backgroundMode: 'image' }
                        }), 'Sfondo Hero impostato su Foto Caricata!'), className: `px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${formConfig.hero.backgroundMode === 'image'
                            ? 'bg-[#ffee00] text-black'
                            : 'text-zinc-400 hover:text-white'}` }, "Immagine Sfondo"))),
            React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 text-xs" },
                React.createElement(CmsImageUploader, { label: "Foto Sfondo Hero (Sostituisce il Video)", hint: "Carica una foto copertina ad alta risoluzione: attiver\u00E0 automaticamente lo sfondo immagine nella Hero.", value: formConfig.hero.backgroundImageUrl, token: authToken, maxDim: 1920, onUploaded: (url) => applyImageUpdate(prev => ({
                        ...prev,
                        hero: { ...prev.hero, backgroundMode: 'image', backgroundImageUrl: url }
                    }), 'Foto Sfondo Hero caricata e attivata!'), onUrlChange: (val) => setFormConfig({
                        ...formConfig,
                        hero: { ...formConfig.hero, backgroundImageUrl: val }
                    }) }),
                React.createElement(CmsImageUploader, { label: "Immagine Poster / Anteprima Video", hint: "Mostrata mentre il video MP4 \u00E8 in caricamento.", value: formConfig.hero.posterUrl, defaultValue: INITIAL_SITE_CONFIG.hero.posterUrl, token: authToken, maxDim: 1600, onUploaded: (url) => applyImageUpdate(prev => ({
                        ...prev,
                        hero: { ...prev.hero, posterUrl: url }
                    }), 'Poster Hero caricato e salvato!'), onUrlChange: (val) => setFormConfig({
                        ...formConfig,
                        hero: { ...formConfig.hero, posterUrl: val }
                    }) }),
                React.createElement("div", { className: "md:col-span-2" },
                    React.createElement(CmsImageUploader, { label: "Video di Sfondo Hero (MP4, WEBM, MOV \u2014 Modalit\u00E0 Video)", hint: "Carica un video dal dispositivo: attiver\u00E0 automaticamente la modalit\u00E0 Video MP4 nella Hero.", value: formConfig.hero.videoUrl, defaultValue: INITIAL_SITE_CONFIG.hero.videoUrl, token: authToken, allowImage: false, allowVideo: true, aspectClass: "h-40", onUploaded: (url) => applyImageUpdate(prev => ({
                            ...prev,
                            hero: { ...prev.hero, backgroundMode: 'video', videoUrl: url }
                        }), 'Video Hero caricato e attivato!'), onUrlChange: (val) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, videoUrl: val }
                        }) })),
                React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3" },
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Badge Flottante (IT)"),
                        React.createElement("input", { type: "text", value: formConfig.hero.badgeText, onChange: (e) => setFormConfig({
                                ...formConfig,
                                hero: { ...formConfig.hero, badgeText: e.target.value }
                            }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Badge Flottante (EN \u2014 opzionale)"),
                        React.createElement("input", { type: "text", placeholder: "Lascia vuoto per usare il testo sopra", value: formConfig.hero.badgeTextEn || '', onChange: (e) => setFormConfig({
                                ...formConfig,
                                hero: { ...formConfig.hero, badgeTextEn: e.target.value }
                            }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" }))),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Titolo Principale Hero (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.hero.title, onChange: (e) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, title: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white font-display font-black text-sm outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Titolo Principale Hero (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "Lascia vuoto per usare il titolo IT", value: formConfig.hero.titleEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, titleEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white font-display font-black text-sm placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Sottotitolo Descrittivo (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.hero.subtitle, onChange: (e) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, subtitle: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Sottotitolo Descrittivo (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "Lascia vuoto per traduzione auto / testo IT", value: formConfig.hero.subtitleEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, subtitleEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Testo Bottone 1 (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.hero.ctaMenuText, onChange: (e) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, ctaMenuText: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Testo Bottone 1 (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "es. ORDER NOW", value: formConfig.hero.ctaMenuTextEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, ctaMenuTextEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Testo Bottone 2 (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.hero.ctaLocationsText, onChange: (e) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, ctaLocationsText: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Testo Bottone 2 (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "es. OUR 6 KITCHENS", value: formConfig.hero.ctaLocationsTextEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            hero: { ...formConfig.hero, ctaLocationsTextEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" }))))),
        activeSection === 'blackBox' && (React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 space-y-4" },
            React.createElement("h4", { className: "font-display font-black text-base text-white flex items-center gap-2 pb-3 border-b border-zinc-800" },
                React.createElement("span", null, "\u2B1B"),
                React.createElement("span", null, "Sezione Box Nero \"Small Spaces. Big Flavor. Massive Scale.\"")),
            React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 text-xs" },
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Sottotitolo in alto a sinistra (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.blackBox.subtitle, onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, subtitle: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Sottotitolo (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "Lascia vuoto per usare il testo IT", value: formConfig.blackBox.subtitleEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, subtitleEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Titolo Riga 1 (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.blackBox.title1, onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, title1: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Titolo Riga 1 (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "Lascia vuoto per usare il testo IT", value: formConfig.blackBox.title1En || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, title1En: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-[#ffee00] mb-1" }, "Titolo Riga 2 (IT \u2014 in Giallo)"),
                    React.createElement("input", { type: "text", value: formConfig.blackBox.title2, onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, title2: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Titolo Riga 2 (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "Lascia vuoto per usare il testo IT", value: formConfig.blackBox.title2En || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, title2En: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Paragrafo 1 (IT)"),
                    React.createElement("textarea", { rows: 2, value: formConfig.blackBox.text1, onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, text1: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Paragrafo 1 (EN \u2014 opzionale)"),
                    React.createElement("textarea", { rows: 2, placeholder: "Lascia vuoto per traduzione auto / testo IT", value: formConfig.blackBox.text1En || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, text1En: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Paragrafo 2 (IT)"),
                    React.createElement("textarea", { rows: 2, value: formConfig.blackBox.text2, onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, text2: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Paragrafo 2 (EN \u2014 opzionale)"),
                    React.createElement("textarea", { rows: 2, placeholder: "Lascia vuoto per traduzione auto / testo IT", value: formConfig.blackBox.text2En || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, text2En: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", { className: "md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-zinc-800/80" },
                    React.createElement(CmsImageUploader, { label: 'Media Sezione "La Nostra Storia" (Foto o Video)', hint: "Immagine o video quadrato nella sezione Storia.", value: formConfig.blackBox.storyPhoto, defaultValue: INITIAL_SITE_CONFIG.blackBox.storyPhoto, token: authToken, allowVideo: true, onUploaded: (url) => applyImageUpdate(prev => ({
                            ...prev,
                            blackBox: { ...prev.blackBox, storyPhoto: url }
                        }), 'Media sezione "La Nostra Storia" aggiornato!'), onUrlChange: (val) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, storyPhoto: val }
                        }) }),
                    React.createElement(CmsImageUploader, { label: 'Media Verticale 1 ("Big Flavor")', hint: "Foto o video colonna sinistra nel box nero.", value: formConfig.blackBox.photo1, defaultValue: INITIAL_SITE_CONFIG.blackBox.photo1, token: authToken, allowVideo: true, onUploaded: (url) => applyImageUpdate(prev => ({
                            ...prev,
                            blackBox: { ...prev.blackBox, photo1: url }
                        }), 'Media Verticale 1 aggiornato!'), onUrlChange: (val) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, photo1: val }
                        }) }),
                    React.createElement(CmsImageUploader, { label: 'Media Verticale 2 ("Massive Scale")', hint: "Foto o video colonna destra nel box nero.", value: formConfig.blackBox.photo2, defaultValue: INITIAL_SITE_CONFIG.blackBox.photo2, token: authToken, allowVideo: true, onUploaded: (url) => applyImageUpdate(prev => ({
                            ...prev,
                            blackBox: { ...prev.blackBox, photo2: url }
                        }), 'Media Verticale 2 aggiornato!'), onUrlChange: (val) => setFormConfig({
                            ...formConfig,
                            blackBox: { ...formConfig.blackBox, photo2: val }
                        }) }))))),
        activeSection === 'instagram' && (React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 space-y-5" },
            React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800" },
                React.createElement("h4", { className: "font-display font-black text-base text-white flex items-center gap-2" },
                    React.createElement("span", null, "\uD83D\uDCF8"),
                    React.createElement("span", null, "Integrazione Feed Instagram API & Galleria (6 Post)")),
                React.createElement("div", { className: "flex items-center gap-2" },
                    React.createElement("span", { className: `text-[10px] font-bold px-2.5 py-1 rounded-full border ${formConfig.instagram?.accessToken ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/10 text-amber-400 border-amber-500/30'}` }, formConfig.instagram?.accessToken ? '🟢 Token API Configurato' : '🟡 Modalità Feed Standby'))),
            React.createElement("div", { className: "bg-[#171A24] border border-zinc-700/80 rounded-2xl p-4 space-y-3" },
                React.createElement("div", { className: "flex items-start justify-between gap-3" },
                    React.createElement("div", null,
                        React.createElement("h5", { className: "text-xs font-bold text-white flex items-center gap-1.5" },
                            React.createElement("span", null, "\u26A1"),
                            React.createElement("span", null, "Sincronizzazione Live tramite Instagram Graph API (Meta)")),
                        React.createElement("p", { className: "text-[11px] text-zinc-400 mt-0.5 leading-relaxed" },
                            "Collega l'Access Token dell'API Meta / Instagram Graph API per scaricare automaticamente gli ultimi 6 post del profilo ",
                            React.createElement("span", { className: "text-white font-bold" }, formConfig.instagram?.handle || '@nip.burger'),
                            " con foto in alta risoluzione, didascalie e permalink diretti."))),
                React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-3 pt-1" },
                    React.createElement("div", { className: "md:col-span-2" },
                        React.createElement("label", { className: "block text-[10px] font-bold uppercase tracking-wider text-zinc-300 mb-1" }, "User Access Token (Instagram Graph API / Basic Display)"),
                        React.createElement("div", { className: "relative" },
                            React.createElement("input", { type: showToken ? "text" : "password", placeholder: "Incolla il token generato su Meta for Developers (es. IGQ... o EAA...)", value: formConfig.instagram?.accessToken || '', onChange: (e) => setFormConfig({
                                    ...formConfig,
                                    instagram: { ...formConfig.instagram, accessToken: e.target.value }
                                }), className: "w-full bg-[#10121A] border border-zinc-700 rounded-xl p-2.5 pr-20 text-white text-xs font-mono outline-none focus:border-[#ffee00]" }),
                            React.createElement("button", { type: "button", onClick: () => setShowToken(!showToken), className: "absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-400 hover:text-white px-2 py-1 rounded bg-zinc-800" }, showToken ? 'Nascondi' : 'Mostra')),
                        formConfig.instagram?.lastSync && (React.createElement("p", { className: "text-[10px] text-zinc-500 mt-1" },
                            "Ultima sincronizzazione avvenuta: ",
                            React.createElement("span", { className: "text-zinc-300 font-mono" }, new Date(formConfig.instagram.lastSync).toLocaleString('it-IT'))))),
                    React.createElement("div", { className: "flex flex-col justify-end gap-2" },
                        React.createElement("button", { type: "button", onClick: handleSyncInstagram, disabled: syncStatus === 'syncing', className: "w-full bg-gradient-to-r from-purple-600 via-rose-600 to-amber-500 hover:opacity-90 disabled:opacity-50 text-white font-display font-bold text-xs py-2.5 px-3 rounded-xl shadow flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95" }, syncStatus === 'syncing' ? (React.createElement(React.Fragment, null,
                            React.createElement("span", { className: "w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" }),
                            React.createElement("span", null, "Sincronizzazione in corso..."))) : (React.createElement(React.Fragment, null,
                            React.createElement("span", null, "\uD83D\uDD04"),
                            React.createElement("span", null, "Sincronizza Post Live API")))),
                        React.createElement("button", { type: "button", onClick: handleResetToDefaultInstagramPosts, className: "w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-bold py-1.5 px-2.5 rounded-lg border border-zinc-700 text-center transition-colors cursor-pointer" }, "Ripristina Post Ufficiali Nip"))),
                syncStatus === 'success' && (React.createElement("div", { className: "p-2.5 bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2" },
                    React.createElement("span", null, "\u2713"),
                    React.createElement("span", null, syncMessage))),
                syncStatus === 'error' && (React.createElement("div", { className: "p-2.5 bg-rose-950/70 border border-rose-500/40 text-rose-300 rounded-xl text-xs font-bold flex items-center gap-2" },
                    React.createElement(NipIcon, { name: "danger", className: "w-4 h-4 shrink-0" }),
                    React.createElement("span", null, syncMessage)))),
            React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs" },
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Handle Instagram"),
                    React.createElement("input", { type: "text", value: formConfig.instagram?.handle || '@nip.burger', onChange: (e) => setFormConfig({
                            ...formConfig,
                            instagram: { ...formConfig.instagram, handle: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Link Profilo"),
                    React.createElement("input", { type: "url", value: formConfig.instagram?.link || 'https://instagram.com/nip.burger', onChange: (e) => setFormConfig({
                            ...formConfig,
                            instagram: { ...formConfig.instagram, link: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Testo Bottone (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.instagram?.buttonText || 'Segui su Instagram', onChange: (e) => setFormConfig({
                            ...formConfig,
                            instagram: { ...formConfig.instagram, buttonText: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Testo Bottone (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "es. Follow on Instagram", value: formConfig.instagram?.buttonTextEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            instagram: { ...formConfig.instagram, buttonTextEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" }))),
            React.createElement("div", { className: "pt-2" },
                React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-1" },
                    React.createElement("label", { className: "text-[11px] font-bold text-zinc-400 uppercase tracking-wider block" }, "I 6 Post Quadrati Attivi nella Galleria:"),
                    React.createElement("span", { className: "text-[11px] text-zinc-500" }, "Incolla il link del post/reel Instagram per importare automaticamente foto/video e didascalia")),
                React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" }, (formConfig.instagram?.posts || []).map((post, idx) => {
                    const isResolving = resolvingIdx === idx;
                    const fb = slotFeedback[idx];
                    const postIsVideo = isVideoMedia(post.image, post.media_type);
                    return (React.createElement("div", { key: post.id || idx, className: "bg-[#181C26] p-3.5 rounded-2xl border border-zinc-800 space-y-2.5 flex flex-col" },
                        React.createElement("div", { className: "flex items-center justify-between text-[11px] text-zinc-400 font-bold" },
                            React.createElement("span", null,
                                "Post #",
                                idx + 1),
                            React.createElement("div", { className: "flex items-center gap-2" },
                                post.permalink && (React.createElement("a", { href: sanitizeExternalUrl(post.permalink), target: "_blank", rel: "noopener noreferrer", className: "text-amber-400 hover:underline text-[10px]" }, "Apri su IG \u2197")),
                                post.image && !postIsVideo && (React.createElement("img", { src: post.image, alt: "", className: "w-7 h-7 rounded-lg object-cover border border-zinc-700" })),
                                postIsVideo && (React.createElement("span", { className: "text-[9px] bg-[#ffee00]/15 text-[#ffee00] border border-[#ffee00]/40 px-1.5 py-0.5 rounded font-black" }, "VIDEO")))),
                        React.createElement("div", null,
                            React.createElement("label", { className: "text-[10px] text-[#ffee00] block mb-1 font-bold" }, "Link Post / Reel Instagram (Importa foto/video & didascalia)"),
                            React.createElement("div", { className: "flex gap-1.5" },
                                React.createElement("input", { type: "url", placeholder: "Incolla link https://www.instagram.com/p/...", value: post.permalink || '', onChange: (e) => {
                                        const val = e.target.value;
                                        const newPosts = [...(formConfig.instagram?.posts || [])];
                                        newPosts[idx] = { ...newPosts[idx], permalink: val };
                                        setFormConfig({
                                            ...formConfig,
                                            instagram: { ...formConfig.instagram, posts: newPosts }
                                        });
                                    }, onPaste: (e) => {
                                        const pasted = e.clipboardData?.getData('text') || '';
                                        if (/instagram\.com\/(?:[A-Za-z0-9_.-]+\/)?(p|reel|reels|tv)\/[A-Za-z0-9_-]+/i.test(pasted)) {
                                            setTimeout(() => handleResolveInstagramLink(idx, pasted), 50);
                                        }
                                    }, className: "flex-1 min-w-0 bg-[#11131C] border border-zinc-700 rounded-xl p-2 text-white text-xs outline-none focus:border-[#ffee00]" }),
                                React.createElement("button", { type: "button", disabled: isResolving || !post.permalink, onClick: () => handleResolveInstagramLink(idx, post.permalink), className: "px-2.5 py-1.5 rounded-xl bg-[#ffee00] hover:bg-[#ffe600] disabled:opacity-40 text-black font-black text-[10px] shrink-0 cursor-pointer transition-all", title: "Importa foto/video e didascalia da questo link" }, isResolving ? '...' : 'Importa')),
                            fb && (React.createElement("p", { className: `text-[10px] mt-1 font-bold leading-snug ${fb.ok ? 'text-emerald-400' : 'text-amber-300'}` },
                                fb.ok ? '✓ ' : React.createElement(NipIcon, { name: "danger", className: "w-3.5 h-3.5 mr-1" }),
                                fb.msg))),
                        React.createElement(CmsImageUploader, { label: `Foto o Video Post #${idx + 1}`, value: post.image || '', defaultValue: INITIAL_SITE_CONFIG.instagram.posts[idx]?.image, token: authToken, compact: true, allowVideo: true, mediaType: post.media_type, onUploaded: (url, detectedType) => applyImageUpdate(prev => {
                                const newPosts = [...(prev.instagram?.posts || [])];
                                newPosts[idx] = { ...newPosts[idx], image: url, media_type: detectedType || 'IMAGE' };
                                return { ...prev, instagram: { ...prev.instagram, posts: newPosts } };
                            }, `Media Post Instagram #${idx + 1} aggiornato!`), onUrlChange: (val) => {
                                const newPosts = [...(formConfig.instagram?.posts || [])];
                                newPosts[idx] = { ...newPosts[idx], image: val, media_type: isVideoMedia(val) ? 'VIDEO' : 'IMAGE' };
                                setFormConfig({
                                    ...formConfig,
                                    instagram: { ...formConfig.instagram, posts: newPosts }
                                });
                            } }),
                        React.createElement("div", null,
                            React.createElement("label", { className: "text-[10px] text-zinc-500 block mb-0.5 font-semibold" }, "Didascalia / Hover"),
                            React.createElement("textarea", { rows: 2, placeholder: "Didascalia...", value: post.caption || '', onChange: (e) => {
                                    const newPosts = [...(formConfig.instagram?.posts || [])];
                                    newPosts[idx] = { ...newPosts[idx], caption: e.target.value };
                                    setFormConfig({
                                        ...formConfig,
                                        instagram: { ...formConfig.instagram, posts: newPosts }
                                    });
                                }, className: "w-full bg-[#11131C] border border-zinc-700 rounded-xl p-2 text-white text-xs outline-none focus:border-[#ffee00]" }))));
                }))))),
        activeSection === 'contacts' && (React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 space-y-4" },
            React.createElement("h4", { className: "font-display font-black text-base text-white flex items-center gap-2 pb-3 border-b border-zinc-800" },
                React.createElement("span", null, "\uD83D\uDCAC"),
                React.createElement("span", null, "Sezione Contatti & Footer")),
            React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 text-xs" },
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Titolo Sezione Contatti (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.contacts.title, onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, title: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Titolo Sezione Contatti (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "es. Hungry? Take a NIP.", value: formConfig.contacts.titleEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, titleEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Sottotitolo (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.contacts.subtitle, onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, subtitle: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Sottotitolo (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "Lascia vuoto per traduzione auto / testo IT", value: formConfig.contacts.subtitleEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, subtitleEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Testo Bottone 1 (IT)"),
                    React.createElement("input", { type: "text", value: formConfig.contacts.btn1Text, onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, btn1Text: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Testo Bottone 1 (EN \u2014 opzionale)"),
                    React.createElement("input", { type: "text", placeholder: "es. Contact Us", value: formConfig.contacts.btn1TextEn || '', onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, btn1TextEn: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Link Bottone 1 (es. mailto:... o tel:...)"),
                    React.createElement("input", { type: "text", value: formConfig.contacts.btn1Link, onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, btn1Link: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Testo Bottone 2 (Bianco)"),
                    React.createElement("input", { type: "text", value: formConfig.contacts.btn2Text, onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, btn2Text: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Link Bottone 2"),
                    React.createElement("input", { type: "text", value: formConfig.contacts.btn2Link, onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, btn2Link: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Email Assistenza / Ufficio"),
                    React.createElement("input", { type: "email", value: formConfig.contacts.email, onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, email: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Telefono Generale (Fallback)"),
                    React.createElement("input", { type: "text", value: formConfig.contacts.phone, onChange: (e) => setFormConfig({
                            ...formConfig,
                            contacts: { ...formConfig.contacts, phone: e.target.value }
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" }))),
            React.createElement("div", { className: "pt-4 mt-4 border-t border-zinc-800 space-y-3" },
                React.createElement("div", null,
                    React.createElement("h5", { className: "font-display font-bold text-sm text-white" }, "Numeri Diretti delle 6 Sedi (Urgenze & Contatto Locale)"),
                    React.createElement("p", { className: "text-[11px] text-zinc-400" }, "Visibili nelle card di \"Dove Trovarci\", nella sezione Contatti e nel tracking ordine per emergenze. Ricorda di cliccare \"Salva Modifiche Sito\" in alto dopo averli modificati.")),
                React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs" }, STORE_LOCATIONS.map(loc => (React.createElement("div", { key: loc.id, className: "bg-[#181C26] border border-zinc-800 rounded-2xl p-3 space-y-1.5" },
                    React.createElement("div", { className: "flex items-center justify-between gap-2" },
                        React.createElement("span", { className: "font-bold text-white truncate" }, loc.name),
                        React.createElement("span", { className: "text-[10px] font-mono text-zinc-500 uppercase" }, loc.id)),
                    React.createElement("p", { className: "text-[10px] text-zinc-400 truncate" }, loc.address),
                    React.createElement("input", { type: "tel", placeholder: "+39 ...", value: formConfig.storePhones?.[loc.id] ?? loc.phone, onChange: (e) => setFormConfig({
                            ...formConfig,
                            storePhones: {
                                ...(formConfig.storePhones || {}),
                                [loc.id]: e.target.value
                            }
                        }), className: "w-full bg-[#11131C] border border-zinc-700 rounded-xl px-2.5 py-2 text-white font-mono text-xs outline-none focus:border-[#ffee00]" })))))),
            React.createElement("div", { className: "pt-4 mt-4 border-t border-zinc-800 space-y-3" },
                React.createElement("div", { className: "flex items-center justify-between" },
                    React.createElement("div", null,
                        React.createElement("h5", { className: "font-display font-bold text-sm text-white" },
                            "Messaggi Ricevuti dai Clienti (",
                            contactMessages.length,
                            ")"),
                        React.createElement("p", { className: "text-[11px] text-zinc-400" }, "Richieste inviate dal pulsante \"Contattaci\" sul sito pubblico.")),
                    React.createElement("button", { type: "button", onClick: loadContactMessages, className: "px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold border border-zinc-700 cursor-pointer" }, loadingContacts ? 'Caricamento...' : 'Aggiorna')),
                contactMessages.length === 0 ? (React.createElement("div", { className: "bg-[#181C26] border border-zinc-800 rounded-2xl p-4 text-center text-xs text-zinc-500" }, "Nessun messaggio ricevuto al momento.")) : (React.createElement("div", { className: "space-y-2.5 max-h-80 overflow-y-auto pr-1" }, contactMessages.map(msg => (React.createElement("div", { key: msg.id, className: "bg-[#181C26] border border-zinc-800 rounded-2xl p-3.5 text-xs space-y-1.5" },
                    React.createElement("div", { className: "flex items-center justify-between gap-2" },
                        React.createElement("span", { className: "font-bold text-white" },
                            msg.firstName,
                            " ",
                            msg.lastName),
                        React.createElement("span", { className: "text-[10px] font-mono text-zinc-500" }, msg.createdAt)),
                    React.createElement("a", { href: `mailto:${msg.email}`, className: "text-[#ffee00] hover:underline font-mono text-[11px] block" }, msg.email),
                    React.createElement("p", { className: "text-zinc-300 leading-relaxed pt-1 whitespace-pre-line" }, msg.message))))))))),
        activeSection === 'brand' && (React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 space-y-4" },
            React.createElement("h4", { className: "font-display font-black text-base text-white flex items-center gap-2 pb-3 border-b border-zinc-800" },
                React.createElement("span", null, "\uD83C\uDFF7\uFE0F"),
                React.createElement("span", null, "Identit\u00E0 Brand & Logo")),
            React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 text-xs" },
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Nome Attivit\u00E0 / Brand"),
                    React.createElement("input", { type: "text", value: formConfig.brandName, onChange: (e) => setFormConfig({
                            ...formConfig,
                            brandName: e.target.value
                        }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                React.createElement(CmsImageUploader, { label: "Logo Brand (PNG trasparente, SVG o JPG)", hint: "Visualizzato nella barra superiore e nel footer del sito.", value: formConfig.logoUrl, defaultValue: INITIAL_SITE_CONFIG.logoUrl, token: authToken, aspectClass: "h-32", imageFitClass: "object-contain p-3", previewBg: "bg-black", onUploaded: (url) => applyImageUpdate(prev => ({
                        ...prev,
                        logoUrl: url
                    }), 'Logo del sito aggiornato con successo!'), onUrlChange: (val) => setFormConfig({
                        ...formConfig,
                        logoUrl: val
                    }) })))),
        activeSection === 'advent' && (() => {
            const adv = normalizeClientAdventConfig(formConfig.adventCalendar);
            const dayObj = adv.offers.find(o => o.day === editingAdventDay) || adv.offers[0];
            const updateAdventDayField = (field, val) => {
                const nextOffers = adv.offers.map(o => (o.day === dayObj.day ? { ...o, [field]: val } : o));
                setFormConfig({
                    ...formConfig,
                    adventCalendar: { ...adv, offers: nextOffers }
                });
            };
            return (React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 space-y-5 text-xs" },
                React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800" },
                    React.createElement("div", { className: "flex items-center gap-3" },
                        React.createElement("img", { src: "/images/icons/avvento.png", alt: "", className: "w-10 h-10 rounded-xl object-cover border border-[#ffee00]/70 shrink-0" }),
                        React.createElement("div", null,
                            React.createElement("h4", { className: "font-display font-black text-base text-white" }, "Calendario dell'Avvento (1 \u2013 25 Dicembre)"),
                            React.createElement("p", { className: "text-[11px] text-zinc-400" }, "Personalizza le 25 offerte giornaliere e i codici sconto verificati sull'ora server in cassa. Ricorda di salvare in alto."))),
                    React.createElement("button", { type: "button", onClick: () => setFormConfig({
                            ...formConfig,
                            adventCalendar: { ...adv, enabled: !adv.enabled }
                        }), className: `px-4 py-2 rounded-xl font-black text-xs border cursor-pointer transition-all ${adv.enabled
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-400'}` }, adv.enabled ? '✓ Sezione Attiva sul Sito' : '✕ Sezione Nascosta')),
                React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3" },
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Eyebrow / Pillola (IT)"),
                        React.createElement("input", { type: "text", value: adv.eyebrow, onChange: (e) => setFormConfig({ ...formConfig, adventCalendar: { ...adv, eyebrow: e.target.value } }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Eyebrow / Pillola (EN \u2014 opzionale)"),
                        React.createElement("input", { type: "text", placeholder: "Lascia vuoto per traduzione auto / testo IT", value: adv.eyebrowEn || '', onChange: (e) => setFormConfig({ ...formConfig, adventCalendar: { ...adv, eyebrowEn: e.target.value } }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Titolo Sezione (IT)"),
                        React.createElement("input", { type: "text", value: adv.title, onChange: (e) => setFormConfig({ ...formConfig, adventCalendar: { ...adv, title: e.target.value } }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Titolo Sezione (EN \u2014 opzionale)"),
                        React.createElement("input", { type: "text", placeholder: "Lascia vuoto per traduzione auto / testo IT", value: adv.titleEn || '', onChange: (e) => setFormConfig({ ...formConfig, adventCalendar: { ...adv, titleEn: e.target.value } }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" })),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Sottotitolo (IT)"),
                        React.createElement("input", { type: "text", value: adv.subtitle, onChange: (e) => setFormConfig({ ...formConfig, adventCalendar: { ...adv, subtitle: e.target.value } }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white outline-none focus:border-[#ffee00]" })),
                    React.createElement("div", null,
                        React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Sottotitolo (EN \u2014 opzionale)"),
                        React.createElement("input", { type: "text", placeholder: "Lascia vuoto per traduzione auto / testo IT", value: adv.subtitleEn || '', onChange: (e) => setFormConfig({ ...formConfig, adventCalendar: { ...adv, subtitleEn: e.target.value } }), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" }))),
                React.createElement("div", null,
                    React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 uppercase mb-2" }, "Seleziona Giorno da Modificare (1 \u2013 25 Dic):"),
                    React.createElement("div", { className: "grid grid-cols-5 sm:grid-cols-9 lg:grid-cols-13 gap-1.5" }, adv.offers.map(o => (React.createElement("button", { key: o.day, type: "button", onClick: () => setEditingAdventDay(o.day), className: `py-2 rounded-xl font-mono font-black text-xs border cursor-pointer transition-all ${editingAdventDay === o.day
                            ? 'bg-[#ffee00] text-black border-[#ffee00]'
                            : 'bg-[#181C26] text-zinc-300 border-zinc-800 hover:border-zinc-600'}` }, String(o.day).padStart(2, '0')))))),
                React.createElement("div", { className: "bg-[#181C26] border border-zinc-800 rounded-2xl p-4 space-y-3" },
                    React.createElement("div", { className: "flex items-center justify-between" },
                        React.createElement("span", { className: "font-display font-black text-sm text-[#ffee00]" },
                            "Casella #",
                            String(dayObj.day).padStart(2, '0'),
                            " \u2014 ",
                            dayObj.day,
                            " Dicembre"),
                        React.createElement("span", { className: "text-[11px] font-bold text-emerald-400" }, "Attivazione automatica in 1 clic (senza codice)")),
                    React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" },
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Titolo Offerta (IT)"),
                            React.createElement("input", { type: "text", value: dayObj.title, onChange: (e) => updateAdventDayField('title', e.target.value), className: "w-full bg-[#12141F] border border-zinc-700 rounded-xl p-2 text-white outline-none focus:border-[#ffee00]" })),
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Titolo Offerta (EN)"),
                            React.createElement("input", { type: "text", value: dayObj.titleEn || '', onChange: (e) => updateAdventDayField('titleEn', e.target.value), className: "w-full bg-[#12141F] border border-zinc-700 rounded-xl p-2 text-white outline-none focus:border-[#ffee00]" })),
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Tipo Sconto"),
                            React.createElement("select", { value: dayObj.discountType, onChange: (e) => updateAdventDayField('discountType', e.target.value), className: "w-full bg-[#12141F] border border-zinc-700 rounded-xl p-2 text-white outline-none focus:border-[#ffee00]" },
                                React.createElement("option", { value: "fixed_item_price" }, "Prezzo Fisso Prodotto (\u20AC)"),
                                React.createElement("option", { value: "free_item_with_req" }, "Prodotto Omaggio (con condizione)"),
                                React.createElement("option", { value: "combo_all_fixed_price" }, "Tutti i Men\u00F9 a Prezzo Fisso (\u20AC)"),
                                React.createElement("option", { value: "percent" }, "Percentuale (%)"),
                                React.createElement("option", { value: "fixed" }, "Sconto Fisso (\u20AC)"),
                                React.createElement("option", { value: "free_delivery" }, "Consegna Rider Gratis"))),
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, dayObj.discountType === 'percent'
                                ? 'Valore (%)'
                                : (dayObj.discountType === 'fixed'
                                    ? 'Sconto (€)'
                                    : (dayObj.discountType === 'fixed_item_price' || dayObj.discountType === 'combo_all_fixed_price')
                                        ? 'Prezzo Promo Target (€)'
                                        : 'Valore')),
                            React.createElement("input", { type: "number", min: "0", step: "0.5", disabled: dayObj.discountType === 'free_delivery' || dayObj.discountType === 'free_item_with_req', value: dayObj.discountType === 'fixed_item_price' || dayObj.discountType === 'combo_all_fixed_price' ? (dayObj.targetPrice ?? dayObj.discountValue) : dayObj.discountValue, onChange: (e) => {
                                    const v = parseFloat(e.target.value) || 0;
                                    const nextOffers = adv.offers.map(o => (o.day === dayObj.day ? { ...o, discountValue: v, targetPrice: v } : o));
                                    setFormConfig({ ...formConfig, adventCalendar: { ...adv, offers: nextOffers } });
                                }, className: "w-full bg-[#12141F] border border-zinc-700 rounded-xl p-2 font-mono text-white outline-none focus:border-[#ffee00] disabled:opacity-50" })),
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Fascia Oraria Valida"),
                            React.createElement("select", { value: dayObj.timeWindow || 'all', onChange: (e) => updateAdventDayField('timeWindow', e.target.value), className: "w-full bg-[#12141F] border border-zinc-700 rounded-xl p-2 text-white outline-none focus:border-[#ffee00]" },
                                React.createElement("option", { value: "all" }, "Tutto il giorno"),
                                React.createElement("option", { value: "lunch" }, "Solo a Pranzo (fino 16:00)"),
                                React.createElement("option", { value: "evening" }, "Solo la Sera (dalle 18:00)")))),
                    React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3" },
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Descrizione (IT)"),
                            React.createElement("input", { type: "text", value: dayObj.description, onChange: (e) => updateAdventDayField('description', e.target.value), className: "w-full bg-[#12141F] border border-zinc-700 rounded-xl p-2 text-white outline-none focus:border-[#ffee00]" })),
                        React.createElement("div", null,
                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-400 mb-1" }, "Descrizione (EN \u2014 opzionale)"),
                            React.createElement("input", { type: "text", placeholder: "Lascia vuoto per mostrare la descrizione IT", value: dayObj.descriptionEn || '', onChange: (e) => updateAdventDayField('descriptionEn', e.target.value), className: "w-full bg-[#12141F] border border-zinc-700 rounded-xl p-2 text-white placeholder-zinc-500 outline-none focus:border-[#ffee00]" }))))));
        })()));
}
// =========================================================
// PANNELLO DI GESTIONE MULTI-SEDE & KDS (STAFF & SUPERADMIN)
// =========================================================
function ManagementDashboardView({ session, orders, kdsSyncStatus = { ok: true, lastAt: null }, nowTick = Date.now(), onUpdateOrderStatus, onRefundOrder, products, storeAvailability, onToggleStoreProductAvailability, onSaveProduct, onDeleteProduct, onResetMenu, siteConfig, onSaveSiteConfig, onResetSiteConfig, soundEnabled, onToggleSound, onLogout, onSwitchToClient }) {
    const isSuperadmin = session.role === 'superadmin';
    const [activeTab, setActiveTab] = React.useState('kds'); // 'kds' | 'reports' | 'availability' | 'menu_editor' | 'cms_structural'
    const [superadminStoreFilter, setSuperadminStoreFilter] = React.useState('all');
    const [kdsMobileFilter, setKdsMobileFilter] = React.useState('all'); // 'all' | 'ricevuto' | 'in_preparazione' | 'pronto'
    const [kdsTimingFilter, setKdsTimingFilter] = React.useState('all'); // 'all' | 'now' | 'scheduled'
    // Protezione ruolo: il cassiere/staff vede solo Ordini Cucina, Totali di Oggi e Prodotti Esauriti della propria sede
    React.useEffect(() => {
        if (!isSuperadmin && !['kds', 'daily_totals', 'availability'].includes(activeTab)) {
            setActiveTab('kds');
        }
    }, [isSuperadmin, activeTab]);
    const handleTestChime = () => {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
            osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.4);
            if (navigator.vibrate)
                navigator.vibrate([100, 50, 100]);
        }
        catch (e) {
            console.log('Audio test error', e);
        }
    };
    // Determina la sede attiva per filtrare gli ordini
    const effectiveStoreFilter = isSuperadmin ? superadminStoreFilter : session.storeId;
    // Ordini visibili in base alla sede
    const visibleOrders = React.useMemo(() => {
        if (effectiveStoreFilter === 'all') {
            return orders;
        }
        return orders.filter(o => o.storeId === effectiveStoreFilter);
    }, [orders, effectiveStoreFilter]);
    // Ordinamento intelligente Cucina KDS:
    // 1) Immediati prima (FIFO cronologico per preparazione immediata)
    // 2) Prenotazioni ordinate per fascia oraria crescente (es. 12:00, 12:15, 19:30...)
    const getSlotStartMin = (slotStr) => {
        const m = String(slotStr || '').match(/^(\d{2}):(\d{2})/);
        return m ? (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : 9999;
    };
    const kdsSortedOrders = React.useMemo(() => {
        const filtered = visibleOrders.filter(o => {
            const isSched = Boolean(o.isScheduled || o.scheduledSlot);
            if (kdsTimingFilter === 'now')
                return !isSched;
            if (kdsTimingFilter === 'scheduled')
                return isSched;
            return true;
        });
        return [...filtered].sort((a, b) => {
            const aSched = Boolean(a.isScheduled || a.scheduledSlot);
            const bSched = Boolean(b.isScheduled || b.scheduledSlot);
            if (aSched !== bSched)
                return aSched ? 1 : -1;
            if (aSched && bSched) {
                const diffSlot = getSlotStartMin(a.scheduledSlot) - getSlotStartMin(b.scheduledSlot);
                if (diffSlot !== 0)
                    return diffSlot;
            }
            return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        });
    }, [visibleOrders, kdsTimingFilter]);
    // Statistiche aggregate
    const totalRevenue = React.useMemo(() => {
        return visibleOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    }, [visibleOrders]);
    const activeOrdersCount = React.useMemo(() => {
        return visibleOrders.filter(o => o.status === 'ricevuto' || o.status === 'in_preparazione').length;
    }, [visibleOrders]);
    const completedOrdersCount = React.useMemo(() => {
        return visibleOrders.filter(o => o.status === 'pronto' || o.status === 'completato').length;
    }, [visibleOrders]);
    // Totali giornalieri della sede (per chiusura cassa semplice del cassiere, esclusi annullati)
    const dailyTotals = React.useMemo(() => {
        const todayKey = new Date().toDateString();
        const todayOrders = visibleOrders.filter(o => {
            if (!o.createdAt)
                return true;
            return new Date(o.createdAt).toDateString() === todayKey;
        });
        const validToday = todayOrders.filter(o => o.status !== 'annullato');
        const cancelledToday = todayOrders.filter(o => o.status === 'annullato');
        const sumTotal = (arr) => arr.reduce((s, o) => s + (o.total || 0), 0);
        const cashOrders = validToday.filter(o => o.paymentMethod === 'cash');
        const posOrders = validToday.filter(o => o.paymentMethod === 'pos_delivery');
        const onlineOrders = validToday.filter(o => !['cash', 'pos_delivery'].includes(o.paymentMethod));
        const refundedToday = todayOrders.filter(o => o.refundStatus === 'REFUNDED' || o.refundStatus === 'PARTIAL_REFUNDED');
        return {
            count: validToday.length,
            cancelledCount: cancelledToday.length,
            refundedTotal: refundedToday.reduce((s, o) => s + (o.refundAmount || 0), 0),
            refundedCount: refundedToday.length,
            total: sumTotal(validToday),
            cashTotal: sumTotal(cashOrders),
            cashCount: cashOrders.length,
            posTotal: sumTotal(posOrders),
            posCount: posOrders.length,
            onlineTotal: sumTotal(onlineOrders),
            onlineCount: onlineOrders.length,
            pickupCount: validToday.filter(o => o.orderType !== 'domicilio').length,
            deliveryCount: validToday.filter(o => o.orderType === 'domicilio').length,
            completedCount: validToday.filter(o => o.status === 'completato').length,
            inProgressCount: validToday.filter(o => o.status !== 'completato').length,
        };
    }, [visibleOrders]);
    // Scheda ordine ultra-semplice e leggibile per cassieri e cucina (niente gergo tecnico)
    const renderKitchenOrderCard = (order, stage) => {
        const isOnlinePaid = !['cash', 'pos_delivery'].includes(order.paymentMethod);
        const totalStr = `€${(order.total || 0).toFixed(2)}`;
        const storeLabel = order.storeName || STORE_LOCATIONS.find(s => s.id === order.storeId)?.name;
        const paymentBanner = order.paymentMethod === 'cash'
            ? (order.orderType === 'asporto'
                ? `💶 INCASSA ALLA CASSA: ${totalStr}`
                : `💵 RIDER INCASSA CONTANTI: ${totalStr}`)
            : (order.paymentMethod === 'pos_delivery'
                ? `📱 RIDER PORTA POS: ${totalStr}`
                : `✅ GIÀ PAGATO ONLINE (${totalStr})`);
        const borderAccent = stage === 'in_preparazione'
            ? 'border-orange-500/60'
            : (stage === 'pronto' ? 'border-emerald-500/60' : 'border-zinc-700/90 hover:border-[#ffee00]/60');
        const createdMs = order.createdAt ? new Date(order.createdAt).getTime() : NaN;
        const ageMin = Number.isFinite(createdMs) ? Math.max(0, Math.floor(((nowTick || Date.now()) - createdMs) / 60000)) : null;
        const isAgingUrgent = (stage === 'ricevuto' || stage === 'in_preparazione') && ageMin !== null && ageMin >= 18;
        const isAgingWarn = (stage === 'ricevuto' || stage === 'in_preparazione') && ageMin !== null && ageMin >= 10 && ageMin < 18;
        return (React.createElement("div", { key: order.id, className: `bg-[#171A24] border-2 ${isAgingUrgent ? 'border-red-500/80 shadow-red-950/30' : borderAccent} rounded-2xl p-4 space-y-3 shadow-lg transition-all` },
            React.createElement("div", { className: "flex items-center justify-between gap-2" },
                React.createElement("div", { className: "flex items-center gap-2 flex-wrap" },
                    React.createElement("span", { className: "font-mono font-black text-base text-white bg-black/50 px-2.5 py-0.5 rounded-lg border border-zinc-700" },
                        "#",
                        order.id),
                    ageMin !== null && (React.createElement("span", { className: `text-[10px] font-mono font-black px-2 py-0.5 rounded-md border ${isAgingUrgent
                            ? 'bg-red-500/25 text-red-300 border-red-500/60 animate-pulse'
                            : isAgingWarn
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                : 'bg-zinc-800/80 text-zinc-300 border-zinc-700'}`, title: "Tempo trascorso dall'arrivo della comanda" },
                        "\u23F1 ",
                        ageMin === 0 ? 'ora' : `da ${ageMin}m`)),
                    isSuperadmin && (React.createElement("span", { className: "text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md font-bold uppercase inline-flex items-center gap-1" },
                        React.createElement(NipIcon, { name: "location", className: "w-3 h-3" }),
                        React.createElement("span", null, storeLabel)))),
                React.createElement("span", { className: `text-[11px] font-black uppercase px-2.5 py-1 rounded-xl shrink-0 inline-flex items-center gap-1 ${order.orderType === 'domicilio'
                        ? 'bg-purple-600/30 text-purple-200 border border-purple-400/40'
                        : 'bg-blue-600/30 text-blue-200 border border-blue-400/40'}` },
                    React.createElement(IconText, { text: order.orderType === 'domicilio' ? '🛵 A DOMICILIO' : '🛍️ AL BANCO', iconClass: "w-3.5 h-3.5" }))),
            order.scheduledSlot && (React.createElement("div", { className: "bg-[#ffee00] text-black px-3 py-2 rounded-xl font-black text-xs flex items-center justify-between shadow-sm" },
                React.createElement("span", null,
                    "\uD83D\uDCC5 ",
                    order.orderType === 'domicilio' ? 'CONSEGNA PRENOTATA' : 'RITIRO PRENOTATO'),
                React.createElement("span", { className: "font-mono text-sm" },
                    "ORE ",
                    order.scheduledSlot))),
            React.createElement("div", { className: "space-y-1" },
                React.createElement("p", { className: "text-sm text-white font-black flex items-center justify-between gap-2 flex-wrap" },
                    React.createElement("span", null,
                        "\uD83D\uDC64 ",
                        order.customerName),
                    order.customerPhone && (React.createElement("span", { className: "text-xs font-mono text-zinc-300 font-semibold" },
                        "\uD83D\uDCDE ",
                        order.customerPhone))),
                order.address && (React.createElement("div", { className: "text-xs text-amber-200 font-semibold bg-amber-950/50 p-2 rounded-xl border border-amber-500/30 flex items-start gap-1.5" },
                    React.createElement("span", null, "\uD83C\uDFE0"),
                    React.createElement("span", { className: "leading-snug" }, order.address)))),
            React.createElement("div", { className: `text-xs font-black px-3 py-2 rounded-xl border text-center flex items-center justify-center gap-1 flex-wrap ${isOnlinePaid
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : (order.paymentMethod === 'pos_delivery'
                        ? 'bg-purple-500/15 text-purple-200 border-purple-500/40'
                        : 'bg-amber-500/20 text-amber-200 border-amber-400/50')}` },
                React.createElement(IconText, { text: paymentBanner, iconClass: "w-3.5 h-3.5" }),
                Number(order.discount || 0) > 0 && (React.createElement("span", { className: "ml-1 text-[10px] font-mono bg-black/35 px-2 py-0.5 rounded-full text-emerald-300" },
                    "Sconto -\u20AC",
                    Number(order.discount).toFixed(2)))),
            React.createElement("div", { className: "bg-[#0F1219] p-3 rounded-xl border border-zinc-800 space-y-2" }, order.items.map((it, idx) => (React.createElement("div", { key: idx, className: "pb-1.5 last:pb-0 border-b border-zinc-800/70 last:border-0" },
                React.createElement("div", { className: "text-sm font-black text-white" },
                    it.quantity,
                    "\u00D7 ",
                    it.name,
                    it.size && React.createElement("span", { className: "text-xs text-zinc-300 font-bold ml-1.5" },
                        "(",
                        it.size,
                        ")")),
                it.friesOption && React.createElement("div", { className: "text-xs text-amber-300 font-semibold" },
                    "\uD83C\uDF5F Patatine: ",
                    it.friesOption),
                it.drinkOption && React.createElement("div", { className: "text-xs text-amber-300 font-semibold" },
                    "\uD83E\uDD64 Bibita: ",
                    it.drinkOption),
                it.dietOption && it.dietOption !== 'Classico' && (React.createElement("div", { className: "text-xs text-sky-300 font-black uppercase" },
                    "\uD83C\uDF3E ",
                    it.dietOption)),
                it.extras?.length > 0 && React.createElement("div", { className: "text-xs text-emerald-300 font-bold" },
                    "+ Aggiungi: ",
                    it.extras.join(', ')),
                it.removed?.length > 0 && React.createElement("div", { className: "text-xs text-red-400 font-black" },
                    "\u2715 SENZA: ",
                    it.removed.join(', ')),
                it.notes && React.createElement("div", { className: "text-xs text-[#ffee00] font-bold mt-0.5" },
                    "\uD83D\uDCDD Nota: \"",
                    it.notes,
                    "\""))))),
            React.createElement("div", { className: "space-y-2 pt-1" },
                stage === 'ricevuto' && (React.createElement(React.Fragment, null,
                    React.createElement("button", { type: "button", onClick: () => onUpdateOrderStatus(order.id, 'in_preparazione'), className: "w-full bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-sm py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg active:scale-95" }, "\uD83D\uDD25 INIZIA A PREPARARE \u2192"),
                    React.createElement("button", { type: "button", onClick: () => {
                            const confirmMsg = isOnlinePaid
                                ? `Vuoi davvero annullare l'ordine #${order.id} di ${order.customerName}?\n\nL'ordine è già stato pagato online: annullandolo partirà il rimborso automatico di ${totalStr}.`
                                : `Vuoi davvero annullare l'ordine #${order.id} di ${order.customerName}?`;
                            if (window.confirm(confirmMsg)) {
                                if (isOnlinePaid && onRefundOrder) {
                                    onRefundOrder(order.id, null, 'Annullato da cassa/cucina');
                                }
                                else {
                                    onUpdateOrderStatus(order.id, 'annullato');
                                }
                            }
                        }, className: "w-full bg-red-950/50 hover:bg-red-900/70 text-red-200 border border-red-500/40 font-bold text-xs py-2 rounded-xl transition-all cursor-pointer" }, isOnlinePaid ? '✕ Annulla & Rimborsa' : '✕ Annulla ordine'))),
                stage === 'in_preparazione' && (React.createElement(React.Fragment, null,
                    React.createElement("button", { type: "button", onClick: () => onUpdateOrderStatus(order.id, 'pronto'), className: "w-full bg-emerald-400 hover:bg-emerald-300 text-black font-display font-black text-sm py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg active:scale-95" }, "\u2705 \u00C8 PRONTO! \u2192"),
                    React.createElement("button", { type: "button", onClick: () => onUpdateOrderStatus(order.id, 'ricevuto'), className: "w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-600 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer" }, "\u21A9 Torna indietro a \"Nuovi\""))),
                stage === 'pronto' && (React.createElement(React.Fragment, null,
                    React.createElement("button", { type: "button", onClick: () => onUpdateOrderStatus(order.id, 'completato'), className: "w-full bg-blue-500 hover:bg-blue-400 text-white font-display font-black text-sm py-3.5 rounded-2xl transition-all cursor-pointer shadow-lg active:scale-95 flex items-center justify-center gap-1.5" },
                        React.createElement(IconText, { text: order.orderType === 'domicilio' ? '🛵 AFFIDATO AL RIDER ✓' : '🤝 CONSEGNATO AL CLIENTE ✓', iconClass: "w-4 h-4" })),
                    React.createElement("button", { type: "button", onClick: () => onUpdateOrderStatus(order.id, 'in_preparazione'), className: "w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-600 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer" }, "\u21A9 Torna indietro a \"In Cucina\""))))));
    };
    return (React.createElement("div", { className: "min-h-screen bg-[#090A0F] text-zinc-100 flex flex-col font-sans" },
        React.createElement("header", { className: "bg-[#11131A] border-b border-zinc-800/80 sticky top-0 z-30 px-4 sm:px-6 py-3.5" },
            React.createElement("div", { className: "max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3" },
                React.createElement("div", { className: "flex items-center gap-3" },
                    React.createElement("img", { src: siteConfig?.logoUrl || "/logo.png", alt: "Nip Burger", className: "h-9 w-auto object-contain drop-shadow" }),
                    React.createElement("div", { className: "h-6 w-px bg-zinc-800 hidden sm:block" }),
                    React.createElement("div", null,
                        React.createElement("div", { className: "flex items-center gap-2" },
                            React.createElement("span", { className: `text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${isSuperadmin
                                    ? 'bg-amber-400 text-black shadow-sm'
                                    : 'bg-emerald-500 text-black shadow-sm'}` },
                                React.createElement("span", null, "\u25CF"),
                                React.createElement("span", { className: "inline-flex items-center gap-1.5" }, isSuperadmin
                                    ? React.createElement(React.Fragment, null,
                                        React.createElement(NipIcon, { name: "admin", className: "w-3.5 h-3.5" }),
                                        React.createElement("span", null, "SUPERADMIN"))
                                    : React.createElement(React.Fragment, null,
                                        React.createElement(NipIcon, { name: "staff", className: "w-3.5 h-3.5" }),
                                        React.createElement("span", null, "CASSA & CUCINA")))),
                            React.createElement("span", { className: "text-zinc-400 text-xs font-bold" }, isSuperadmin ? 'Direzione Generale' : `Sede di ${session.storeName}`)))),
                React.createElement("div", { className: "flex items-center gap-2" }, isSuperadmin ? (React.createElement("div", { className: "flex items-center gap-2 bg-[#171A24] p-1 rounded-2xl border border-zinc-700/80 text-xs" },
                    React.createElement("span", { className: "text-zinc-400 text-[11px] font-bold pl-2 flex items-center gap-1" },
                        React.createElement("span", null, "Filtro Bottega:")),
                    React.createElement("select", { value: superadminStoreFilter, onChange: (e) => setSuperadminStoreFilter(e.target.value), className: "bg-black text-amber-300 font-bold text-xs rounded-xl px-3 py-1.5 border border-zinc-700 outline-none cursor-pointer" },
                        React.createElement("option", { value: "all" }, "\uD83C\uDF10 Tutte le 6 Sedi (Vista Globale)"),
                        STORE_LOCATIONS.map(s => (React.createElement("option", { key: s.id, value: s.id },
                            "\uD83D\uDCCD ",
                            s.name,
                            " (",
                            s.priceLabel,
                            ")")))))) : (React.createElement("div", { className: "bg-[#171A24] px-3.5 py-1.5 rounded-xl border border-zinc-700/80 text-xs flex items-center gap-2" },
                    React.createElement(NipIcon, { name: "location", className: "w-4 h-4" }),
                    React.createElement("span", { className: "font-bold text-white" }, session.storeName),
                    React.createElement("span", { className: "text-[10px] text-zinc-400 font-medium" }, "Solo questa sede")))),
                React.createElement("div", { className: "flex items-center gap-2 flex-wrap justify-end" },
                    React.createElement("div", { title: kdsSyncStatus?.ok === false ? 'Sincronizzazione interrotta, tentativo automatico in corso' : 'Connessione cucina attiva (sync ogni 4s)', className: `px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 ${kdsSyncStatus?.ok === false
                            ? 'bg-red-950/70 border-red-500/60 text-red-300 animate-pulse'
                            : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'}` },
                        React.createElement("span", { className: `w-2 h-2 rounded-full ${kdsSyncStatus?.ok === false ? 'bg-red-500' : 'bg-emerald-400 animate-pulse'}` }),
                        React.createElement("span", { className: "whitespace-nowrap" }, kdsSyncStatus?.ok === false
                            ? 'Connessione persa'
                            : (kdsSyncStatus?.lastAt
                                ? `Live · ${new Date(kdsSyncStatus.lastAt).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
                                : 'Live Sync'))),
                    React.createElement("button", { type: "button", onClick: onToggleSound, className: "p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs border border-zinc-700 cursor-pointer", title: soundEnabled ? "Notifiche audio attive" : "Notifiche audio mute" }, soundEnabled ? '🔔' : '🔕'),
                    React.createElement("button", { type: "button", onClick: onSwitchToClient, className: "px-3.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold border border-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer", title: "Torna all'App Cliente" },
                        React.createElement("span", null, "\uD83C\uDFEA"),
                        React.createElement("span", null, "Sito Cliente")),
                    React.createElement("button", { type: "button", onClick: onLogout, className: "px-3.5 py-1.5 rounded-xl bg-red-950/70 hover:bg-red-900 text-red-200 text-xs font-bold border border-red-500/40 transition-colors flex items-center gap-1.5 cursor-pointer", title: "Disconnetti sessione" },
                        React.createElement("span", null, "\uD83D\uDEAA"),
                        React.createElement("span", null, "Esci"))))),
        React.createElement("div", { className: "bg-[#0E1017] border-b border-zinc-800/80 px-4 sm:px-6" },
            React.createElement("div", { className: "max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto py-2.5 custom-scrollbar" },
                React.createElement("button", { type: "button", onClick: () => setActiveTab('kds'), className: `px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${activeTab === 'kds'
                        ? 'bg-[#ffee00] text-black font-black shadow-md'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'}` },
                    React.createElement("span", null, "\uD83C\uDF54"),
                    React.createElement("span", null, isSuperadmin ? 'Schermo Cucina (KDS)' : 'Ordini da Fare'),
                    React.createElement("span", { className: `text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${activeTab === 'kds' ? 'bg-black text-[#ffee00]' : 'bg-zinc-800 text-zinc-300'}` }, visibleOrders.filter(o => o.status !== 'completato').length)),
                isSuperadmin && (React.createElement("button", { type: "button", onClick: () => setActiveTab('reports'), className: `px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${activeTab === 'reports'
                        ? 'bg-[#ffee00] text-black font-black shadow-md'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'}` },
                    React.createElement("span", null, "\uD83D\uDCCA"),
                    React.createElement("span", null, "Report & Storico Sedi"),
                    React.createElement("span", { className: `text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${activeTab === 'reports' ? 'bg-black text-[#ffee00]' : 'bg-zinc-800 text-zinc-300'}` },
                        "\u20AC",
                        totalRevenue.toFixed(2)))),
                !isSuperadmin && (React.createElement("button", { type: "button", onClick: () => setActiveTab('daily_totals'), className: `px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${activeTab === 'daily_totals'
                        ? 'bg-[#ffee00] text-black font-black shadow-md'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'}` },
                    React.createElement("span", null, "\uD83D\uDCB6"),
                    React.createElement("span", null, "Totali di Oggi"),
                    React.createElement("span", { className: `text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${activeTab === 'daily_totals' ? 'bg-black text-[#ffee00]' : 'bg-zinc-800 text-zinc-300'}` },
                        "\u20AC",
                        dailyTotals.total.toFixed(2)))),
                React.createElement("button", { type: "button", onClick: () => setActiveTab('availability'), className: `px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${activeTab === 'availability'
                        ? 'bg-[#ffee00] text-black font-black shadow-md'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'}` },
                    React.createElement("span", null, isSuperadmin ? '⚡' : '🚫'),
                    React.createElement("span", null, isSuperadmin ? 'Disponibilità Sedi' : 'Prodotti Esauriti')),
                isSuperadmin && (React.createElement("button", { type: "button", onClick: () => setActiveTab('menu_editor'), className: `px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${activeTab === 'menu_editor'
                        ? 'bg-[#ffee00] text-black font-black shadow-md'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'}` },
                    React.createElement("span", null, "\uD83C\uDF54"),
                    React.createElement("span", null, "Gestione Men\u00F9 & Smash"))),
                isSuperadmin && (React.createElement("button", { type: "button", onClick: () => setActiveTab('cms_structural'), className: `px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${activeTab === 'cms_structural'
                        ? 'bg-[#ffee00] text-black font-black shadow-md'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'}` },
                    React.createElement("span", null, "\uD83D\uDEE0\uFE0F"),
                    React.createElement("span", null, "Modifiche Strutturali & Media"))))),
        React.createElement("main", { className: "flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6" },
            activeTab === 'kds' && (React.createElement("div", { className: "space-y-4" },
                React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-800 gap-3" },
                    React.createElement("div", null,
                        React.createElement("h3", { className: "font-display font-black text-xl sm:text-2xl text-white" }, isSuperadmin
                            ? `Cucina · ${superadminStoreFilter === 'all' ? 'Tutte le Sedi' : STORE_LOCATIONS.find(s => s.id === superadminStoreFilter)?.name}`
                            : `Ordini di ${session.storeName}`),
                        React.createElement("p", { className: "text-zinc-400 text-xs sm:text-sm" }, "Tocca il pulsante grande sotto ogni ordine per farlo avanzare passo dopo passo.")),
                    React.createElement("div", { className: "flex items-center gap-2.5" },
                        React.createElement("button", { type: "button", onClick: handleTestChime, className: "flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-amber-300 text-xs font-bold rounded-xl border border-amber-500/30 transition-all cursor-pointer active:scale-95" },
                            React.createElement("span", null, "\uD83D\uDD0A"),
                            React.createElement("span", null, "Prova Campanello")))),
                React.createElement("div", { className: "bg-[#171A24] border border-zinc-700/80 rounded-2xl p-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shadow" },
                    React.createElement("div", { className: "flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0" },
                        React.createElement("button", { type: "button", onClick: () => setKdsMobileFilter('all'), className: `flex-1 lg:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${kdsMobileFilter === 'all'
                                ? 'bg-[#ffee00] text-black font-black shadow'
                                : 'bg-zinc-800 text-zinc-300 hover:text-white'}` },
                            "Tutti (",
                            kdsSortedOrders.filter(o => o.status !== 'completato').length,
                            ")"),
                        React.createElement("button", { type: "button", onClick: () => setKdsMobileFilter('ricevuto'), className: `flex-1 lg:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${kdsMobileFilter === 'ricevuto'
                                ? 'bg-amber-400 text-black font-black shadow'
                                : 'bg-zinc-800 text-zinc-300 hover:text-amber-400'}` },
                            "1. Nuovi (",
                            kdsSortedOrders.filter(o => o.status === 'ricevuto').length,
                            ")"),
                        React.createElement("button", { type: "button", onClick: () => setKdsMobileFilter('in_preparazione'), className: `flex-1 lg:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${kdsMobileFilter === 'in_preparazione'
                                ? 'bg-orange-500 text-black font-black shadow'
                                : 'bg-zinc-800 text-zinc-300 hover:text-orange-400'}` },
                            "2. In Cucina (",
                            kdsSortedOrders.filter(o => o.status === 'in_preparazione').length,
                            ")"),
                        React.createElement("button", { type: "button", onClick: () => setKdsMobileFilter('pronto'), className: `flex-1 lg:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${kdsMobileFilter === 'pronto'
                                ? 'bg-emerald-400 text-black font-black shadow'
                                : 'bg-zinc-800 text-zinc-300 hover:text-emerald-400'}` },
                            "3. Pronti (",
                            kdsSortedOrders.filter(o => o.status === 'pronto').length,
                            ")")),
                    React.createElement("div", { className: "flex items-center gap-2 flex-wrap" },
                        React.createElement("button", { type: "button", onClick: () => setKdsTimingFilter('all'), className: `px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${kdsTimingFilter === 'all' ? 'bg-white text-black font-black' : 'bg-zinc-800 text-zinc-300 hover:text-white'}` }, "Tutti gli orari"),
                        React.createElement("button", { type: "button", onClick: () => setKdsTimingFilter('now'), className: `px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${kdsTimingFilter === 'now' ? 'bg-emerald-400 text-black font-black' : 'bg-zinc-800 text-zinc-300 hover:text-white'}` },
                            "\u26A1 Subito (",
                            visibleOrders.filter(o => !(o.isScheduled || o.scheduledSlot)).length,
                            ")"),
                        React.createElement("button", { type: "button", onClick: () => setKdsTimingFilter('scheduled'), className: `px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${kdsTimingFilter === 'scheduled' ? 'bg-[#ffee00] text-black font-black' : 'bg-zinc-800 text-zinc-300 hover:text-white'}` },
                            "\uD83D\uDCC5 Prenotati (",
                            visibleOrders.filter(o => (o.isScheduled || o.scheduledSlot)).length,
                            ")"))),
                React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-5 items-start" },
                    React.createElement("div", { className: `bg-[#12141C] border border-zinc-800/90 rounded-3xl p-4 shadow-xl ${kdsMobileFilter === 'all' || kdsMobileFilter === 'ricevuto' ? 'block' : 'hidden md:block'}` },
                        React.createElement("div", { className: "flex items-center justify-between pb-3 mb-3 border-b border-zinc-800" },
                            React.createElement("span", { className: "font-display font-black text-sm text-[#ffee00] uppercase tracking-wide" }, "1. Nuovi Ordini"),
                            React.createElement("span", { className: "text-xs bg-amber-400 text-black px-2.5 py-0.5 rounded-full font-mono font-black" }, kdsSortedOrders.filter(o => o.status === 'ricevuto').length)),
                        React.createElement("div", { className: "space-y-3.5" },
                            kdsSortedOrders.filter(o => o.status === 'ricevuto').map(order => renderKitchenOrderCard(order, 'ricevuto')),
                            kdsSortedOrders.filter(o => o.status === 'ricevuto').length === 0 && (React.createElement("p", { className: "text-center py-8 text-zinc-500 text-xs italic" }, "Nessun nuovo ordine in arrivo.")))),
                    React.createElement("div", { className: `bg-[#12141C] border border-zinc-800/90 rounded-3xl p-4 shadow-xl ${kdsMobileFilter === 'all' || kdsMobileFilter === 'in_preparazione' ? 'block' : 'hidden md:block'}` },
                        React.createElement("div", { className: "flex items-center justify-between pb-3 mb-3 border-b border-zinc-800" },
                            React.createElement("span", { className: "font-display font-black text-sm text-orange-400 uppercase tracking-wide" }, "2. In Cucina \uD83D\uDD25"),
                            React.createElement("span", { className: "text-xs bg-orange-500 text-black px-2.5 py-0.5 rounded-full font-mono font-black" }, kdsSortedOrders.filter(o => o.status === 'in_preparazione').length)),
                        React.createElement("div", { className: "space-y-3.5" },
                            kdsSortedOrders.filter(o => o.status === 'in_preparazione').map(order => renderKitchenOrderCard(order, 'in_preparazione')),
                            kdsSortedOrders.filter(o => o.status === 'in_preparazione').length === 0 && (React.createElement("p", { className: "text-center py-8 text-zinc-500 text-xs italic" }, "Nessun ordine in preparazione ora.")))),
                    React.createElement("div", { className: `bg-[#12141C] border border-zinc-800/90 rounded-3xl p-4 shadow-xl ${kdsMobileFilter === 'all' || kdsMobileFilter === 'pronto' ? 'block' : 'hidden md:block'}` },
                        React.createElement("div", { className: "flex items-center justify-between pb-3 mb-3 border-b border-zinc-800" },
                            React.createElement("span", { className: "font-display font-black text-sm text-emerald-400 uppercase tracking-wide" }, "3. Pronti da Dare \u2713"),
                            React.createElement("span", { className: "text-xs bg-emerald-400 text-black px-2.5 py-0.5 rounded-full font-mono font-black" }, kdsSortedOrders.filter(o => o.status === 'pronto').length)),
                        React.createElement("div", { className: "space-y-3.5" },
                            kdsSortedOrders.filter(o => o.status === 'pronto').map(order => renderKitchenOrderCard(order, 'pronto')),
                            kdsSortedOrders.filter(o => o.status === 'pronto').length === 0 && (React.createElement("p", { className: "text-center py-8 text-zinc-500 text-xs italic" }, "Nessun ordine pronto al momento."))))))),
            !isSuperadmin && activeTab === 'daily_totals' && (React.createElement("div", { className: "space-y-6" },
                React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-800 gap-2" },
                    React.createElement("div", null,
                        React.createElement("h3", { className: "font-display font-black text-xl sm:text-2xl text-white" },
                            "\uD83D\uDCB6 Totali di Oggi \u00B7 ",
                            session.storeName),
                        React.createElement("p", { className: "text-zinc-400 text-xs sm:text-sm" },
                            "Riepilogo semplice degli incassi di oggi (",
                            new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }),
                            ").")),
                    React.createElement("span", { className: "text-xs font-bold bg-[#171A24] border border-zinc-700 text-zinc-300 px-3.5 py-2 rounded-xl" },
                        dailyTotals.count,
                        " ordini validi oggi")),
                React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" },
                    React.createElement("div", { className: "bg-[#12141F] border-2 border-[#ffee00]/50 rounded-3xl p-5 shadow-lg" },
                        React.createElement("span", { className: "text-xs text-[#ffee00] font-black uppercase tracking-wider block" }, "Totale di Oggi"),
                        React.createElement("span", { className: "font-display font-black text-3xl text-[#ffee00] block mt-2" },
                            "\u20AC",
                            dailyTotals.total.toFixed(2)),
                        React.createElement("span", { className: "text-xs text-zinc-400 mt-1.5 block" },
                            dailyTotals.count,
                            " ordini totali")),
                    React.createElement("div", { className: "bg-[#12141F] border border-amber-500/40 rounded-3xl p-5 shadow-lg" },
                        React.createElement("span", { className: "text-xs text-amber-300 font-black uppercase tracking-wider block" }, "\uD83D\uDCB6 In Cassa / Contanti"),
                        React.createElement("span", { className: "font-display font-black text-3xl text-white block mt-2" },
                            "\u20AC",
                            dailyTotals.cashTotal.toFixed(2)),
                        React.createElement("span", { className: "text-xs text-zinc-400 mt-1.5 block" },
                            dailyTotals.cashCount,
                            " ordini (cassa o contanti rider)")),
                    React.createElement("div", { className: "bg-[#12141F] border border-purple-500/40 rounded-3xl p-5 shadow-lg" },
                        React.createElement("span", { className: "text-xs text-purple-300 font-black uppercase tracking-wider block" }, "\uD83D\uDCF1 Con POS Rider"),
                        React.createElement("span", { className: "font-display font-black text-3xl text-white block mt-2" },
                            "\u20AC",
                            dailyTotals.posTotal.toFixed(2)),
                        React.createElement("span", { className: "text-xs text-zinc-400 mt-1.5 block" },
                            dailyTotals.posCount,
                            " ordini con POS alla consegna")),
                    React.createElement("div", { className: "bg-[#12141F] border border-emerald-500/40 rounded-3xl p-5 shadow-lg" },
                        React.createElement("span", { className: "text-xs text-emerald-300 font-black uppercase tracking-wider block" }, "\u2705 Gi\u00E0 Pagati Online"),
                        React.createElement("span", { className: "font-display font-black text-3xl text-emerald-400 block mt-2" },
                            "\u20AC",
                            dailyTotals.onlineTotal.toFixed(2)),
                        React.createElement("span", { className: "text-xs text-zinc-400 mt-1.5 block" },
                            dailyTotals.onlineCount,
                            " ordini (Carta, Apple Pay, PayPal)"))),
                React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center" },
                    React.createElement("div", { className: "bg-[#171A24] rounded-2xl p-3.5 border border-zinc-800" },
                        React.createElement("span", { className: "text-xs text-zinc-400 flex items-center justify-center gap-1" },
                            React.createElement(NipIcon, { name: "ritiro", className: "w-3.5 h-3.5" }),
                            React.createElement("span", null, "Ritiri al Banco")),
                        React.createElement("span", { className: "font-mono font-black text-xl text-white mt-1 block" }, dailyTotals.pickupCount)),
                    React.createElement("div", { className: "bg-[#171A24] rounded-2xl p-3.5 border border-zinc-800" },
                        React.createElement("span", { className: "text-xs text-zinc-400 flex items-center justify-center gap-1" },
                            React.createElement(NipIcon, { name: "consegna", className: "w-3.5 h-3.5" }),
                            React.createElement("span", null, "Consegne a Casa")),
                        React.createElement("span", { className: "font-mono font-black text-xl text-white mt-1 block" }, dailyTotals.deliveryCount)),
                    React.createElement("div", { className: "bg-[#171A24] rounded-2xl p-3.5 border border-zinc-800" },
                        React.createElement("span", { className: "text-xs text-zinc-400 block" }, "\u2705 Consegnati"),
                        React.createElement("span", { className: "font-mono font-black text-xl text-emerald-400 mt-1 block" }, dailyTotals.completedCount)),
                    React.createElement("div", { className: "bg-[#171A24] rounded-2xl p-3.5 border border-zinc-800" },
                        React.createElement("span", { className: "text-xs text-zinc-400 block" }, "\u23F3 Ancora in Corso"),
                        React.createElement("span", { className: "font-mono font-black text-xl text-amber-400 mt-1 block" }, dailyTotals.inProgressCount))),
                (dailyTotals.cancelledCount > 0 || dailyTotals.refundedCount > 0) && (React.createElement("p", { className: "text-xs text-zinc-400 text-center" },
                    dailyTotals.cancelledCount > 0 && `Annullati oggi (esclusi dai totali): ${dailyTotals.cancelledCount}. `,
                    dailyTotals.refundedCount > 0 && `Rimborsi emessi oggi: €${dailyTotals.refundedTotal.toFixed(2)} (${dailyTotals.refundedCount} ordini).`)))),
            isSuperadmin && activeTab === 'reports' && (React.createElement("div", { className: "space-y-6" },
                React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" },
                    React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-2xl p-4 shadow-lg" },
                        React.createElement("span", { className: "text-[11px] text-zinc-400 font-bold uppercase tracking-wider block" }, "Fatturato Registrato"),
                        React.createElement("span", { className: "font-display font-black text-2xl text-[#ffee00] block mt-1" },
                            "\u20AC",
                            totalRevenue.toFixed(2)),
                        React.createElement("span", { className: "text-[10px] text-zinc-500 mt-1 block" }, isSuperadmin ? (superadminStoreFilter === 'all' ? 'Tutte le 6 sedi' : `Sede ${superadminStoreFilter}`) : `Bottega di ${session.storeName}`)),
                    React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-2xl p-4 shadow-lg" },
                        React.createElement("span", { className: "text-[11px] text-zinc-400 font-bold uppercase tracking-wider block" }, "Totale Ordini Ricevuti"),
                        React.createElement("span", { className: "font-display font-black text-2xl text-white block mt-1" }, visibleOrders.length),
                        React.createElement("span", { className: "text-[10px] text-zinc-500 mt-1 block" }, "Comande registrate")),
                    React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-2xl p-4 shadow-lg" },
                        React.createElement("span", { className: "text-[11px] text-zinc-400 font-bold uppercase tracking-wider block" }, "In Preparazione Oggi"),
                        React.createElement("span", { className: "font-display font-black text-2xl text-orange-400 block mt-1" }, activeOrdersCount),
                        React.createElement("span", { className: "text-[10px] text-zinc-500 mt-1 block" }, "Sulla piastra o da cucinare")),
                    React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-2xl p-4 shadow-lg" },
                        React.createElement("span", { className: "text-[11px] text-zinc-400 font-bold uppercase tracking-wider block" }, "Completati con Successo"),
                        React.createElement("span", { className: "font-display font-black text-2xl text-emerald-400 block mt-1" }, completedOrdersCount),
                        React.createElement("span", { className: "text-[10px] text-zinc-500 mt-1 block" }, "Ritirati o consegnati"))),
                isSuperadmin && (React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-4" },
                    React.createElement("div", { className: "flex items-center justify-between pb-3 border-b border-zinc-800" },
                        React.createElement("div", null,
                            React.createElement("h4", { className: "font-display font-black text-lg text-white" }, "Stato delle 6 Botteghe"),
                            React.createElement("p", { className: "text-zinc-400 text-xs" }, "Controllo manageriale, credenziali staff e fatturato per sede")),
                        React.createElement("span", { className: "text-xs bg-[#ffee00]/10 text-[#ffee00] px-3 py-1 rounded-full font-black border border-[#ffee00]/30" }, "6 LOCALI ATTIVI")),
                    React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" }, STORE_LOCATIONS.map(store => {
                        const storeOrders = orders.filter(o => o.storeId === store.id);
                        const storeRev = storeOrders.reduce((sum, o) => sum + (o.total || 0), 0);
                        const isFiltered = superadminStoreFilter === store.id;
                        return (React.createElement("div", { key: store.id, className: `p-4 rounded-2xl border transition-all ${isFiltered
                                ? 'bg-[#181D2B] border-amber-400 ring-2 ring-amber-400/30'
                                : 'bg-[#151822] border-zinc-800 hover:border-zinc-700'}` },
                            React.createElement("div", { className: "flex items-start justify-between" },
                                React.createElement("div", null,
                                    React.createElement("h5", { className: "font-display font-bold text-sm text-white flex items-center gap-1.5" },
                                        React.createElement(NipIcon, { name: "location", className: "w-4 h-4" }),
                                        React.createElement("span", null, store.name)),
                                    React.createElement("p", { className: "text-[11px] text-zinc-400 mt-0.5" }, store.address)),
                                React.createElement("span", { className: "text-[10px] font-mono font-bold bg-black text-[#ffee00] px-2 py-0.5 rounded-lg border border-zinc-700" }, store.priceLabel)),
                            React.createElement("div", { className: "grid grid-cols-3 gap-2 my-3 py-2 border-y border-zinc-800/80 text-center" },
                                React.createElement("div", null,
                                    React.createElement("span", { className: "text-[9px] text-zinc-500 block" }, "Fatturato"),
                                    React.createElement("span", { className: "font-mono text-xs font-bold text-[#ffee00]" },
                                        "\u20AC",
                                        storeRev.toFixed(2))),
                                React.createElement("div", null,
                                    React.createElement("span", { className: "text-[9px] text-zinc-500 block" }, "Comande"),
                                    React.createElement("span", { className: "font-mono text-xs font-bold text-white" }, storeOrders.length)),
                                React.createElement("div", null,
                                    React.createElement("span", { className: "text-[9px] text-zinc-500 block" }, "Stato Sede"),
                                    React.createElement("span", { className: "font-mono text-xs font-bold text-emerald-400" }, store.isWip ? 'WIP' : 'Attiva'))),
                            React.createElement("button", { type: "button", onClick: () => {
                                    setSuperadminStoreFilter(store.id);
                                    setActiveTab('kds');
                                }, className: "w-full text-center py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl transition-colors cursor-pointer" },
                                "Apri KDS di ",
                                store.name,
                                " \u2192")));
                    })))),
                React.createElement("div", { className: "bg-[#12141F] border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-4" },
                    React.createElement("h4", { className: "font-display font-black text-lg text-white" }, "Registro Transazioni & Ordini"),
                    React.createElement("div", { className: "overflow-x-auto" },
                        React.createElement("table", { className: "w-full text-left text-xs text-zinc-300" },
                            React.createElement("thead", { className: "bg-[#171A24] text-zinc-400 font-bold uppercase text-[10px] border-b border-zinc-800" },
                                React.createElement("tr", null,
                                    React.createElement("th", { className: "py-2.5 px-3" }, "ID"),
                                    React.createElement("th", { className: "py-2.5 px-3" }, "Data / Ora"),
                                    React.createElement("th", { className: "py-2.5 px-3" }, "Sede"),
                                    React.createElement("th", { className: "py-2.5 px-3" }, "Cliente"),
                                    React.createElement("th", { className: "py-2.5 px-3" }, "Modalit\u00E0"),
                                    React.createElement("th", { className: "py-2.5 px-3" }, "Totale"),
                                    React.createElement("th", { className: "py-2.5 px-3" }, "Stato"),
                                    React.createElement("th", { className: "py-2.5 px-3" }, "Azioni"))),
                            React.createElement("tbody", { className: "divide-y divide-zinc-800/80 font-mono" }, visibleOrders.map(order => (React.createElement("tr", { key: order.id, className: "hover:bg-[#161823] transition-colors" },
                                React.createElement("td", { className: "py-3 px-3 font-bold text-white" },
                                    "#",
                                    order.id),
                                React.createElement("td", { className: "py-3 px-3 text-zinc-400 text-[11px]" }, new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
                                React.createElement("td", { className: "py-3 px-3 font-sans" },
                                    React.createElement("span", { className: "font-bold text-amber-300 inline-flex items-center gap-1" },
                                        React.createElement(NipIcon, { name: "location", className: "w-3.5 h-3.5" }),
                                        React.createElement("span", null, order.storeName || STORE_LOCATIONS.find(s => s.id === order.storeId)?.name))),
                                React.createElement("td", { className: "py-3 px-3 font-sans" },
                                    React.createElement("div", { className: "font-bold text-white" }, order.customerName),
                                    React.createElement("div", { className: "text-[10px] text-zinc-500" }, order.customerPhone)),
                                React.createElement("td", { className: "py-3 px-3 font-sans" },
                                    React.createElement("span", { className: `px-2 py-0.5 rounded text-[10px] font-bold uppercase ${order.orderType === 'domicilio' ? 'bg-purple-950 text-purple-300' : 'bg-blue-950 text-blue-300'}` }, order.orderType),
                                    order.scheduledSlot && (React.createElement("span", { className: "block mt-1 text-[9px] font-mono font-black text-[#ffee00]" },
                                        "\uD83D\uDCC5 ",
                                        order.scheduledSlot))),
                                React.createElement("td", { className: "py-3 px-3 font-bold text-[#ffee00]" },
                                    React.createElement("div", null,
                                        "\u20AC",
                                        (order.total || 0).toFixed(2)),
                                    React.createElement("span", { className: "text-[9px] font-normal font-sans text-zinc-400 inline-flex items-center gap-1 mt-0.5" },
                                        React.createElement(IconText, { text: order.paymentMethod === 'cash' ? (order.orderType === 'asporto' ? '🏪 Alla Cassa' : '💵 Contanti') : (order.paymentMethod === 'pos_delivery' ? '📱 POS' : '💳 Online'), iconClass: "w-3 h-3" }))),
                                React.createElement("td", { className: "py-3 px-3 font-sans" },
                                    React.createElement("span", { className: `px-2 py-0.5 rounded text-[10px] font-bold uppercase ${order.status === 'annullato' ? 'bg-red-950 text-red-300' :
                                            order.status === 'completato' ? 'bg-emerald-950 text-emerald-300' :
                                                order.status === 'pronto' ? 'bg-blue-950 text-blue-300' :
                                                    order.status === 'in_preparazione' ? 'bg-orange-950 text-orange-300' : 'bg-zinc-800 text-zinc-300'}` }, order.status),
                                    (order.refundStatus === 'REFUNDED' || order.refundStatus === 'PARTIAL_REFUNDED') && (React.createElement("span", { className: "block mt-1 text-[9px] font-bold text-rose-300" },
                                        "\uD83D\uDCB8 Rimborsato \u20AC",
                                        (order.refundAmount || 0).toFixed(2)))),
                                React.createElement("td", { className: "py-3 px-3 font-sans" },
                                    React.createElement("div", { className: "flex items-center gap-1.5 flex-wrap" },
                                        order.status !== 'completato' && order.status !== 'annullato' && (React.createElement("button", { type: "button", onClick: () => {
                                                const next = order.status === 'ricevuto' ? 'in_preparazione' : (order.status === 'in_preparazione' ? 'pronto' : 'completato');
                                                onUpdateOrderStatus(order.id, next);
                                            }, className: "bg-[#ffee00] text-black font-bold text-[10px] px-2.5 py-1 rounded-lg hover:bg-[#ffe600] cursor-pointer" }, "Avanza \u2192")),
                                        onRefundOrder && ['PAID', 'PARTIAL_REFUNDED'].includes(order.paymentStatus) && order.refundStatus !== 'REFUNDED' && (React.createElement("button", { type: "button", onClick: () => {
                                                const remaining = Math.max(0, (order.total || 0) - (order.refundAmount || 0));
                                                const amtStr = window.prompt(`Importo da rimborsare per #${order.id} (max €${remaining.toFixed(2)} — lascia uguale per rimborso totale):`, remaining.toFixed(2));
                                                if (amtStr === null)
                                                    return;
                                                const parsed = parseFloat(amtStr.replace(',', '.'));
                                                if (isNaN(parsed) || parsed <= 0 || parsed > remaining + 0.01) {
                                                    alert('Importo rimborso non valido.');
                                                    return;
                                                }
                                                const reason = window.prompt('Motivo del rimborso (opzionale):', 'Rimborso emesso da direzione');
                                                if (reason === null)
                                                    return;
                                                onRefundOrder(order.id, parsed, reason);
                                            }, className: "bg-red-950/70 hover:bg-red-900 text-red-200 border border-red-500/40 font-bold text-[10px] px-2.5 py-1 rounded-lg cursor-pointer" }, "\uD83D\uDCB8 Rimborsa"))))))))))))),
            activeTab === 'availability' && (React.createElement(AvailabilityManagerView, { session: session, products: products, storeAvailability: storeAvailability, onToggleStoreProductAvailability: onToggleStoreProductAvailability })),
            activeTab === 'menu_editor' && isSuperadmin && (React.createElement(MenuEditorView, { session: session, products: products, onSaveProduct: onSaveProduct, onDeleteProduct: onDeleteProduct, onResetMenu: onResetMenu })),
            activeTab === 'cms_structural' && isSuperadmin && (React.createElement(SiteStructuralCmsView, { session: session, siteConfig: siteConfig, onSaveSiteConfig: onSaveSiteConfig, onResetSiteConfig: onResetSiteConfig })))));
}
// Ordini iniziali distribuiti sulle diverse sedi per KDS e Superadmin
const INITIAL_ORDERS = [
    {
        id: 'NIP-1042',
        createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
        storeId: 'catania',
        storeName: 'Catania',
        orderType: 'asporto',
        customerName: 'Marco Rossi',
        customerPhone: '+39 347 1234567',
        paymentMethod: 'stripe',
        paymentStatus: 'PAID',
        status: 'in_preparazione',
        total: 26.30,
        items: [
            {
                name: 'The Original Nip',
                quantity: 2,
                size: 'Doppio Smash (180g)',
                removed: ['Senza cipolla caramellata'],
                extras: ['Extra Bacon croccante'],
                notes: 'Ben cotto per favore',
                price: 13.70
            },
            {
                name: 'Nip Loaded Fries',
                quantity: 1,
                size: 'Porzione Media',
                removed: [],
                extras: [],
                notes: '',
                price: 6.50
            }
        ]
    },
    {
        id: 'NIP-1043',
        createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
        storeId: 'milano',
        storeName: 'Milano',
        orderType: 'domicilio',
        address: 'Corso Magenta 45, 3° piano',
        customerName: 'Giulia Bianchi',
        customerPhone: '+39 338 9988776',
        paymentMethod: 'stripe',
        paymentStatus: 'PAID',
        status: 'ricevuto',
        total: 27.60,
        items: [
            {
                name: 'Vice City Special Drop',
                quantity: 1,
                size: 'Standard (GTA VI Edition)',
                removed: [],
                extras: ['Doppio Bacon'],
                notes: 'Campanello Bianchi',
                price: 18.00
            },
            {
                name: 'Coca-Cola Zero / Original (400ml)',
                quantity: 2,
                size: 'Bicchiere 400ml',
                removed: [],
                extras: [],
                notes: 'Con ghiaccio',
                price: 3.84
            }
        ]
    },
    {
        id: 'NIP-1044',
        createdAt: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
        storeId: 'bologna',
        storeName: 'Bologna',
        orderType: 'asporto',
        customerName: 'Matteo Ferrari',
        customerPhone: '+39 349 5544332',
        paymentMethod: 'apple_pay',
        paymentStatus: 'PAID',
        status: 'in_preparazione',
        total: 23.90,
        items: [
            {
                name: 'Bacon Beast Double Crunch',
                quantity: 1,
                size: 'Doppio Smash (180g)',
                removed: [],
                extras: ['Formaggio Cheddar extra'],
                notes: '',
                price: 14.85
            },
            {
                name: 'Warm Nutella Churros Bites',
                quantity: 1,
                size: 'Porzione 6 pz',
                removed: [],
                extras: [],
                notes: '',
                price: 6.38
            }
        ]
    },
    {
        id: 'NIP-1045',
        createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
        storeId: 'catania',
        storeName: 'Catania',
        orderType: 'asporto',
        customerName: 'Andrea Russo',
        customerPhone: '+39 340 1122334',
        paymentMethod: 'stripe',
        paymentStatus: 'PAID',
        status: 'pronto',
        total: 21.00,
        items: [
            {
                name: 'Truffle Melt & Crispy Onions',
                quantity: 1,
                size: 'Doppio Smash (180g)',
                removed: [],
                extras: [],
                notes: '',
                price: 14.50
            },
            {
                name: 'Milkshake Salty Caramel & Oreo',
                quantity: 1,
                size: 'Bicchiere 400ml',
                removed: [],
                extras: [],
                notes: '',
                price: 5.50
            }
        ]
    },
    {
        id: 'NIP-1046',
        createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
        storeId: 'ortigia',
        storeName: 'Ortigia, Siracusa',
        orderType: 'domicilio',
        address: 'Piazza Duomo 4, Siracusa',
        customerName: 'Luca Esposito',
        customerPhone: '+39 320 6655443',
        paymentMethod: 'cash',
        paymentStatus: 'PAY_ON_DELIVERY',
        status: 'ricevuto',
        total: 18.70,
        items: [
            {
                name: 'BBQ Smokehouse & Pulled Pork',
                quantity: 1,
                size: 'Doppio Smash (180g)',
                removed: [],
                extras: [],
                notes: '',
                price: 14.90
            }
        ]
    }
];
// --- LANGUAGE CONTEXT (IT / EN) ---
const EN_LABEL_MAP = {
    'Menù Panini (Combo)': 'Burger Combos',
    'Smash Burger': 'Smash Burgers',
    'Novità: GTA VI': 'New: GTA VI',
    'Sfiziosità': 'Sides & Bites',
    'Bibite': 'Drinks',
    'Salse': 'Sauces',
    'Tutto il Menù': 'Full Menu',
    'Classiche': 'Classic Fries',
    'Dolci': 'Sweet Potato Fries',
    'Acqua Naturale': 'Still Water',
    'Acqua Frizzante': 'Sparkling Water',
    'Birra 33CL': 'Beer 33cl',
    'Singolo Patty (Base)': 'Single Patty (Base)',
    'Doppio Patty (+1 Patty Beef)': 'Double Patty (+1 Beef Patty)',
    'Triplo Patty (+2 Patty Beef)': 'Triple Patty (+2 Beef Patties)',
    'Classico': 'Classic',
    'Vegano': 'Vegan',
    'Senza Glutine': 'Gluten-Free',
    'Senza Glutine e Vegano': 'Gluten-Free & Vegan',
    'NOVITÀ': 'NEW',
    'EDIZIONE LIMITATA': 'LIMITED EDITION',
};
const EN_SITE_TEXT_MAP = {
    'AUTENTICA CARNE BLACK ANGUS SULLA PIASTRA': 'AUTHENTIC BLACK ANGUS SMASHED ON THE GRILL',
    'TAKE A NIP': 'TAKE A NIP',
    'Carne di prima scelta, pane artigianale proveniente da forni vicini alle nostre location. Uno smash come si deve!': 'Prime beef, artisan buns baked fresh near our locations. A proper smash burger!',
    'SCOPRI IL MENU': 'EXPLORE THE MENU',
    'ORDINA ORA': 'ORDER NOW',
    'TROVA IL LOCALE': 'FIND A LOCATION',
    'LE NOSTRE 6 BOTTEGHE': 'OUR 6 KITCHENS',
    'SPECIALE DICEMBRE • 1 – 25 DICEMBRE': 'DECEMBER SPECIAL • DEC 1 – 25',
    "Il Calendario dell'Avvento di Nip": 'Nip Advent Calendar',
    'Ogni giorno fino a Natale una promo speciale per te! Le caselle seguono l’orario ufficiale italiano del server.': 'Every day until Christmas Day (Dec 25), unlock an exclusive smash promo synced to official Italian server time.',
    "Ogni giorno fino a Natale una promo speciale per te! Le caselle seguono l'orario ufficiale italiano del server.": 'Every day until Christmas Day (Dec 25), unlock an exclusive smash promo synced to official Italian server time.',
    "Nip nasce a fine 2024 dall'idea di due giovani imprenditori: un brand di smash burger pensato per crescere.": 'Nip was born in late 2024 from the vision of two young entrepreneurs: a smash burger brand built to scale.',
    'Locali piccoli ed essenziali, pensati per take away e delivery. Niente sala, niente fronzoli: più attenzione alla piastra, più velocità per te.': 'Compact, essential kitchens designed for takeaway and delivery. No dining room, no frills: full focus on the grill, faster service for you.',
    'Segui su Instagram': 'Follow on Instagram',
    'Segui su Instagram ->': 'Follow on Instagram',
    'Segui su Instagram →': 'Follow on Instagram',
    'Fame? Take a NIP.': 'Hungry? Take a NIP.',
    'Ordina online, ritira in negozio o seguici su Instagram per le novità.': 'Order online, pick up in store, or follow us on Instagram for drops & updates.',
    'Contattaci': 'Contact Us',
};
const LangContext = React.createContext({
    lang: 'it',
    setLang: () => { },
    t: (itText) => itText,
    trLabel: (val) => val,
    trSiteText: (val) => val,
});
// --- MAIN APP COMPONENT ---
function App() {
    const [lang, setLang] = useState(() => {
        try {
            return localStorage.getItem('nip_lang') || 'it';
        }
        catch (e) {
            return 'it';
        }
    });
    const toggleLang = (nextLang) => {
        const target = nextLang || (lang === 'it' ? 'en' : 'it');
        setLang(target);
        try {
            localStorage.setItem('nip_lang', target);
        }
        catch (e) { }
        document.documentElement.lang = target;
    };
    useEffect(() => { document.documentElement.lang = lang; }, [lang]);
    const t = (itText, enText) => (lang === 'en' && enText ? enText : itText);
    const trLabel = (val) => (lang === 'en' && val && EN_LABEL_MAP[val]) ? EN_LABEL_MAP[val] : val;
    const trSiteText = (val, customEn) => {
        if (lang !== 'en')
            return val;
        if (customEn && String(customEn).trim())
            return String(customEn).trim();
        const key = typeof val === 'string' ? val.trim() : '';
        if (key && Object.prototype.hasOwnProperty.call(EN_SITE_TEXT_MAP, key)) {
            return EN_SITE_TEXT_MAP[key];
        }
        return val;
    };
    // Scroll state for progress bar and frosted-glass navbar
    const [scrollProgress, setScrollProgress] = useState(0);
    const [isScrolled, setIsScrolled] = useState(false);
    // App Views & Order Tracker Modal
    const [viewMode, setViewMode] = useState('client');
    const [isTrackerOpen, setIsTrackerOpen] = useState(false);
    const [orderType, setOrderType] = useState('asporto'); // 'asporto' (ritiro) | 'domicilio' (consegna)
    // Indirizzo di consegna strutturato con autocompletamento, civico e CAP obbligatori
    const [deliveryStreet, setDeliveryStreet] = useState('');
    const [deliveryCivico, setDeliveryCivico] = useState('');
    const [deliveryCap, setDeliveryCap] = useState('');
    const [deliveryExtra, setDeliveryExtra] = useState('');
    const [isStreetDropdownOpen, setIsStreetDropdownOpen] = useState(false);
    const [remoteStreetSuggestions, setRemoteStreetSuggestions] = useState([]);
    const [isSearchingStreets, setIsSearchingStreets] = useState(false);
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('novita');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeSection, setActiveSection] = useState('menu');
    const [isBottomLight, setIsBottomLight] = useState(false);
    const [products, setProducts] = useState(() => {
        const saved = localStorage.getItem('nip_products_v6');
        return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    });
    // Disponibilità manuale per singola sede: { [storeId]: { [productId]: boolean } }
    const [storeAvailability, setStoreAvailability] = useState(() => {
        try {
            const saved = localStorage.getItem('nip_store_availability');
            return saved ? JSON.parse(saved) : {};
        }
        catch (e) {
            return {};
        }
    });
    // Configurazione Strutturale Sito & Media (Superadmin CMS)
    const [siteConfig, setSiteConfig] = useState(() => {
        try {
            const saved = localStorage.getItem('nip_site_config_v4');
            return saved ? mergeSiteConfig(INITIAL_SITE_CONFIG, JSON.parse(saved)) : INITIAL_SITE_CONFIG;
        }
        catch (e) {
            return INITIAL_SITE_CONFIG;
        }
    });
    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem('nip_cart');
        return saved ? JSON.parse(saved) : [];
    });
    const [orders, setOrders] = useState([]);
    const [activeOrder, setActiveOrder] = useState(() => {
        try {
            const saved = localStorage.getItem('nip_active_order');
            if (!saved)
                return null;
            const parsed = JSON.parse(saved);
            if (!parsed || parsed.paymentStatus === 'PENDING_STRIPE_VERIFICATION' || parsed.status === 'annullato') {
                localStorage.removeItem('nip_active_order');
                return null;
            }
            return parsed;
        }
        catch (e) {
            return null;
        }
    });
    // Feed Instagram live dal backend API
    const [instagramFeed, setInstagramFeed] = useState(null);
    const [isInstagramLive, setIsInstagramLive] = useState(false);
    // Modals & Promos
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedAdventOffer, setSelectedAdventOffer] = useState(null);
    const [serverClockAnchor, setServerClockAnchor] = useState(null);
    const [serverPromoEval, setServerPromoEval] = useState(null);
    const [promoCode, setPromoCode] = useState(() => {
        try {
            return (localStorage.getItem('nip_advent_promo') || '').trim().toUpperCase();
        }
        catch (e) {
            return '';
        }
    });
    const [adventNotice, setAdventNotice] = useState('');
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
    const [cookieConsent, setCookieConsent] = useState(() => localStorage.getItem('nip_cookie_consent'));
    const [activeLocationId, setActiveLocationId] = useState(null);
    const [expandedHoursStoreId, setExpandedHoursStoreId] = useState(null);
    const [mapsModalLocation, setMapsModalLocation] = useState(null);
    const cartDropdownRef = useRef(null);
    const adventCarouselRef = useRef(null);
    // Sessione di Gestione Multi-Sede & Superadmin RBAC (token gestito via cookie HttpOnly server-side, mai salvato su Web Storage)
    const [mgmtSession, setMgmtSession] = useState(null);
    // Ripristina eventuale sessione gestionale valida da cookie HttpOnly su /api/auth/me
    useEffect(() => {
        fetch('/api/auth/me', { credentials: 'same-origin' })
            .then(res => (res.ok ? res.json() : null))
            .then(data => {
            if (data?.success && data.user) {
                const sid = data.user.storeId === 'santagata' ? 'sant-agata' : data.user.storeId;
                const userStore = STORE_LOCATIONS.find(s => s.id === sid);
                setMgmtSession({
                    role: data.user.role === 'superadmin' ? 'superadmin' : 'staff',
                    storeId: sid || 'all',
                    storeName: userStore ? userStore.name : (sid || 'Tutte le Sedi'),
                    operatorName: data.user.displayName
                });
            }
        })
            .catch(() => { });
    }, []);
    const handleMgmtLoginSuccess = (sessionData) => {
        setMgmtSession(sessionData);
        try {
            localStorage.removeItem('nip_auth_token');
            sessionStorage.removeItem('nip_auth_token');
            sessionStorage.removeItem('nip_mgmt_session');
        }
        catch (e) { }
        setViewMode('admin_dashboard');
    };
    const handleMgmtLogout = () => {
        fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
            .finally(() => {
            fetch('/api/config', { credentials: 'same-origin' })
                .then(r => (r.ok ? r.json() : null))
                .then(data => {
                if (data?.success && data.config) {
                    setSiteConfig(mergeSiteConfig(INITIAL_SITE_CONFIG, data.config));
                }
            })
                .catch(() => { });
        });
        setMgmtSession(null);
        setOrders([]);
        try {
            sessionStorage.removeItem('nip_mgmt_session');
            sessionStorage.removeItem('nip_auth_token');
            localStorage.removeItem('nip_auth_token');
            localStorage.removeItem('nip_orders_v2');
            localStorage.removeItem('nip_site_config_v4');
        }
        catch (e) { }
        const h = (window.location.hash || '').toLowerCase();
        if (h === '#admin' || h === '#gestione' || h.startsWith('#admin')) {
            history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        setViewMode('client');
    };
    // Listener per accesso riservato: rotta hash (#admin, #gestione), path (/admin, /gestione) o scorciatoia (Alt+A)
    useEffect(() => {
        const handleRouteCheck = () => {
            const hash = window.location.hash.toLowerCase();
            const path = window.location.pathname.toLowerCase();
            const isMgmtRoute = hash === '#admin' || hash === '#gestione' || path.endsWith('/admin') || path.endsWith('/gestione') || window.location.search.includes('admin=true');
            if (isMgmtRoute) {
                if (mgmtSession) {
                    setViewMode('admin_dashboard');
                    return;
                }
                fetch('/api/auth/me', { credentials: 'same-origin' })
                    .then(res => (res.ok ? res.json() : null))
                    .then(data => {
                    if (data?.success && data.user) {
                        const sid = data.user.storeId === 'santagata' ? 'sant-agata' : data.user.storeId;
                        const userStore = STORE_LOCATIONS.find(s => s.id === sid);
                        setMgmtSession({
                            role: data.user.role === 'superadmin' ? 'superadmin' : 'staff',
                            storeId: sid || 'all',
                            storeName: userStore ? userStore.name : (sid || 'Tutte le Sedi'),
                            operatorName: data.user.displayName
                        });
                        setViewMode('admin_dashboard');
                    }
                    else {
                        setViewMode('admin_login');
                    }
                })
                    .catch(() => setViewMode('admin_login'));
            }
        };
        const handleKeyDown = (e) => {
            // Scorciatoia da tastiera per staff/admin: Alt+A oppure Ctrl+Shift+A
            if ((e.altKey && e.key.toLowerCase() === 'a') || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a')) {
                e.preventDefault();
                if (mgmtSession) {
                    setViewMode(prev => prev === 'admin_dashboard' ? 'client' : 'admin_dashboard');
                }
                else {
                    setViewMode(prev => prev === 'admin_login' ? 'client' : 'admin_login');
                }
            }
        };
        window.addEventListener('hashchange', handleRouteCheck);
        window.addEventListener('keydown', handleKeyDown);
        handleRouteCheck();
        return () => {
            window.removeEventListener('hashchange', handleRouteCheck);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [mgmtSession]);
    // Sede e modalità d'ordine selezionate (selezionabili prima di ordinare per sbloccare i prezzi)
    const [selectedStoreId, setSelectedStoreId] = useState(() => {
        return localStorage.getItem('nip_selected_store') || null;
    });
    const [nowTick, setNowTick] = useState(() => Date.now());
    const [kdsSyncStatus, setKdsSyncStatus] = useState({ ok: true, lastAt: null });
    useEffect(() => {
        const t = setInterval(() => setNowTick(Date.now()), 30000);
        return () => clearInterval(t);
    }, []);
    const activeStoreSchedule = useMemo(() => {
        return selectedStoreId ? getStoreScheduleStatus(selectedStoreId, new Date(nowTick), orderType, lang) : null;
    }, [selectedStoreId, nowTick, orderType, lang]);
    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
    const [isAllergenModalOpen, setIsAllergenModalOpen] = useState(false);
    const [pendingProduct, setPendingProduct] = useState(null);
    // Blocca lo scroll della pagina sottostante quando una modale è aperta (evita scroll background su mobile)
    useEffect(() => {
        const anyModalOpen = Boolean(selectedProduct ||
            selectedAdventOffer ||
            isCheckoutOpen ||
            (activeOrder && isTrackerOpen) ||
            isLocationModalOpen ||
            isAllergenModalOpen ||
            isPrivacyModalOpen);
        if (anyModalOpen) {
            const prevHtmlOverflow = document.documentElement.style.overflow;
            const prevBodyOverflow = document.body.style.overflow;
            document.documentElement.style.overflow = 'hidden';
            document.body.style.overflow = 'hidden';
            return () => {
                document.documentElement.style.overflow = prevHtmlOverflow;
                document.body.style.overflow = prevBodyOverflow;
            };
        }
    }, [selectedProduct, selectedAdventOffer, isCheckoutOpen, activeOrder, isTrackerOpen, isLocationModalOpen, isAllergenModalOpen, isPrivacyModalOpen]);
    // Modulo interattivo "Contattaci" nella sezione Contatti
    const [isContactFormOpen, setIsContactFormOpen] = useState(false);
    const [contactForm, setContactForm] = useState({ firstName: '', lastName: '', email: '', message: '' });
    const [contactSending, setContactSending] = useState(false);
    const [contactError, setContactError] = useState('');
    const [contactSuccess, setContactSuccess] = useState(false);
    const handleSubmitContactForm = async (e) => {
        e.preventDefault();
        setContactError('');
        const payload = {
            firstName: (contactForm.firstName || '').trim(),
            lastName: (contactForm.lastName || '').trim(),
            email: (contactForm.email || '').trim(),
            message: (contactForm.message || '').trim()
        };
        if (!payload.firstName || !payload.lastName || !payload.email || !payload.message) {
            setContactError('Compila nome, cognome, email e la tua richiesta prima di inviare.');
            return;
        }
        setContactSending(true);
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                setContactSuccess(true);
            }
            else {
                setContactError(data.error || 'Impossibile inviare il messaggio. Riprova.');
            }
        }
        catch (err) {
            setContactError('Errore di rete durante l\'invio: ' + err.message);
        }
        finally {
            setContactSending(false);
        }
    };
    const handleConfirmStoreSelection = (storeId, type) => {
        setSelectedStoreId(storeId);
        setOrderType(type);
        if (CITY_STREETS[storeId]?.defaultCap) {
            setDeliveryCap(CITY_STREETS[storeId].defaultCap);
        }
        localStorage.setItem('nip_selected_store', storeId);
        localStorage.setItem('nip_order_type', type);
        setIsLocationModalOpen(false);
        const chosenStore = STORE_LOCATIONS.find(s => s.id === storeId);
        if (pendingProduct) {
            const targetProd = pendingProduct;
            setPendingProduct(null);
            scrollToSection('menu');
            if (isProductCustomizable(targetProd)) {
                setSelectedProduct(targetProd);
            }
            else {
                handleQuickAddToCart(targetProd, storeId);
            }
        }
        else {
            scrollToSection('menu');
            if (chosenStore) {
                const modeLabel = type === 'asporto' ? t('Ritiro al Locale', 'Store Pickup') : t('Consegna a Domicilio', 'Home Delivery');
                showClientToast(`✓ ${chosenStore.name} (${modeLabel}) — ${t('Sei pronto ad ordinare!', 'Ready to order!')}`);
            }
        }
    };
    // Close cart dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (cartDropdownRef.current && !cartDropdownRef.current.contains(event.target)) {
                setIsCartOpen(false);
            }
        };
        if (isCartOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isCartOpen]);
    // Helper to retrieve item image
    const getItemImage = (item) => {
        if (item.image)
            return item.image;
        const p = products.find(x => x.id === item.productId || x.name === item.name);
        return p?.image || 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80';
    };
    // Payment & Same-day Reservation States
    const [paymentStep, setPaymentStep] = useState('input');
    const [checkoutStepIdx, setCheckoutStepIdx] = useState(0);
    const [checkoutStepError, setCheckoutStepError] = useState('');
    const [isSlotDropdownOpen, setIsSlotDropdownOpen] = useState(false);
    const checkoutBodyRef = useRef(null);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [orderTiming, setOrderTiming] = useState('now'); // 'now' | 'scheduled'
    const [scheduledSlot, setScheduledSlot] = useState('');
    const [slotAvailability, setSlotAvailability] = useState({});
    const [slotMaxCapacity, setSlotMaxCapacity] = useState(8);
    const getSlotCapacity = (slotLabel) => {
        const info = slotAvailability[slotLabel];
        if (!info)
            return { count: 0, remaining: slotMaxCapacity, full: false };
        return info;
    };
    const fetchSlotAvailability = (sid) => {
        if (!sid)
            return;
        fetch(`/api/slot-availability?store_id=${encodeURIComponent(sid)}`, { credentials: 'same-origin' })
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
            if (data?.success && data.slots) {
                setSlotAvailability(data.slots);
                if (data.maxPerSlot)
                    setSlotMaxCapacity(data.maxPerSlot);
            }
        })
            .catch(() => { });
    };
    useEffect(() => {
        if (selectedStoreId && (isCheckoutOpen || orderTiming === 'scheduled')) {
            fetchSlotAvailability(selectedStoreId);
        }
    }, [selectedStoreId, isCheckoutOpen, orderTiming]);
    useEffect(() => {
        if (!isCheckoutOpen || orderType !== 'domicilio' || !selectedStoreId)
            return;
        const q = (deliveryStreet || '').trim();
        if (q.length < 3) {
            setRemoteStreetSuggestions([]);
            setIsSearchingStreets(false);
            return;
        }
        const controller = new AbortController();
        setIsSearchingStreets(true);
        const timer = setTimeout(() => {
            fetch(`/api/streets?store_id=${encodeURIComponent(selectedStoreId)}&q=${encodeURIComponent(q)}`, {
                signal: controller.signal
            })
                .then(r => (r.ok ? r.json() : null))
                .then(data => {
                if (data?.success && Array.isArray(data.suggestions)) {
                    setRemoteStreetSuggestions(data.suggestions);
                }
                else {
                    setRemoteStreetSuggestions([]);
                }
            })
                .catch(() => { })
                .finally(() => setIsSearchingStreets(false));
        }, 280);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [deliveryStreet, selectedStoreId, isCheckoutOpen, orderType]);
    const todayReservationSlots = selectedStoreId
        ? getTodayReservationSlots(selectedStoreId, orderType, new Date(nowTick))
        : [];
    const openTodaySlots = todayReservationSlots.filter(s => !getSlotCapacity(s.value).full);
    const canBookToday = openTodaySlots.length > 0;
    const canProceedCheckout = Boolean((activeStoreSchedule && activeStoreSchedule.isOpen) || canBookToday);
    // Ripristina tracker se ritorno da Stripe Checkout (?paid_order=...&token=...) o annullamento (?canceled_order=...) o tasto Indietro (bfcache)
    useEffect(() => {
        const cancelPendingStripe = (orderId, trackingToken) => {
            if (!orderId || !trackingToken)
                return Promise.resolve();
            return fetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ trackingToken, reason: 'Pagamento annullato o interrotto su Stripe dal cliente' })
            }).catch(() => { });
        };
        const cleanupAbandonedStripe = () => {
            try {
                const sp = new URLSearchParams(window.location.search);
                if (sp.get('paid_order'))
                    return;
                const rawPending = sessionStorage.getItem('nip_pending_stripe_order');
                if (rawPending) {
                    sessionStorage.removeItem('nip_pending_stripe_order');
                    const pending = JSON.parse(rawPending);
                    setPaymentStep('input');
                    cancelPendingStripe(pending?.id, pending?.trackingToken);
                }
            }
            catch (e) { }
        };
        const handlePageShow = (ev) => {
            if (ev.persisted) {
                setPaymentStep('input');
            }
            cleanupAbandonedStripe();
        };
        window.addEventListener('pageshow', handlePageShow);
        try {
            const sp = new URLSearchParams(window.location.search);
            const paidId = sp.get('paid_order');
            const tok = sp.get('token');
            const sessionId = sp.get('session_id');
            if (paidId && tok) {
                try {
                    sessionStorage.removeItem('nip_pending_stripe_order');
                }
                catch (e) { }
                const sessionParam = sessionId ? `&session_id=${encodeURIComponent(sessionId)}` : '';
                fetch(`/api/orders/${encodeURIComponent(paidId)}?token=${encodeURIComponent(tok)}${sessionParam}`, { credentials: 'same-origin' })
                    .then(r => (r.ok ? r.json() : null))
                    .then(data => {
                    if (data?.success && data.order) {
                        setActiveOrder({ ...data.order, trackingToken: tok });
                        setCart([]);
                        setIsTrackerOpen(true);
                        history.replaceState(null, '', window.location.pathname);
                    }
                })
                    .catch(() => { });
                return () => window.removeEventListener('pageshow', handlePageShow);
            }
            const canceledId = sp.get('canceled_order');
            if (canceledId && tok) {
                try {
                    sessionStorage.removeItem('nip_pending_stripe_order');
                }
                catch (e) { }
                cancelPendingStripe(canceledId, tok).finally(() => {
                    history.replaceState(null, '', window.location.pathname);
                    setPaymentStep('input');
                    setIsCheckoutOpen(true);
                    alert(language === 'en'
                        ? 'Payment was cancelled. No charge has been made and you can retry checkout.'
                        : 'Pagamento annullato su Stripe: nessun addebito effettuato. Puoi riprovare quando vuoi.');
                });
            }
            else {
                cleanupAbandonedStripe();
            }
        }
        catch (e) { }
        return () => window.removeEventListener('pageshow', handlePageShow);
    }, []);
    // Se Stripe reale non è attivo e si aveva 'stripe', fallback a 'card' simulato
    useEffect(() => {
        if (paymentMethod === 'stripe' && !siteConfig?.onlinePaymentsEnabled) {
            setPaymentMethod('card');
        }
    }, [siteConfig?.onlinePaymentsEnabled, paymentMethod]);
    // Ritiro in sede non ammette POS alla consegna
    useEffect(() => {
        if (orderType === 'asporto' && paymentMethod === 'pos_delivery') {
            setPaymentMethod(orderTiming === 'scheduled' ? 'card' : 'cash');
        }
    }, [orderType, paymentMethod, orderTiming]);
    // Sincronizza fascia oraria e BLOCCO anti-overbooking: se prenotato oggi, forza pagamento online immediato
    useEffect(() => {
        if (orderTiming === 'scheduled') {
            if (!isOnlinePaymentMethod(paymentMethod)) {
                setPaymentMethod('card');
            }
            const validSelected = scheduledSlot && openTodaySlots.some(s => s.value === scheduledSlot);
            if (!validSelected) {
                setScheduledSlot(openTodaySlots[0]?.value || '');
            }
        }
    }, [orderTiming, paymentMethod, todayReservationSlots, slotAvailability, scheduledSlot]);
    // Se la sede è chiusa adesso ma ci sono fasce prenotabili oggi, apri checkout in modalità prenotazione
    useEffect(() => {
        if (isCheckoutOpen && activeStoreSchedule && !activeStoreSchedule.isOpen && canBookToday && orderTiming === 'now') {
            setOrderTiming('scheduled');
        }
        else if (orderTiming === 'scheduled' && !canBookToday && activeStoreSchedule?.isOpen) {
            setOrderTiming('now');
        }
    }, [isCheckoutOpen, activeStoreSchedule, canBookToday, orderTiming]);
    useEffect(() => {
        if (isCheckoutOpen) {
            setCheckoutStepIdx(0);
            setCheckoutStepError('');
            setIsSlotDropdownOpen(false);
        }
    }, [isCheckoutOpen]);
    const [soundEnabled, setSoundEnabled] = useState(true);
    // Scroll listener for reading progress & transparent-to-white-glass header
    useEffect(() => {
        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            const currentScroll = window.scrollY;
            if (totalHeight > 0) {
                const progress = (currentScroll / totalHeight) * 100;
                setScrollProgress(Math.min(100, Math.max(0, progress)));
            }
            setIsScrolled(currentScroll > 25);
            // Detect active section & whether bottom mobile navbar sits over a light or dark background
            const probeY = window.innerHeight - 44;
            const activeProbeY = window.innerHeight * 0.42;
            const sections = ['menu', 'avvento', 'storia', 'dove-trovarci', 'contatti'];
            let nextActive = '';
            let bottomIsLight = false;
            for (const sid of sections) {
                const el = document.getElementById(sid);
                if (!el)
                    continue;
                const rect = el.getBoundingClientRect();
                if (rect.top <= activeProbeY) {
                    nextActive = sid;
                }
                if (rect.top <= probeY && rect.bottom >= probeY) {
                    if (sid === 'storia') {
                        // Top half of #storia is white, lower half contains dark blackBox card
                        bottomIsLight = probeY < rect.top + rect.height * 0.62;
                    }
                    else {
                        bottomIsLight = true;
                    }
                }
            }
            setActiveSection(nextActive || (currentScroll < 260 ? 'home' : 'menu'));
            setIsBottomLight(bottomIsLight);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    // LocalStorage sync
    useEffect(() => {
        localStorage.setItem('nip_products_v6', JSON.stringify(products));
    }, [products]);
    useEffect(() => {
        localStorage.setItem('nip_store_availability', JSON.stringify(storeAvailability));
    }, [storeAvailability]);
    useEffect(() => {
        localStorage.setItem('nip_site_config_v4', JSON.stringify(siteConfig));
    }, [siteConfig]);
    useEffect(() => {
        localStorage.setItem('nip_cart', JSON.stringify(cart));
    }, [cart]);
    useEffect(() => {
        localStorage.removeItem('nip_orders_v2');
    }, []);
    useEffect(() => {
        if (activeOrder) {
            localStorage.setItem('nip_active_order', JSON.stringify(activeOrder));
        }
    }, [activeOrder]);
    // Sincronizzazione automatica activeOrder <-> orders (ogni modifica da Admin/Staff o SSE/Polling si riflette subito)
    useEffect(() => {
        if (!activeOrder?.id)
            return;
        const fresh = orders.find(o => o.id === activeOrder.id);
        if (fresh && fresh.status && fresh.status !== activeOrder.status) {
            setActiveOrder(prev => (prev && prev.id === fresh.id ? { ...prev, ...fresh } : prev));
        }
    }, [orders, activeOrder?.id, activeOrder?.status]);
    // Polling di sicurezza + aggiornamento immediato all'apertura della modale/focus finestra
    useEffect(() => {
        if (!activeOrder?.id)
            return;
        let cancelled = false;
        const pullLatestActiveOrder = () => {
            const tokParam = activeOrder.trackingToken ? `?token=${encodeURIComponent(activeOrder.trackingToken)}` : '';
            fetch(`/api/orders/${encodeURIComponent(activeOrder.id)}${tokParam}`, { credentials: 'same-origin' })
                .then(res => (res.ok ? res.json() : null))
                .then(data => {
                if (cancelled || !data?.success || !data.order)
                    return;
                const srv = data.order;
                setActiveOrder(prev => {
                    if (!prev || prev.id !== srv.id)
                        return prev;
                    if (prev.status === srv.status)
                        return prev;
                    return { ...prev, status: srv.status };
                });
            })
                .catch(() => { });
        };
        pullLatestActiveOrder();
        const onVisibleOrFocus = () => {
            if (document.visibilityState !== 'hidden')
                pullLatestActiveOrder();
        };
        window.addEventListener('focus', onVisibleOrFocus);
        document.addEventListener('visibilitychange', onVisibleOrFocus);
        const isTerminal = activeOrder.status === 'completato' || activeOrder.status === 'annullato';
        const timerId = !isTerminal ? setInterval(pullLatestActiveOrder, 3000) : null;
        return () => {
            cancelled = true;
            if (timerId)
                clearInterval(timerId);
            window.removeEventListener('focus', onVisibleOrFocus);
            document.removeEventListener('visibilitychange', onVisibleOrFocus);
        };
    }, [activeOrder?.id, activeOrder?.status, activeOrder?.trackingToken, isTrackerOpen]);
    // Sync periodica autenticata per la vista Staff/Admin KDS quando aperta su più dispositivi
    useEffect(() => {
        if (viewMode !== 'admin_dashboard' || !mgmtSession)
            return;
        const syncOrders = () => {
            const reqHeaders = {};
            const tok = getAdminToken();
            if (tok)
                reqHeaders['Authorization'] = 'Bearer ' + tok;
            fetch('/api/orders', { credentials: 'same-origin', headers: reqHeaders })
                .then(res => {
                if (!res.ok)
                    throw new Error('HTTP ' + res.status);
                return res.json();
            })
                .then(data => {
                if (data?.success && Array.isArray(data.orders)) {
                    setOrders(data.orders);
                    setKdsSyncStatus({ ok: true, lastAt: Date.now() });
                }
            })
                .catch(() => {
                setKdsSyncStatus(prev => ({ ok: false, lastAt: prev?.lastAt || null }));
            });
        };
        syncOrders();
        const kdsTimer = setInterval(syncOrders, 4000);
        return () => clearInterval(kdsTimer);
    }, [viewMode, mgmtSession]);
    // Sound & Browser Notification
    const [notifPermission, setNotifPermission] = useState(() => {
        try {
            return typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
        }
        catch (e) {
            return 'unsupported';
        }
    });
    const lastNotifiedOrderStatusRef = useRef({ id: null, status: null });
    const requestBrowserNotificationPermission = async () => {
        if (typeof Notification === 'undefined')
            return 'unsupported';
        try {
            const perm = await Notification.requestPermission();
            setNotifPermission(perm);
            return perm;
        }
        catch (e) {
            return 'denied';
        }
    };
    const playNotificationSound = () => {
        if (!soundEnabled)
            return;
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
            osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.4);
        }
        catch (e) {
            console.log('Audio not supported or blocked');
        }
    };
    useEffect(() => {
        if (!activeOrder || !activeOrder.id) {
            lastNotifiedOrderStatusRef.current = { id: null, status: null };
            return;
        }
        const prevRef = lastNotifiedOrderStatusRef.current;
        if (prevRef.id !== activeOrder.id) {
            lastNotifiedOrderStatusRef.current = { id: activeOrder.id, status: activeOrder.status };
            return;
        }
        if (prevRef.status === activeOrder.status)
            return;
        lastNotifiedOrderStatusRef.current = { id: activeOrder.id, status: activeOrder.status };
        // Suono + vibrazione al cambio stato dell'ordine del cliente
        playNotificationSound();
        try {
            if (navigator.vibrate) {
                navigator.vibrate(activeOrder.status === 'pronto' ? [250, 120, 250, 120, 300] : [180, 80, 180]);
            }
        }
        catch (e) { }
        // Notifica di sistema del browser se autorizzata
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            const storeLabel = activeOrder.storeName || 'Nip Burger';
            let title = '';
            let body = '';
            if (activeOrder.status === 'in_preparazione') {
                title = t(`🔥 Ordine #${activeOrder.id} in piastra!`, `🔥 Order #${activeOrder.id} on the grill!`);
                body = t(`La cucina di ${storeLabel} ha iniziato a preparare il tuo smash.`, `${storeLabel} kitchen started preparing your smash.`);
            }
            else if (activeOrder.status === 'pronto') {
                if (activeOrder.orderType === 'domicilio') {
                    title = t(`🛵 Ordine #${activeOrder.id} pronto e in consegna!`, `🛵 Order #${activeOrder.id} ready & out for delivery!`);
                    body = t(`Il rider sta partendo da ${storeLabel} verso il tuo indirizzo.`, `Your rider is on the way from ${storeLabel}.`);
                }
                else {
                    title = t(`🍔 Ordine #${activeOrder.id} PRONTO AL BANCO!`, `🍔 Order #${activeOrder.id} READY FOR PICKUP!`);
                    body = t(`Puoi ritirare il tuo smash caldo da Nip ${storeLabel}!`, `Come grab your hot smash burger at Nip ${storeLabel}!`);
                }
            }
            else if (activeOrder.status === 'completato') {
                title = t(`🎉 Ordine #${activeOrder.id} completato!`, `🎉 Order #${activeOrder.id} completed!`);
                body = t('Buon appetito da Nip Burger!', 'Enjoy your meal from Nip Burger!');
            }
            else if (activeOrder.status === 'annullato') {
                title = t(`💸 Ordine #${activeOrder.id} annullato`, `💸 Order #${activeOrder.id} cancelled`);
                body = activeOrder.refundStatus === 'REFUNDED'
                    ? t(`Rimborso di €${(activeOrder.refundAmount || 0).toFixed(2)} emesso.`, `Refund of €${(activeOrder.refundAmount || 0).toFixed(2)} issued.`)
                    : t('Controlla i dettagli nella tua comanda.', 'Check your order tracker for details.');
            }
            if (title) {
                try {
                    const n = new Notification(title, {
                        body,
                        icon: '/logo.png',
                        tag: `nip-order-${activeOrder.id}`,
                        renotify: true
                    });
                    n.onclick = () => {
                        try {
                            window.focus();
                        }
                        catch (e) { }
                        setIsTrackerOpen(true);
                        n.close();
                    };
                }
                catch (e) { }
            }
        }
    }, [activeOrder?.id, activeOrder?.status]);
    // =========================================================================
    // SINCRONIZZAZIONE BACKEND REST & REALTIME SSE
    // =========================================================================
    useEffect(() => {
        // A. Carica configurazione globale sito dal database + Server Clock Autorevole (anti-manomissione data/fuso)
        fetch('/api/config', { credentials: 'same-origin' })
            .then(res => res.json())
            .then(data => {
            if (data.success && data.config && Object.keys(data.config).length > 0) {
                if (data.config.adventServerTime && Number.isFinite(data.config.adventServerTime.serverUtcMs)) {
                    setServerClockAnchor({
                        ...data.config.adventServerTime,
                        perfAtFetch: performance.now()
                    });
                }
                setSiteConfig(prev => mergeSiteConfig(INITIAL_SITE_CONFIG, data.config));
            }
        })
            .catch(e => console.log('Offline fallback config', e));
        // B. Carica comande e config completa solo per Staff/Admin autenticato
        if (mgmtSession) {
            fetch('/api/orders', { credentials: 'same-origin' })
                .then(res => (res.ok ? res.json() : null))
                .then(data => {
                if (data?.success && Array.isArray(data.orders)) {
                    setOrders(data.orders);
                }
            })
                .catch(() => { });
            if (mgmtSession.role === 'superadmin') {
                fetch('/api/config', { credentials: 'same-origin' })
                    .then(res => (res.ok ? res.json() : null))
                    .then(data => {
                    if (data?.success && data.config) {
                        if (data.config.adventServerTime && Number.isFinite(data.config.adventServerTime.serverUtcMs)) {
                            setServerClockAnchor({ ...data.config.adventServerTime, perfAtFetch: performance.now() });
                        }
                        setSiteConfig(prev => mergeSiteConfig(INITIAL_SITE_CONFIG, data.config));
                    }
                })
                    .catch(() => { });
            }
        }
        // C. Carica feed Instagram live dal backend API
        fetch('/api/instagram/feed')
            .then(res => res.json())
            .then(data => {
            if (data.success && Array.isArray(data.posts) && data.posts.length > 0) {
                setInstagramFeed(data.posts);
                setIsInstagramLive(Boolean(data.live));
            }
        })
            .catch(e => console.log('Instagram feed offline fallback', e));
        // C2. Carica catalogo menù aggiornato dal database SQLite
        const syncMenuFromBackend = () => {
            fetch('/api/menu')
                .then(res => res.json())
                .then(data => {
                if (data.success && Array.isArray(data.menu) && data.menu.length > 0) {
                    setProducts(data.menu);
                }
            })
                .catch(e => console.log('Offline fallback menu', e));
        };
        syncMenuFromBackend();
        // D. Sottoscrizione SSE Real-Time (solo per Staff/Admin autenticato)
        let eventSource = null;
        if (mgmtSession) {
            try {
                eventSource = new EventSource('/api/events', { withCredentials: true });
                eventSource.onmessage = (event) => {
                    try {
                        const msg = JSON.parse(event.data);
                        if (msg.type === 'new_order' && mgmtSession) {
                            const newOrd = msg.payload;
                            setOrders(prev => {
                                if (prev.some(o => o.id === newOrd.id))
                                    return prev;
                                return [newOrd, ...prev];
                            });
                            playNotificationSound();
                        }
                        else if (msg.type === 'order_status_updated') {
                            const { orderId, status } = msg.payload;
                            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
                            setActiveOrder(prev => (prev && prev.id === orderId ? { ...prev, status } : prev));
                        }
                        else if (msg.type === 'inventory_updated') {
                            const { storeId, productId, isAvailable } = msg.payload;
                            setStoreAvailability(prev => ({
                                ...prev,
                                [storeId]: {
                                    ...(prev[storeId] || {}),
                                    [productId]: isAvailable
                                }
                            }));
                        }
                        else if (msg.type === 'menu_updated') {
                            syncMenuFromBackend();
                        }
                        else if (msg.type === 'config_updated') {
                            setSiteConfig(prev => mergeSiteConfig(INITIAL_SITE_CONFIG, msg.payload));
                        }
                        else if (msg.type === 'stores_updated' && msg.payload?.storePhones) {
                            setSiteConfig(prev => ({
                                ...prev,
                                storePhones: { ...(prev.storePhones || {}), ...msg.payload.storePhones }
                            }));
                        }
                        else if (msg.type === 'instagram_feed_updated') {
                            if (msg.payload && Array.isArray(msg.payload.posts)) {
                                setInstagramFeed(msg.payload.posts);
                                setIsInstagramLive(true);
                            }
                        }
                    }
                    catch (err) {
                        console.warn('SSE parse error:', err);
                    }
                };
                eventSource.onerror = () => {
                    // Reconnect gestito automaticamente da EventSource
                };
            }
            catch (e) {
                console.warn('SSE stream non disponibile:', e);
            }
        }
        // E. Sincronizzazione istantanea cross-tab nello stesso browser (BroadcastChannel + localStorage activeOrder)
        let bc = null;
        try {
            if (typeof BroadcastChannel !== 'undefined') {
                bc = new BroadcastChannel('nip_realtime_sync');
                bc.onmessage = (ev) => {
                    const payload = ev?.data;
                    if (!payload)
                        return;
                    if (payload.type === 'order_status_updated' && payload.orderId && payload.status) {
                        setOrders(prev => prev.map(o => o.id === payload.orderId ? { ...o, status: payload.status } : o));
                        setActiveOrder(prev => (prev && prev.id === payload.orderId ? { ...prev, status: payload.status } : prev));
                    }
                    else if (payload.type === 'new_order' && payload.order && mgmtSession) {
                        setOrders(prev => prev.some(o => o.id === payload.order.id) ? prev : [payload.order, ...prev]);
                    }
                };
            }
        }
        catch (e) { }
        const onStorageSync = (ev) => {
            if (ev.key === 'nip_active_order' && ev.newValue) {
                try {
                    const nextActive = JSON.parse(ev.newValue);
                    setActiveOrder(prev => (prev && nextActive && prev.id === nextActive.id && prev.status !== nextActive.status ? nextActive : prev));
                }
                catch (e) { }
            }
        };
        window.addEventListener('storage', onStorageSync);
        return () => {
            if (eventSource)
                eventSource.close();
            if (bc)
                bc.close();
            window.removeEventListener('storage', onStorageSync);
        };
    }, [mgmtSession]);
    // Filter products
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchCat = selectedCategory === 'all' || p.category === selectedCategory || (selectedCategory === 'novita' && p.isGta);
            const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
            return matchCat && matchSearch;
        });
    }, [products, selectedCategory, searchQuery]);
    // Cart Calculations
    const subtotal = useMemo(() => {
        return cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    }, [cart]);
    const adventConfig = useMemo(() => normalizeClientAdventConfig(siteConfig?.adventCalendar), [siteConfig?.adventCalendar]);
    const romeDateInfo = useMemo(() => getServerRomeDateInfo(serverClockAnchor), [serverClockAnchor, nowTick]);
    const todayAdventOffer = useMemo(() => {
        if (!adventConfig.enabled || !romeDateInfo.ready || romeDateInfo.month !== 12 || romeDateInfo.day < 1 || romeDateInfo.day > 25)
            return null;
        return adventConfig.offers.find(o => o.day === romeDateInfo.day) || null;
    }, [adventConfig, romeDateInfo.ready, romeDateInfo.month, romeDateInfo.day]);
    const getAdventOfferMedia = (offer) => {
        if (!offer)
            return { image: '/images/icons/avvento.png', isDrink: false };
        const targetId = Array.isArray(offer.targetProductIds) ? offer.targetProductIds[0] : null;
        const prodById = targetId
            ? (products.find(p => p.id === targetId) || INITIAL_PRODUCTS.find(p => p.id === targetId))
            : null;
        const prod = prodById || (offer.targetCategory
            ? (offer.targetCategory === 'drinks'
                ? (products.find(p => p.id === 'coca-cola') || INITIAL_PRODUCTS.find(p => p.id === 'coca-cola') || products.find(p => p.category === 'drinks') || INITIAL_PRODUCTS.find(p => p.category === 'drinks'))
                : (products.find(p => p.category === offer.targetCategory) || INITIAL_PRODUCTS.find(p => p.category === offer.targetCategory)))
            : null);
        if (prod && prod.image) {
            return { image: prod.image, isDrink: prod.category === 'drinks' };
        }
        return {
            image: (offer.targetCategory && CATEGORY_MASCOT_MAP?.[offer.targetCategory]) || '/images/icons/avvento.png',
            isDrink: false
        };
    };
    const adventRafRef = useRef(null);
    const updateAdventCarouselScales = () => {
        const container = adventCarouselRef.current;
        if (!container)
            return;
        const centerX = container.scrollLeft + container.clientWidth / 2;
        const cards = container.querySelectorAll('[data-advent-day]');
        cards.forEach((card) => {
            const cardWidth = card.offsetWidth || 220;
            const cardCenter = card.offsetLeft + cardWidth / 2;
            const dist = Math.abs(cardCenter - centerX) / (cardWidth + 12);
            const t = Math.max(0, 1 - dist / 1.45);
            const ease = t * t * (3 - 2 * t);
            const scale = 0.85 + 0.15 * ease;
            const isPastCard = card.getAttribute('data-advent-past') === 'true';
            const baseOp = isPastCard ? 0.52 : 0.76;
            const op = baseOp + (1 - baseOp) * ease;
            card.style.transform = `scale(${scale.toFixed(3)})`;
            card.style.opacity = op.toFixed(3);
            card.style.zIndex = String(Math.round(10 + ease * 20));
        });
    };
    const scheduleAdventCarouselScale = () => {
        if (adventRafRef.current)
            cancelAnimationFrame(adventRafRef.current);
        adventRafRef.current = requestAnimationFrame(updateAdventCarouselScales);
    };
    const centerAdventDayCard = (dayNum, behavior = 'smooth') => {
        const container = adventCarouselRef.current;
        if (!container || !dayNum)
            return;
        const card = container.querySelector(`[data-advent-day="${dayNum}"]`);
        if (!card)
            return;
        const targetLeft = Math.max(0, card.offsetLeft - container.clientWidth / 2 + card.offsetWidth / 2);
        container.scrollTo({ left: targetLeft, behavior });
        requestAnimationFrame(updateAdventCarouselScales);
    };
    useEffect(() => {
        if (!romeDateInfo.ready || romeDateInfo.month !== 12)
            return;
        const timer = setTimeout(() => {
            centerAdventDayCard(romeDateInfo.day, 'auto');
            updateAdventCarouselScales();
        }, 80);
        const onResize = () => updateAdventCarouselScales();
        window.addEventListener('resize', onResize);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', onResize);
            if (adventRafRef.current)
                cancelAnimationFrame(adventRafRef.current);
        };
    }, [romeDateInfo.ready, romeDateInfo.month, romeDateInfo.day]);
    // Validazione live lato SERVER del codice Avvento (anti-manomissione orario / prezzi / condizioni)
    useEffect(() => {
        const clean = String(promoCode || '').trim().toUpperCase();
        if (!clean) {
            setServerPromoEval(null);
            return;
        }
        let cancelled = false;
        const controller = new AbortController();
        fetch('/api/advent/validate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
                promoCode: clean,
                storeId: selectedStoreId || 'catania',
                orderType,
                scheduledSlot: orderTiming === 'scheduled' ? scheduledSlot : null,
                items: cart.map(it => ({
                    id: it.productId,
                    productId: it.productId,
                    name: it.name,
                    quantity: it.quantity,
                    size: it.size || null,
                    friesOption: it.friesOption || null,
                    drinkOption: it.drinkOption || null,
                    dietOption: it.dietOption || null,
                    extras: it.extras || [],
                    removed: it.removed || []
                }))
            })
        })
            .then(res => res.json())
            .then(data => {
            if (cancelled)
                return;
            if (data?.serverTime && Number.isFinite(data.serverTime.serverUtcMs)) {
                setServerClockAnchor({ ...data.serverTime, perfAtFetch: performance.now() });
            }
            setServerPromoEval(data || null);
        })
            .catch(() => { });
        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [promoCode, cart, selectedStoreId, orderType, orderTiming, scheduledSlot]);
    const adventEval = useMemo(() => {
        if (!promoCode)
            return { applied: false, discount: 0, freeDelivery: false, error: '', offer: null };
        if (serverPromoEval) {
            return {
                applied: Boolean(serverPromoEval.valid),
                discount: Number(serverPromoEval.discount || 0),
                freeDelivery: Boolean(serverPromoEval.freeDelivery),
                error: serverPromoEval.error || '',
                offer: serverPromoEval.offer || todayAdventOffer || null
            };
        }
        return { applied: false, discount: 0, freeDelivery: false, error: '', offer: todayAdventOffer || null };
    }, [promoCode, serverPromoEval, todayAdventOffer]);
    const discountAmount = adventEval.applied ? adventEval.discount : 0;
    const deliveryFee = adventEval.applied && adventEval.freeDelivery
        ? 0
        : (orderType === 'domicilio' ? (subtotal >= 25 ? 0 : 2.50) : 0);
    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount + deliveryFee) * 100) / 100);
    const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    // Auto-purge stale/expired promo if localStorage held yesterday's Advent offer
    useEffect(() => {
        if (!romeDateInfo.ready || !promoCode)
            return;
        const activeTodayCode = todayAdventOffer?.promoCode || '';
        if (!activeTodayCode || promoCode !== activeTodayCode) {
            setPromoCode('');
            setServerPromoEval(null);
            try {
                localStorage.removeItem('nip_advent_promo');
            }
            catch (e) { }
        }
    }, [romeDateInfo.ready, promoCode, todayAdventOffer]);
    const handleApplyPromoCode = (rawCode, opts = {}) => {
        const clean = String(rawCode || '').trim().toUpperCase();
        setPromoCode(clean);
        if (!clean)
            setServerPromoEval(null);
        try {
            if (clean)
                localStorage.setItem('nip_advent_promo', clean);
            else
                localStorage.removeItem('nip_advent_promo');
        }
        catch (e) { }
        if (clean && opts.announce !== false) {
            if (todayAdventOffer && clean === todayAdventOffer.promoCode) {
                showClientToast(`✓ ${t('Offerta di oggi attivata! Lo sconto verrà applicato in cassa', 'Today’s offer activated! Discount applied in checkout')}`);
            }
            else {
                showClientToast(`⏳ ${t('Verifica offerta sul server...', 'Checking offer on server...')}`);
            }
        }
    };
    const [clientToast, setClientToast] = useState(null);
    const clientToastTimerRef = useRef(null);
    const showClientToast = (message) => {
        if (clientToastTimerRef.current)
            clearTimeout(clientToastTimerRef.current);
        const id = Date.now();
        setClientToast({ id, message });
        clientToastTimerRef.current = setTimeout(() => {
            setClientToast(prev => (prev && prev.id === id ? null : prev));
        }, 2200);
    };
    const isProductCustomizable = (prod) => {
        if (!prod)
            return false;
        if (prod.category === 'combo' || prod.isCombo || prod.category === 'burgers' || prod.category === 'novita')
            return true;
        if (Array.isArray(prod.sizeOptions) && prod.sizeOptions.length > 1)
            return true;
        if (Array.isArray(prod.removableIngredients) && prod.removableIngredients.length > 0)
            return true;
        if (Array.isArray(prod.extraToppings) && prod.extraToppings.length > 0)
            return true;
        return false;
    };
    const handleAddToCart = (customizedItem, opts = { openCart: true }) => {
        const itemWithImage = {
            ...customizedItem,
            image: customizedItem.image || getItemImage(customizedItem)
        };
        setCart(prev => {
            const existingIdx = prev.findIndex(item => item.productId === itemWithImage.productId &&
                item.size === itemWithImage.size &&
                (item.friesOption || null) === (itemWithImage.friesOption || null) &&
                (item.drinkOption || null) === (itemWithImage.drinkOption || null) &&
                (item.dietOption || null) === (itemWithImage.dietOption || null) &&
                JSON.stringify([...(item.removed || [])].sort()) === JSON.stringify([...(itemWithImage.removed || [])].sort()) &&
                JSON.stringify([...(item.extras || [])].sort()) === JSON.stringify([...(itemWithImage.extras || [])].sort()) &&
                item.notes === itemWithImage.notes);
            if (existingIdx > -1) {
                const next = [...prev];
                next[existingIdx].quantity += itemWithImage.quantity;
                return next;
            }
            else {
                return [...prev, { ...itemWithImage, cartId: Date.now() + Math.random().toString(36).substr(2, 4) }];
            }
        });
        setSelectedProduct(null);
        if (opts?.openCart !== false) {
            setIsCartOpen(true);
        }
    };
    const handleQuickAddToCart = (product, storeOverride = selectedStoreId) => {
        if (!product || !storeOverride)
            return;
        if (!isProductAvailableAtStore(product.id, storeOverride))
            return;
        const unitPrice = getStorePrice(product, storeOverride) ?? (parseFloat(product.price) || 0);
        const defaultSize = product.sizeOptions?.find(s => s.default)?.label || product.sizeOptions?.[0]?.label || null;
        handleAddToCart({
            productId: product.id,
            name: product.name,
            image: product.image,
            size: defaultSize,
            dietOption: product.category === 'burgers' ? 'Classico' : null,
            friesOption: null,
            drinkOption: null,
            removed: [],
            extras: [],
            notes: '',
            unitPrice,
            quantity: 1,
            storeId: storeOverride
        }, { openCart: false });
        showClientToast(`✓ ${trLabel(product.name)} ${t('aggiunto al carrello', 'added to cart')}`);
    };
    const handleUpdateCartQuantity = (cartId, delta) => {
        setCart(prev => prev.map(item => {
            if (item.cartId === cartId) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: Math.min(20, newQty) } : null;
            }
            return item;
        }).filter(Boolean));
    };
    const handleStartPayment = (e) => {
        e.preventDefault();
        const liveSched = selectedStoreId ? getStoreScheduleStatus(selectedStoreId, new Date(), orderType) : null;
        const liveSlots = selectedStoreId ? getTodayReservationSlots(selectedStoreId, orderType, new Date()) : [];
        const isScheduledOrder = orderTiming === 'scheduled';
        if (isScheduledOrder) {
            if (liveSched?.isWip) {
                alert(liveSched.errorMessage);
                return;
            }
            if (!scheduledSlot || !liveSlots.some(s => s.value === scheduledSlot)) {
                alert(t('Seleziona una fascia oraria valida per oggi (le fasce già trascorse non sono più prenotabili).', 'Please select a valid time slot for today.'));
                return;
            }
            if (!isOnlinePaymentMethod(paymentMethod)) {
                alert(t('Per prenotare una fascia oraria oggi è obbligatorio pagare subito online (Carta, Apple Pay / Google Pay o PayPal). Contanti e pagamento alla consegna non sono consentiti per evitare overbooking.', 'Same-day reservations require instant online payment (Card, Apple Pay / Google Pay or PayPal). Cash / pay-on-delivery is not allowed to prevent overbooking.'));
                return;
            }
        }
        else if (liveSched && !liveSched.isOpen) {
            alert(liveSched.errorMessage);
            return;
        }
        if (orderType === 'domicilio') {
            const coverage = checkDeliveryCoverage(selectedStoreId, deliveryCap, deliveryStreet);
            if (!coverage.isDeliverable) {
                alert(coverage.message || 'Indirizzo fuori dal raggio di consegna di 5 km. Seleziona Ritiro in Sede.');
                return;
            }
        }
        // 1. Sanitizzazione & Validazione input
        const cleanName = customerName.replace(/[<>]/g, '').trim().slice(0, 60);
        const emailCheck = validateClientEmail(customerEmail);
        const phoneCheck = validateClientPhoneNumber(customerPhone);
        if (!cleanName) {
            alert('Inserisci il tuo Nome e Cognome per l\'ordine.');
            return;
        }
        if (!emailCheck.valid) {
            alert(emailCheck.error);
            return;
        }
        const cleanEmail = emailCheck.normalized;
        if (!phoneCheck.valid) {
            alert(phoneCheck.error);
            return;
        }
        const cleanPhone = phoneCheck.normalized;
        let cleanAddress = null;
        if (orderType === 'domicilio') {
            const cleanStreet = deliveryStreet.replace(/[<>]/g, '').trim().slice(0, 80);
            const cleanCivico = deliveryCivico.replace(/[<>]/g, '').trim().slice(0, 10);
            const cleanCap = deliveryCap.replace(/[^\d]/g, '').trim().slice(0, 5);
            const cleanExtra = deliveryExtra.replace(/[<>]/g, '').trim().slice(0, 60);
            if (!cleanStreet) {
                alert('Inserisci la Via / Piazza per la consegna a domicilio.');
                return;
            }
            if (!cleanCivico) {
                alert('Il Numero Civico è obbligatorio. Inserisci il civico di consegna.');
                return;
            }
            if (!cleanCap || cleanCap.length !== 5) {
                alert('Il CAP di 5 cifre è obbligatorio (es. 95124, 20123, 40121).');
                return;
            }
            cleanAddress = `${cleanStreet}, ${cleanCivico} - CAP ${cleanCap}${cleanExtra ? ' (' + cleanExtra + ')' : ''}`;
        }
        if (cart.length === 0) {
            alert('Il carrello è vuoto.');
            return;
        }
        // Richiedi permesso notifiche browser sul click utente per avvisare quando l'ordine è pronto
        if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
            requestBrowserNotificationPermission();
        }
        // 2. Protezione Anti-Tampering Prezzi:
        // Ricalcola il totale direttamente dal listino ufficiale (INITIAL_PRODUCTS)
        // applicando il moltiplicatore della sede scelta, indipendentemente da eventuali modifiche client-side
        const currentStore = STORE_LOCATIONS.find(s => s.id === selectedStoreId) || STORE_LOCATIONS[0];
        const storeMult = currentStore.priceMultiplier || 1.0;
        const verifiedItems = cart.map(item => {
            const canonical = products.find(p => p.id === item.productId) || INITIAL_PRODUCTS.find(p => p.id === item.productId);
            if (!canonical) {
                return {
                    name: (item.name || 'Prodotto').replace(/[<>]/g, '').slice(0, 50),
                    quantity: Math.max(1, Math.min(20, parseInt(item.quantity, 10) || 1)),
                    size: item.size || null,
                    removed: (item.removed || []).slice(0, 10),
                    extras: [],
                    notes: (item.notes || '').replace(/[<>]/g, '').slice(0, 150),
                    price: 0
                };
            }
            const baseP = getStorePrice(canonical, selectedStoreId) != null
                ? getStorePrice(canonical, selectedStoreId)
                : applyStoreMultiplier(canonical.price, storeMult);
            const isCombo = canonical.category === 'combo';
            const hasBurgerOpts = isCombo || canonical.category === 'burgers';
            const friesOpt = isCombo ? MENU_FRIES_OPTIONS.find(f => f.label === item.friesOption) : null;
            const friesP = friesOpt ? applyStoreMultiplier(friesOpt.priceDelta, storeMult) : 0;
            const drinkOpt = isCombo ? MENU_DRINK_OPTIONS.find(d => d.label === item.drinkOption) : null;
            const drinkP = drinkOpt ? applyStoreMultiplier(drinkOpt.priceDelta, storeMult) : 0;
            const sizeOpt = canonical.sizeOptions?.find(s => s.label === item.size);
            const sizeP = sizeOpt ? applyStoreMultiplier(sizeOpt.priceDelta, storeMult) : 0;
            const dietOpt = hasBurgerOpts ? BURGER_DIET_OPTIONS.find(d => d.label === item.dietOption) : null;
            const dietP = dietOpt ? applyStoreMultiplier(dietOpt.priceDelta, storeMult) : 0;
            const allowedExtras = (canonical.extraToppings && canonical.extraToppings.length > 0)
                ? canonical.extraToppings
                : (hasBurgerOpts ? BURGER_EXTRAS_LIST : []);
            const extrasP = (item.extras || []).reduce((sum, extraName) => {
                const foundExtra = allowedExtras.find(ex => ex.name === extraName);
                return sum + (foundExtra ? applyStoreMultiplier(foundExtra.price, storeMult) : 0);
            }, 0);
            const verifiedUnitPrice = Math.max(0, Math.round((baseP + friesP + drinkP + sizeP + dietP + extrasP) * 100) / 100);
            return {
                id: canonical.id,
                name: canonical.name,
                quantity: Math.max(1, Math.min(20, parseInt(item.quantity, 10) || 1)),
                friesOption: isCombo ? (friesOpt?.label || MENU_FRIES_OPTIONS[0].label) : null,
                drinkOption: isCombo ? (drinkOpt?.label || MENU_DRINK_OPTIONS[0].label) : null,
                size: item.size || null,
                dietOption: hasBurgerOpts ? (dietOpt?.label || BURGER_DIET_OPTIONS[0].label) : null,
                removed: (item.removed || []).slice(0, 10),
                extras: (item.extras || []).slice(0, 12),
                notes: (item.notes || '').replace(/[<>]/g, '').slice(0, 150),
                price: verifiedUnitPrice
            };
        });
        const verifiedSubtotal = verifiedItems.reduce((sum, it) => sum + (it.price * it.quantity), 0);
        const verifiedDeliveryFee = orderType === 'domicilio' ? (verifiedSubtotal >= 25 ? 0 : 2.50) : 0;
        const verifiedTotal = Math.max(0, verifiedSubtotal + verifiedDeliveryFee);
        setPaymentStep('processing');
        const orderPayload = {
            storeId: currentStore.id,
            storeName: currentStore.name,
            orderType,
            isScheduled: isScheduledOrder,
            scheduledSlot: isScheduledOrder ? scheduledSlot : null,
            address: orderType === 'domicilio' ? cleanAddress : null,
            deliveryCap: orderType === 'domicilio' ? deliveryCap : null,
            deliveryExtra: orderType === 'domicilio' ? deliveryExtra : null,
            customerName: cleanName,
            customerEmail: cleanEmail,
            customerPhone: cleanPhone,
            paymentMethod,
            promoCode: promoCode ? promoCode.trim().toUpperCase() : '',
            items: verifiedItems
        };
        const finalizeOrder = (confirmedOrder) => {
            setTimeout(() => {
                setPaymentStep('success');
                if (window.confetti) {
                    window.confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
                }
                setOrders(prev => {
                    if (prev.some(o => o.id === confirmedOrder.id))
                        return prev;
                    return [confirmedOrder, ...prev];
                });
                setActiveOrder(confirmedOrder);
                try {
                    if (typeof BroadcastChannel !== 'undefined') {
                        const bc = new BroadcastChannel('nip_realtime_sync');
                        bc.postMessage({ type: 'new_order', order: confirmedOrder });
                        bc.close();
                    }
                }
                catch (e) { }
                playNotificationSound();
                setTimeout(() => {
                    setCart([]);
                    setIsCheckoutOpen(false);
                    setPaymentStep('input');
                    setViewMode('client');
                    setIsTrackerOpen(true);
                }, 1800);
            }, 1200);
        };
        // Salvataggio validato nel Database Backend (nessun bypass client-side in caso di rifiuto server)
        fetch('/api/orders', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderPayload)
        })
            .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.order) {
                if (data.checkoutUrl) {
                    try {
                        sessionStorage.setItem('nip_pending_stripe_order', JSON.stringify({
                            id: data.order.id,
                            trackingToken: data.order.trackingToken
                        }));
                    }
                    catch (e) { }
                    setPaymentStep('input');
                    window.location.href = data.checkoutUrl;
                    return;
                }
                finalizeOrder(data.order);
            }
            else {
                setPaymentStep('input');
                alert(data.error || 'Impossibile completare l\'ordine sul server.');
            }
        })
            .catch(err => {
            setPaymentStep('input');
            alert('Errore di connessione durante l\'invio dell\'ordine. Riprova.');
        });
    };
    const handleUpdateOrderStatus = (orderId, newStatus) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        if (activeOrder && activeOrder.id === orderId) {
            setActiveOrder(prev => ({ ...prev, status: newStatus }));
        }
        try {
            if (typeof BroadcastChannel !== 'undefined') {
                const bc = new BroadcastChannel('nip_realtime_sync');
                bc.postMessage({ type: 'order_status_updated', orderId, status: newStatus });
                bc.close();
            }
        }
        catch (e) { }
        const statusHeaders = { 'Content-Type': 'application/json' };
        const tok = getAdminToken();
        if (tok)
            statusHeaders['Authorization'] = 'Bearer ' + tok;
        fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: statusHeaders,
            body: JSON.stringify({ status: newStatus })
        })
            .then(r => r.json().catch(() => ({})))
            .then(data => {
            if (data?.success && data.refundStatus) {
                setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...data } : o));
                if (activeOrder && activeOrder.id === orderId) {
                    setActiveOrder(prev => ({ ...prev, ...data }));
                }
            }
        })
            .catch(e => console.warn('Status sync warning:', e));
    };
    const handleRefundOrder = async (orderId, amount = null, reason = '') => {
        const reqHeaders = { 'Content-Type': 'application/json' };
        const tok = getAdminToken();
        if (tok)
            reqHeaders['Authorization'] = 'Bearer ' + tok;
        try {
            const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/refund`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: reqHeaders,
                body: JSON.stringify({ amount, reason })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                alert(data.error || 'Impossibile completare il rimborso.');
                return;
            }
            const patch = {
                status: data.status,
                paymentStatus: data.paymentStatus,
                refundStatus: data.refundStatus,
                refundAmount: data.refundAmount,
                refundReason: data.refundReason,
                refundId: data.refundId,
                refundedAt: data.refundedAt,
                refundedBy: data.refundedBy,
            };
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...patch } : o));
            if (activeOrder && activeOrder.id === orderId) {
                setActiveOrder(prev => ({ ...prev, ...patch }));
            }
            if (selectedStoreId)
                fetchSlotAvailability(selectedStoreId);
        }
        catch (err) {
            alert('Errore di connessione durante il rimborso.');
        }
    };
    const handleCancelActiveOrder = async () => {
        if (!activeOrder)
            return;
        const isPaidOnline = ['PAID', 'PARTIAL_REFUNDED'].includes(activeOrder.paymentStatus);
        const confirmText = isPaidOnline
            ? t(`Vuoi annullare l'ordine #${activeOrder.id}? Verrà emesso un rimborso automatico di €${(activeOrder.total || 0).toFixed(2)}.`, `Cancel order #${activeOrder.id}? An automatic refund of €${(activeOrder.total || 0).toFixed(2)} will be issued.`)
            : t(`Vuoi annullare l'ordine #${activeOrder.id}?`, `Cancel order #${activeOrder.id}?`);
        if (!window.confirm(confirmText))
            return;
        try {
            const res = await fetch(`/api/orders/${encodeURIComponent(activeOrder.id)}/cancel`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ trackingToken: activeOrder.trackingToken, reason: 'Annullato dal cliente prima della preparazione' })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                alert(data.error || t('Impossibile annullare l\'ordine.', 'Unable to cancel the order.'));
                return;
            }
            const patch = {
                status: data.status,
                paymentStatus: data.paymentStatus,
                refundStatus: data.refundStatus,
                refundAmount: data.refundAmount,
                refundReason: data.refundReason,
                refundId: data.refundId,
                refundedAt: data.refundedAt,
            };
            setActiveOrder(prev => ({ ...prev, ...patch }));
            setOrders(prev => prev.map(o => o.id === activeOrder.id ? { ...o, ...patch } : o));
            if (selectedStoreId)
                fetchSlotAvailability(selectedStoreId);
        }
        catch (e) {
            alert(t('Errore di connessione.', 'Connection error.'));
        }
    };
    // Verifica disponibilità manuale specifica per sede
    const isProductAvailableAtStore = (productId, storeId) => {
        if (!storeId)
            return true;
        if (storeAvailability[storeId] && storeAvailability[storeId][productId] !== undefined) {
            return storeAvailability[storeId][productId];
        }
        const prod = products.find(p => p.id === productId);
        return prod ? (prod.available !== false) : true;
    };
    const handleToggleStoreProductAvailability = (storeId, productId) => {
        setStoreAvailability(prev => {
            const storeMap = prev[storeId] || {};
            const current = storeMap[productId] !== undefined
                ? storeMap[productId]
                : (products.find(p => p.id === productId)?.available !== false);
            const nextVal = !current;
            const availHeaders = { 'Content-Type': 'application/json' };
            const tok = getAdminToken();
            if (tok)
                availHeaders['Authorization'] = 'Bearer ' + tok;
            fetch(`/api/stores/${encodeURIComponent(storeId)}/availability`, {
                method: 'PATCH',
                credentials: 'same-origin',
                headers: availHeaders,
                body: JSON.stringify({ productId, isAvailable: nextVal })
            }).catch(e => console.warn('Availability sync warning:', e));
            const next = {
                ...prev,
                [storeId]: {
                    ...storeMap,
                    [productId]: nextVal
                }
            };
            localStorage.setItem('nip_store_availability', JSON.stringify(next));
            return next;
        });
    };
    const getAdminToken = () => {
        return mgmtSession?.token || '';
    };
    const handleSaveProduct = async (productData) => {
        const token = getAdminToken();
        const reqHeaders = { 'Content-Type': 'application/json' };
        if (token)
            reqHeaders['Authorization'] = 'Bearer ' + token;
        try {
            const res = await fetch('/api/menu', {
                method: 'POST',
                credentials: 'same-origin',
                headers: reqHeaders,
                body: JSON.stringify({
                    product: productData,
                    prices: productData.storePrices || {}
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || data.error) {
                return { error: data.error || `Errore server salvataggio (HTTP ${res.status})` };
            }
        }
        catch (err) {
            return { error: 'Errore di connessione al server: ' + err.message };
        }
        setProducts(prev => {
            const exists = prev.some(p => p.id === productData.id);
            let updated;
            if (exists) {
                updated = prev.map(p => p.id === productData.id ? { ...p, ...productData } : p);
            }
            else {
                updated = [productData, ...prev];
            }
            localStorage.setItem('nip_products_v6', JSON.stringify(updated));
            return updated;
        });
        return { success: true };
    };
    const handleDeleteProduct = async (productId) => {
        if (!window.confirm('Sei sicuro di voler eliminare questo prodotto dal catalogo?'))
            return;
        const token = getAdminToken();
        const reqHeaders = {};
        if (token)
            reqHeaders['Authorization'] = 'Bearer ' + token;
        try {
            const res = await fetch(`/api/menu/${encodeURIComponent(productId)}`, {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: reqHeaders
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || data.error) {
                alert(data.error || `Errore eliminazione prodotto (HTTP ${res.status})`);
                return;
            }
        }
        catch (err) {
            alert('Errore di rete durante eliminazione: ' + err.message);
            return;
        }
        setProducts(prev => {
            const updated = prev.filter(p => p.id !== productId);
            localStorage.setItem('nip_products_v6', JSON.stringify(updated));
            return updated;
        });
    };
    const handleResetMenu = async () => {
        if (!window.confirm('Ripristinare il catalogo originale di fabbrica? Le modifiche andranno perse.'))
            return;
        const token = getAdminToken();
        const reqHeaders = { 'Content-Type': 'application/json' };
        if (token)
            reqHeaders['Authorization'] = 'Bearer ' + token;
        try {
            const res = await fetch('/api/menu/reset', {
                method: 'POST',
                credentials: 'same-origin',
                headers: reqHeaders,
                body: JSON.stringify({ products: INITIAL_PRODUCTS })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || data.error) {
                alert(data.error || `Errore ripristino menù (HTTP ${res.status})`);
                return;
            }
        }
        catch (err) {
            alert('Errore di rete durante ripristino menù: ' + err.message);
            return;
        }
        setProducts(INITIAL_PRODUCTS);
        localStorage.removeItem('nip_products_v6');
    };
    const handleSaveSiteConfig = (newConfig) => {
        setSiteConfig(newConfig);
        localStorage.setItem('nip_site_config_v4', JSON.stringify(newConfig));
        const token = getAdminToken();
        const reqHeaders = { 'Content-Type': 'application/json' };
        if (token)
            reqHeaders['Authorization'] = 'Bearer ' + token;
        fetch('/api/config', {
            method: 'POST',
            credentials: 'same-origin',
            headers: reqHeaders,
            body: JSON.stringify(newConfig)
        }).catch(e => console.warn('Config sync warning:', e));
        if (newConfig?.storePhones) {
            fetch('/api/stores/phones', {
                method: 'POST',
                credentials: 'same-origin',
                headers: reqHeaders,
                body: JSON.stringify({ storePhones: newConfig.storePhones })
            }).catch(e => console.warn('Store phones sync warning:', e));
        }
    };
    const handleResetSiteConfig = () => {
        if (!window.confirm('Ripristinare tutti i contenuti e le foto del sito ai valori originali?'))
            return;
        handleSaveSiteConfig({
            ...INITIAL_SITE_CONFIG,
            adventCalendar: siteConfig?.adventCalendar || INITIAL_SITE_CONFIG.adventCalendar
        });
        localStorage.removeItem('nip_site_config_v4');
    };
    const scrollToSection = (id) => {
        setViewMode('client');
        setActiveSection(id);
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };
    const exitMgmtToClient = () => {
        const h = (window.location.hash || '').toLowerCase();
        if (h === '#admin' || h === '#gestione' || h.startsWith('#admin')) {
            history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        setViewMode('client');
    };
    // VISTE SCHERMATE DEDICATE GESTIONE (SEPARATE DALL'APP CLIENTE)
    if (viewMode === 'admin_login') {
        return (React.createElement(ManagementLoginView, { onLoginSuccess: handleMgmtLoginSuccess, onBackToStore: exitMgmtToClient }));
    }
    if (viewMode === 'admin_dashboard') {
        if (!mgmtSession) {
            return (React.createElement(ManagementLoginView, { onLoginSuccess: handleMgmtLoginSuccess, onBackToStore: exitMgmtToClient }));
        }
        return (React.createElement(ManagementDashboardView, { session: mgmtSession, orders: orders, kdsSyncStatus: kdsSyncStatus, nowTick: nowTick, onUpdateOrderStatus: handleUpdateOrderStatus, onRefundOrder: handleRefundOrder, products: products, storeAvailability: storeAvailability, onToggleStoreProductAvailability: handleToggleStoreProductAvailability, onSaveProduct: handleSaveProduct, onDeleteProduct: handleDeleteProduct, onResetMenu: handleResetMenu, siteConfig: siteConfig, onSaveSiteConfig: handleSaveSiteConfig, onResetSiteConfig: handleResetSiteConfig, soundEnabled: soundEnabled, onToggleSound: () => setSoundEnabled(!soundEnabled), onLogout: handleMgmtLogout, onSwitchToClient: exitMgmtToClient }));
    }
    return (React.createElement(LangContext.Provider, { value: { lang, setLang: toggleLang, t, trLabel, trSiteText } },
        React.createElement("div", { className: "min-h-screen flex flex-col bg-[#0C0E12] text-zinc-100 antialiased font-sans" },
            React.createElement("div", { className: "fixed top-0 left-0 right-0 z-50 h-1.5 bg-black/30 pointer-events-none" },
                React.createElement("div", { className: "h-full bg-gradient-to-r from-[#ffee00] via-amber-300 to-[#ffee00] transition-all duration-100 shadow-[0_0_14px_rgba(255,238,0,0.9)]", style: { width: `${scrollProgress}%` } })),
            React.createElement("header", { className: `fixed top-1.5 left-0 right-0 z-40 transition-all duration-300 max-md:top-2.5 max-md:left-2.5 max-md:right-2.5 max-md:rounded-[26px] ${isScrolled
                    ? `glass-scrolled py-3 max-md:py-1.5 mobile-liquid-glass-light`
                    : `bg-transparent py-5 max-md:py-1.5 mobile-liquid-glass`}` },
                React.createElement("div", { className: "max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4" },
                    React.createElement("div", { onClick: () => { setViewMode('client'); window.scrollTo({ top: 0, behavior: 'smooth' }); }, className: "flex items-center gap-2 cursor-pointer group py-0.5 shrink-0", title: "Nip Burger - Smash In Town" },
                        React.createElement("img", { src: siteConfig?.logoUrl || "/logo.png", alt: siteConfig?.brandName || "Nip Burger - Smash In Town", className: "h-9 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-md select-none" })),
                    React.createElement("nav", { className: "hidden md:flex items-center gap-4 lg:gap-8" }, [
                        { name: t('Menu', 'Menu'), id: 'menu', icon: '🍔' },
                        ...(adventConfig.enabled ? [{ name: t('Avvento', 'Advent'), id: 'avvento', isAdvent: true }] : []),
                        { name: t('Novità GTA VI', 'GTA VI Specials'), id: 'novita', icon: '🌴', isGta: true },
                        { name: t('Storia', 'Our Story'), id: 'storia', icon: '📖' },
                        { name: t('Dove Trovarci', 'Locations'), id: 'dove-trovarci', icon: '📍' },
                        { name: t('Contatti', 'Contact'), id: 'contatti', icon: '💬' },
                    ].map(link => (React.createElement("button", { key: link.id, onClick: () => {
                            if (link.id === 'novita') {
                                setSelectedCategory('novita');
                                scrollToSection('menu');
                                return;
                            }
                            scrollToSection(link.id);
                        }, className: `relative py-1 text-xs lg:text-sm font-bold tracking-wide transition-all group whitespace-nowrap ${link.isGta
                            ? 'text-[#e36468] hover:text-[#f9af6e] font-extrabold'
                            : link.isAdvent
                                ? (isScrolled ? 'text-red-700 hover:text-red-900 font-extrabold' : 'text-[#ffee00] hover:text-amber-200 font-extrabold')
                                : (isScrolled ? 'text-zinc-800 hover:text-black' : 'text-zinc-200 hover:text-white')}` },
                        React.createElement("span", { className: "flex items-center gap-1.5" },
                            link.isAdvent && (React.createElement("span", { "aria-hidden": "true", className: "bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-sm" }, romeDateInfo.ready ? String(romeDateInfo.day).padStart(2, '0') : '••')),
                            link.isGta && (React.createElement("span", { className: "bg-gradient-to-r from-[#8d4475] via-[#e36468] to-[#f9af6e] text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-sm" }, "VI")),
                            React.createElement("span", null, link.name)),
                        React.createElement("span", { className: `absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-300 group-hover:w-full ${link.isGta ? 'bg-gradient-to-r from-[#8d4475] via-[#e36468] to-[#f9af6e]' : link.isAdvent ? 'bg-red-500' : 'bg-[#ffee00]'}` }))))),
                    React.createElement("div", { className: "flex items-center gap-1.5 sm:gap-3" },
                        React.createElement("button", { type: "button", onClick: () => setIsLocationModalOpen(true), className: `sm:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-all border max-w-[140px] cursor-pointer active:scale-95 ${selectedStoreId
                                ? (isScrolled ? 'bg-amber-50/90 border-amber-300 text-amber-900' : 'bg-white/10 border-white/20 text-amber-300')
                                : 'bg-[#ffee00] text-black font-black border-black/10 animate-pulse'}` },
                            React.createElement(NipIcon, { name: "location", className: "w-3.5 h-3.5 shrink-0" }),
                            React.createElement("span", { className: "truncate" }, selectedStoreId
                                ? (STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name || t('Sede', 'Store'))
                                : t('Scegli Sede', 'Store'))),
                        React.createElement("button", { type: "button", onClick: () => toggleLang(lang === 'it' ? 'en' : 'it'), className: `sm:hidden px-2.5 py-1.5 rounded-full text-[10px] font-black border transition-all active:scale-95 cursor-pointer ${isScrolled
                                ? 'bg-zinc-100/90 border-zinc-300 text-zinc-900'
                                : 'bg-white/10 border-white/20 text-white'}`, "aria-label": "Cambia lingua" }, lang.toUpperCase()),
                        mgmtSession && (React.createElement("button", { type: "button", onClick: () => setViewMode(viewMode === 'admin_dashboard' ? 'client' : 'admin_dashboard'), className: "sm:hidden p-1.5 rounded-full text-xs font-black bg-[#ffee00] text-black border border-black/10 shadow-sm cursor-pointer active:scale-95", title: "Pannello Staff" }, "\u26A1")),
                        React.createElement("button", { onClick: () => setIsLocationModalOpen(true), className: `hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs transition-all border ${selectedStoreId
                                ? (isScrolled ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold hover:bg-amber-100' : 'bg-zinc-800/80 border-amber-500/40 text-amber-300 font-bold hover:bg-zinc-700')
                                : 'bg-[#ffee00] hover:bg-[#ffe600] text-black font-black shadow-md border-black/10 animate-pulse'}`, title: "Seleziona la tua sede e la modalit\u00E0 d'ordine per vedere i prezzi" },
                            React.createElement(NipIcon, { name: "location", className: "w-3.5 h-3.5" }),
                            React.createElement("span", { className: "inline-flex items-center gap-1" }, selectedStoreId
                                ? React.createElement(IconText, { text: `${STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name} • ${orderType === 'asporto' ? t('🛍️ Ritiro', '🛍️ Pickup') : t('🛵 Consegna', '🛵 Delivery')}`, iconClass: "w-3.5 h-3.5" })
                                : t('Scegli Sede & Ordine', 'Choose Store & Order'))),
                        React.createElement("div", { className: `hidden sm:flex items-center p-0.5 rounded-full border text-[11px] font-black transition-all ${isScrolled
                                ? 'bg-zinc-100 border-zinc-300 text-zinc-800'
                                : 'bg-zinc-900/80 border-zinc-700 text-zinc-200'}`, role: "group", "aria-label": "Language selector" },
                            React.createElement("button", { type: "button", onClick: () => toggleLang('it'), className: `px-2 py-1 rounded-full transition-all cursor-pointer ${lang === 'it' ? 'bg-[#ffee00] text-black shadow-sm' : 'hover:opacity-80'}`, title: "Italiano" }, "IT"),
                            React.createElement("button", { type: "button", onClick: () => toggleLang('en'), className: `px-2 py-1 rounded-full transition-all cursor-pointer ${lang === 'en' ? 'bg-[#ffee00] text-black shadow-sm' : 'hover:opacity-80'}`, title: "English" }, "EN")),
                        mgmtSession && (React.createElement("button", { onClick: () => setViewMode(viewMode === 'admin_dashboard' ? 'client' : 'admin_dashboard'), className: "hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#ffee00] text-black shadow-md border border-black/10 hover:bg-[#ffe600] transition-all cursor-pointer", title: "Pannello di Gestione Attivo" },
                            React.createElement("span", null, "\u26A1"),
                            React.createElement("span", null, viewMode === 'admin_dashboard' ? 'Sito Cliente' : (mgmtSession.role === 'superadmin' ? 'Superadmin OS' : `Staff ${mgmtSession.storeName}`)))),
                        React.createElement("div", { className: "relative", ref: cartDropdownRef },
                            React.createElement("button", { type: "button", onClick: () => {
                                    setIsCartOpen(prev => !prev);
                                }, className: `relative p-2.5 rounded-full transition-all border flex items-center justify-center cursor-pointer ${isScrolled
                                    ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-900 border-zinc-300'
                                    : 'bg-zinc-900/80 hover:bg-zinc-800 text-white border-zinc-800'}`, title: "Apri Carrello" },
                                React.createElement("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
                                    React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" })),
                                totalCartCount > 0 && (React.createElement("span", { className: "absolute -top-1.5 -right-1.5 bg-[#ffee00] text-black font-black text-[11px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow" }, totalCartCount))),
                            isCartOpen && (React.createElement("div", { className: "fixed inset-x-3 top-20 sm:inset-x-auto sm:absolute sm:right-0 sm:top-full sm:mt-3 sm:w-96 bg-white/95 backdrop-blur-2xl border border-stone-200/90 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.28)] z-50 overflow-hidden text-zinc-900 flex flex-col max-h-[78dvh] sm:max-h-[82vh] animate-in fade-in duration-200 ring-1 ring-black/5" },
                                React.createElement("div", { className: "p-4 bg-[#f5f2e3]/90 border-b border-stone-200 flex items-center justify-between" },
                                    React.createElement("div", { className: "flex items-center gap-2" },
                                        React.createElement("span", { className: "text-lg" }, "\uD83D\uDED2"),
                                        React.createElement("h4", { className: "font-display font-black text-sm text-zinc-950" }, t('Il tuo Carrello', 'Your Cart')),
                                        React.createElement("span", { className: "bg-[#ffee00] text-zinc-950 border border-black/10 text-[10px] font-black px-2 py-0.5 rounded-full" },
                                            totalCartCount,
                                            " ",
                                            totalCartCount === 1 ? t('prodotto', 'item') : t('prodotti', 'items'))),
                                    React.createElement("button", { type: "button", "aria-label": t('Chiudi carrello', 'Close cart'), onClick: (e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setIsCartOpen(false);
                                        }, className: "text-zinc-500 hover:text-zinc-950 hover:bg-stone-200/70 text-xs p-2 rounded-lg transition-colors cursor-pointer" }, "\u2715")),
                                selectedStoreId && (React.createElement("div", { className: "px-4 py-2 bg-[#fdfcf8]/95 border-b border-stone-200/80 flex items-center justify-between text-[11px] text-zinc-700" },
                                    React.createElement("span", { className: "inline-flex items-center gap-1" },
                                        React.createElement(NipIcon, { name: "location", className: "w-3.5 h-3.5" }),
                                        " ",
                                        t('Sede:', 'Store:'),
                                        " ",
                                        React.createElement("strong", { className: "text-zinc-950" }, STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name)),
                                    React.createElement("span", { className: "text-amber-700 font-bold inline-flex items-center gap-1" },
                                        React.createElement(IconText, { text: orderType === 'asporto' ? t('🛍️ Ritiro', '🛍️ Pickup') : t('🛵 Consegna', '🛵 Delivery'), iconClass: "w-3.5 h-3.5" })))),
                                React.createElement("div", { className: "p-3.5 overflow-y-auto space-y-2.5 custom-scrollbar max-h-72 flex-1 bg-white/60" }, cart.length === 0 ? (React.createElement("div", { className: "text-center py-6 text-zinc-500 text-xs" },
                                    React.createElement("img", { src: "/images/mascot/mascot-empty.png", alt: t('Carrello vuoto', 'Empty cart'), className: "w-24 h-28 mx-auto mb-2 object-contain drop-shadow-sm" }),
                                    t('Il carrello è vuoto.', 'Your cart is empty.'),
                                    React.createElement("br", null),
                                    t('Aggiungi qualche delizia dal menù!', 'Add something delicious from the menu!'))) : (cart.map(item => (React.createElement("div", { key: item.cartId, className: "bg-white/95 border border-stone-200/90 rounded-2xl p-2.5 flex gap-3 items-center shadow-sm hover:border-amber-300 transition-colors" },
                                    React.createElement("img", { src: getItemImage(item), alt: item.name, className: `w-14 h-14 rounded-xl shrink-0 border border-stone-200 shadow-sm ${products.find(p => p.id === item.productId)?.category === 'drinks'
                                            ? 'object-contain bg-zinc-950 p-1'
                                            : 'object-cover'}` }),
                                    React.createElement("div", { className: "flex-1 min-w-0 text-left" },
                                        React.createElement("div", { className: "flex justify-between items-start gap-1.5" },
                                            React.createElement("h5", { className: "font-bold text-xs text-zinc-950 truncate" }, trLabel(item.name)),
                                            React.createElement("span", { className: "font-mono text-xs font-black text-zinc-950 bg-[#ffee00]/35 px-1.5 py-0.5 rounded-md shrink-0" },
                                                "\u20AC",
                                                (item.unitPrice * item.quantity).toFixed(2))),
                                        item.friesOption && (React.createElement("p", { className: "text-[10px] text-amber-700 font-medium truncate" },
                                            t('Patatine:', 'Fries:'),
                                            " ",
                                            trLabel(item.friesOption))),
                                        item.drinkOption && (React.createElement("p", { className: "text-[10px] text-amber-700 font-medium truncate" },
                                            t('Bibita:', 'Drink:'),
                                            " ",
                                            trLabel(item.drinkOption))),
                                        item.size && (React.createElement("p", { className: "text-[10px] text-zinc-600 truncate" }, trLabel(item.size))),
                                        item.dietOption && item.dietOption !== 'Classico' && (React.createElement("p", { className: "text-[10px] text-sky-700 font-semibold truncate" },
                                            t('Opzione:', 'Option:'),
                                            " ",
                                            trLabel(item.dietOption))),
                                        item.removed?.length > 0 && (React.createElement("p", { className: "text-[10px] text-red-600 font-medium truncate" },
                                            "\u2715 ",
                                            item.removed.join(', '))),
                                        item.extras?.length > 0 && (React.createElement("p", { className: "text-[10px] text-emerald-700 font-medium truncate" },
                                            "+ ",
                                            item.extras.join(', '))),
                                        React.createElement("div", { className: "flex items-center justify-between mt-1.5 pt-1.5 border-t border-stone-200/80" },
                                            React.createElement("span", { className: "text-[10px] text-zinc-500 font-medium" },
                                                "\u20AC",
                                                item.unitPrice.toFixed(2),
                                                " ",
                                                t('cad.', 'ea.')),
                                            React.createElement("div", { className: "flex items-center gap-1.5 bg-stone-100 rounded-lg px-1.5 py-0.5 border border-stone-300" },
                                                React.createElement("button", { onClick: (e) => { e.stopPropagation(); handleUpdateCartQuantity(item.cartId, -1); }, className: "text-zinc-700 hover:text-zinc-950 text-xs px-1 font-bold cursor-pointer" }, "-"),
                                                React.createElement("span", { className: "font-mono text-[11px] font-bold text-zinc-950 px-1" }, item.quantity),
                                                React.createElement("button", { onClick: (e) => { e.stopPropagation(); handleUpdateCartQuantity(item.cartId, 1); }, className: "text-zinc-700 hover:text-zinc-950 text-xs px-1 font-bold cursor-pointer" }, "+"))))))))),
                                cart.length > 0 && (React.createElement("div", { className: "p-4 bg-[#f5f2e3]/95 border-t border-stone-200 space-y-3" },
                                    todayAdventOffer && (React.createElement("div", { className: `border rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-[11px] ${promoCode === todayAdventOffer.promoCode && !adventEval.applied
                                            ? 'bg-red-50 border-red-300'
                                            : promoCode === todayAdventOffer.promoCode && adventEval.applied
                                                ? 'bg-emerald-50 border-emerald-300'
                                                : 'bg-amber-50 border-amber-300/90'}` },
                                        React.createElement("div", { className: "min-w-0" },
                                            React.createElement("span", { className: `font-black block ${promoCode === todayAdventOffer.promoCode && !adventEval.applied
                                                    ? 'text-red-900'
                                                    : promoCode === todayAdventOffer.promoCode && adventEval.applied
                                                        ? 'text-emerald-900'
                                                        : 'text-zinc-950'}` }, promoCode === todayAdventOffer.promoCode
                                                ? (adventEval.applied
                                                    ? `✓ ${t('Offerta Oggi', 'Today’s Deal')} (-€${(adventEval.discount || 0).toFixed(2)}): ${t(todayAdventOffer.title, todayAdventOffer.titleEn)}`
                                                    : `⚠️ ${t(todayAdventOffer.title, todayAdventOffer.titleEn)}: ${t('Requisito mancante', 'Missing requirement')}`)
                                                : `${t('Offerta Oggi:', 'Today’s Deal:')} ${t(todayAdventOffer.title, todayAdventOffer.titleEn)}`),
                                            promoCode && !adventEval.applied && adventEval.error && (React.createElement("span", { className: "text-[10px] text-red-800 block leading-snug mt-0.5" }, adventEval.error))),
                                        promoCode === todayAdventOffer.promoCode ? (React.createElement("button", { type: "button", onClick: () => handleApplyPromoCode('', { announce: false }), className: "text-[10px] font-bold text-red-700 hover:underline shrink-0 cursor-pointer" }, t('Disattiva', 'Disable'))) : (React.createElement("button", { type: "button", onClick: () => handleApplyPromoCode(todayAdventOffer.promoCode), className: "bg-[#ffee00] hover:bg-[#ffe600] text-zinc-950 border border-black/15 font-black text-[10px] px-2.5 py-1 rounded-lg shrink-0 cursor-pointer" }, t('Attiva', 'Activate'))))),
                                    discountAmount > 0 && (React.createElement("div", { className: "flex justify-between items-center text-[11px] text-emerald-700 font-bold" },
                                        React.createElement("span", null, t('Sconto Offerta Avvento:', 'Advent Deal Discount:')),
                                        React.createElement("span", { className: "font-mono" },
                                            "-\u20AC",
                                            discountAmount.toFixed(2)))),
                                    React.createElement("div", { className: "flex justify-between items-center text-xs" },
                                        React.createElement("span", { className: "text-zinc-600 font-semibold" }, t('Totale Ordine:', 'Order Total:')),
                                        React.createElement("span", { className: "font-display font-black text-lg text-zinc-950" },
                                            "\u20AC",
                                            totalAmount.toFixed(2))),
                                    activeStoreSchedule && !activeStoreSchedule.isOpen && (React.createElement("div", { className: `p-2.5 rounded-xl border text-[11px] font-medium space-y-2 ${canBookToday ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-red-50 border-red-300 text-red-900'}` },
                                        React.createElement("p", null, canBookToday
                                            ? t(`Bottega chiusa adesso: puoi comunque prenotare una fascia oraria per oggi con pagamento online.`, `Store closed right now: you can still reserve a same-day slot with online payment.`)
                                            : activeStoreSchedule.errorMessage),
                                        activeStoreSchedule.isPickupOpen && (React.createElement("button", { type: "button", onClick: () => {
                                                setOrderType('asporto');
                                                localStorage.setItem('nip_order_type', 'asporto');
                                            }, className: "w-full py-1.5 px-3 rounded-lg bg-[#ffee00] hover:bg-[#ffe600] text-zinc-950 border border-black/15 font-display font-black text-[11px] cursor-pointer transition-colors" }, t('Passa a Ritiro al Locale (Aperto ora) →', 'Switch to Store Pickup (Open now) →'))))),
                                    React.createElement("button", { disabled: !canProceedCheckout, onClick: () => {
                                            setIsCartOpen(false);
                                            if (activeStoreSchedule && !activeStoreSchedule.isOpen && canBookToday) {
                                                setOrderTiming('scheduled');
                                            }
                                            setIsCheckoutOpen(true);
                                        }, className: `w-full font-display font-black text-xs sm:text-sm py-3 rounded-2xl flex items-center justify-center gap-2 transition-transform transform ${!canProceedCheckout
                                            ? 'bg-stone-200 text-zinc-500 border border-stone-300 cursor-not-allowed'
                                            : 'bg-[#ffee00] hover:bg-[#ffe600] text-zinc-950 border border-black/15 shadow-lg shadow-amber-200/60 active:scale-95 cursor-pointer'}` },
                                        React.createElement("span", null, !canProceedCheckout
                                            ? t('Ordinazioni chiuse ora', 'Ordering closed now')
                                            : (activeStoreSchedule && !activeStoreSchedule.isOpen && canBookToday
                                                ? t('Prenota per Oggi (Paga Online)', 'Book for Today (Pay Online)')
                                                : t('Procedi al Checkout', 'Proceed to Checkout'))),
                                        canProceedCheckout && React.createElement("span", null, "\u2192"))))))),
                        React.createElement("button", { onClick: () => {
                                setViewMode('client');
                                if (!selectedStoreId) {
                                    setIsLocationModalOpen(true);
                                }
                                else {
                                    scrollToSection('menu');
                                }
                            }, className: "hidden sm:flex bg-black hover:bg-zinc-900 text-white font-display font-black text-xs sm:text-sm px-5 py-2.5 rounded-full shadow-xl hover:shadow-2xl transition-all transform active:scale-95 border border-zinc-800 hover:border-black items-center gap-2 group ring-2 ring-black/10" },
                            React.createElement("span", null, t('Ordina Ora', 'Order Now')),
                            React.createElement("svg", { className: "w-4 h-4 text-amber-400 group-hover:translate-x-0.5 transition-transform", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
                                React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2.5", d: "M14 5l7 7m0 0l-7 7m7-7H3" })))))),
            React.createElement("main", { className: "flex-1" }, viewMode === 'client' && (React.createElement("div", null,
                React.createElement("section", { className: "relative min-h-[92vh] sm:min-h-screen flex flex-col justify-between items-center text-center overflow-hidden pt-32 sm:pt-40 pb-8 sm:pb-12" },
                    React.createElement("div", { className: "absolute inset-0 z-0 overflow-hidden" },
                        siteConfig?.hero?.backgroundMode === 'image' && siteConfig?.hero?.backgroundImageUrl ? (React.createElement("img", { src: siteConfig.hero.backgroundImageUrl, alt: siteConfig?.hero?.title || "Nip Burger - Smash Revolution", className: "w-full h-full object-cover filter brightness-[0.65] contrast-[1.1] scale-105" })) : (React.createElement("video", { autoPlay: true, loop: true, muted: true, playsInline: true, key: siteConfig?.hero?.videoUrl || 'default-hero', poster: siteConfig?.hero?.posterUrl || "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1920&q=80", className: "w-full h-full object-cover filter brightness-[0.65] contrast-[1.1] scale-105" },
                            React.createElement("source", { src: siteConfig?.hero?.videoUrl || "https://assets.mixkit.co/videos/preview/mixkit-frying-burgers-on-a-hot-grill-41484-large.mp4" }),
                            (!siteConfig?.hero?.videoUrl || siteConfig.hero.videoUrl === INITIAL_SITE_CONFIG.hero.videoUrl) && (React.createElement("source", { src: "https://cdn.coverr.co/videos/coverr-flipping-burgers-on-the-grill-4228/1080p.mp4", type: "video/mp4" })))),
                        React.createElement("div", { className: "absolute inset-0 bg-gradient-to-b from-black/80 via-black/45 to-[#0C0E12]" }),
                        React.createElement("div", { className: "absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.7)_100%)]" })),
                    React.createElement("div", { className: "relative z-10 max-w-4xl mx-auto px-4 sm:px-6 my-auto flex flex-col items-center" },
                        React.createElement("div", { className: "inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-[#ffee00] text-[11px] sm:text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-6 shadow-2xl" },
                            React.createElement("span", { className: "w-2 h-2 rounded-full bg-[#ffee00] animate-ping" }),
                            React.createElement("span", null, trSiteText(siteConfig?.hero?.badgeText || "TAKE A NIP", siteConfig?.hero?.badgeTextEn))),
                        React.createElement("h1", { className: "font-display font-black text-5xl sm:text-7xl lg:text-8xl text-white tracking-tight uppercase leading-[0.92] drop-shadow-[0_12px_35px_rgba(0,0,0,0.95)] mb-6" }, trSiteText(siteConfig?.hero?.title || "SMASH REVOLUTION", siteConfig?.hero?.titleEn)),
                        React.createElement("p", { className: "text-base sm:text-xl text-zinc-100 font-medium leading-relaxed max-w-2xl mx-auto drop-shadow-lg mb-10" }, trSiteText(siteConfig?.hero?.subtitle || "Carne di prima scelta, pane artigianale proveniente da forni vicini alle nostre location. Uno smash come si deve!", siteConfig?.hero?.subtitleEn)),
                        React.createElement("div", { className: "flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 w-full max-w-xl mx-auto" },
                            React.createElement("button", { onClick: () => {
                                    setIsLocationModalOpen(true);
                                }, className: "w-full sm:w-auto bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-sm sm:text-base px-7 sm:px-8 py-4 rounded-full shadow-2xl shadow-[#ffee00]/30 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center whitespace-nowrap border border-[#ffee00] cursor-pointer" },
                                React.createElement("span", null, trSiteText(siteConfig?.hero?.ctaMenuText || "ORDINA ORA", siteConfig?.hero?.ctaMenuTextEn))),
                            React.createElement("button", { onClick: () => scrollToSection('dove-trovarci'), className: "w-full sm:w-auto bg-black/45 hover:bg-black/75 backdrop-blur-md border border-white/25 hover:border-white/50 text-white font-display font-bold text-sm sm:text-base px-7 sm:px-8 py-4 rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2.5 whitespace-nowrap group" },
                                React.createElement("span", null, trSiteText(siteConfig?.hero?.ctaLocationsText || "LE NOSTRE 6 BOTTEGHE", siteConfig?.hero?.ctaLocationsTextEn)),
                                React.createElement("span", { className: "text-[#ffee00] font-bold group-hover:translate-x-1 transition-transform" }, "\u2192")))),
                    React.createElement("div", { onClick: () => scrollToSection('menu'), className: "relative z-10 flex flex-col items-center gap-1.5 cursor-pointer select-none group mt-6", title: "Scorri verso il basso" },
                        React.createElement("span", { className: "text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.3em] text-zinc-300 uppercase scroll-indicator-blink" }, "SCROLL"),
                        React.createElement("div", { className: "scroll-indicator-blink" },
                            React.createElement("svg", { className: "w-5 h-5 text-[#ffee00] drop-shadow", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
                                React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2.5", d: "M19 14l-7 7m0 0l-7-7m7 7V3" }))))),
                React.createElement("div", { className: "relative z-20 w-full bg-[#ffee00] text-black py-3 sm:py-3.5 border-y-2 border-[#e6d700] shadow-2xl font-display font-black text-sm sm:text-base tracking-widest uppercase marquee-container" },
                    React.createElement("div", { className: "marquee-content flex items-center gap-8" }, [...Array(6)].map((_, idx) => (React.createElement(React.Fragment, { key: idx },
                        React.createElement("span", { className: "flex items-center gap-2.5" },
                            React.createElement("span", { className: "text-black font-black" }, "\u2605"),
                            React.createElement("span", null, "TAKE A NIP")),
                        React.createElement("span", { className: "text-black/40 font-bold" }, "\u2022"),
                        React.createElement("span", { className: "flex items-center gap-2.5" },
                            React.createElement("span", null, "\uD83D\uDD25"),
                            React.createElement("span", null, "SMASH IN TOWN")),
                        React.createElement("span", { className: "text-black/40 font-bold" }, "\u2022"),
                        React.createElement("span", { className: "flex items-center gap-2.5" },
                            React.createElement("span", { className: "text-black font-black" }, "\u2605"),
                            React.createElement("span", null, "TAKE A NIP")),
                        React.createElement("span", { className: "text-black/40 font-bold" }, "\u2022"),
                        React.createElement("span", { className: "flex items-center gap-2.5" },
                            React.createElement("span", null, "\u26A1"),
                            React.createElement("span", null, "SMASH IN TOWN")),
                        React.createElement("span", { className: "text-black/40 font-bold" }, "\u2022"))))),
                    React.createElement("div", { className: "marquee-content flex items-center gap-8", "aria-hidden": "true" }, [...Array(6)].map((_, idx) => (React.createElement(React.Fragment, { key: `repeat-${idx}` },
                        React.createElement("span", { className: "flex items-center gap-2.5" },
                            React.createElement("span", { className: "text-black font-black" }, "\u2605"),
                            React.createElement("span", null, "TAKE A NIP")),
                        React.createElement("span", { className: "text-black/40 font-bold" }, "\u2022"),
                        React.createElement("span", { className: "flex items-center gap-2.5" },
                            React.createElement("span", null, "\uD83D\uDD25"),
                            React.createElement("span", null, "SMASH IN TOWN")),
                        React.createElement("span", { className: "text-black/40 font-bold" }, "\u2022"),
                        React.createElement("span", { className: "flex items-center gap-2.5" },
                            React.createElement("span", { className: "text-black font-black" }, "\u2605"),
                            React.createElement("span", null, "TAKE A NIP")),
                        React.createElement("span", { className: "text-black/40 font-bold" }, "\u2022"),
                        React.createElement("span", { className: "flex items-center gap-2.5" },
                            React.createElement("span", null, "\u26A1"),
                            React.createElement("span", null, "SMASH IN TOWN")),
                        React.createElement("span", { className: "text-black/40 font-bold" }, "\u2022")))))),
                React.createElement("div", { className: "w-full bg-white text-zinc-950 py-5 sm:py-6 px-4 border-y border-zinc-200/90 shadow-sm flex items-center justify-center text-center" },
                    React.createElement("h3", { className: "font-display font-black text-xl sm:text-3xl tracking-widest uppercase text-zinc-950" }, t('Ogni morso, una firma.', 'Every bite, a signature.'))),
                React.createElement("section", { id: "menu", className: `scroll-mt-24 py-12 sm:py-16 bg-gradient-to-b from-white via-[#FFFDF0] to-[#FFFBE6] text-zinc-900 relative overflow-x-clip ${adventConfig.enabled ? '' : 'border-b border-zinc-200'}` },
                    React.createElement("div", { className: "absolute inset-0 bg-[radial-gradient(#ffee00_1.5px,transparent_1.5px)] [background-size:26px_26px] opacity-30 pointer-events-none" }),
                    React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10" },
                        !selectedStoreId ? (React.createElement("div", { className: "mb-8 bg-white/95 border-2 border-amber-400 p-4 sm:p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-amber-200/40" },
                            React.createElement("div", null,
                                React.createElement("span", { className: "inline-block bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mb-1.5" }, t('SELEZIONE SEDE RICHIESTA', 'STORE SELECTION REQUIRED')),
                                React.createElement("h4", { className: "font-display font-black text-zinc-950 text-base sm:text-lg" }, t('Seleziona la tua sede per visualizzare disponibilità e ordinare', 'Select your store to view availability and order'))),
                            React.createElement("button", { type: "button", onClick: () => setIsLocationModalOpen(true), className: "w-full sm:w-auto bg-[#ffee00] hover:bg-[#ffe600] text-zinc-950 font-display font-black text-xs px-6 py-3 rounded-xl border border-black/15 shadow-md transition-all cursor-pointer shrink-0" }, t('Scegli Sede e Modalità →', 'Choose Store & Order Type →')))) : (React.createElement("div", { className: "mb-8 space-y-3" },
                            React.createElement("div", { className: "bg-white/95 p-4 sm:p-5 rounded-2xl border-2 border-zinc-200/90 flex flex-wrap items-center justify-between gap-3 shadow-md shadow-amber-100/50" },
                                React.createElement("div", { className: "flex items-center gap-3" },
                                    React.createElement("span", { className: `w-2.5 h-2.5 rounded-full shrink-0 ${activeStoreSchedule?.isOpen ? 'bg-emerald-500 animate-pulse' : (activeStoreSchedule?.isWip ? 'bg-amber-500' : 'bg-red-500')}` }),
                                    React.createElement("div", { className: "text-xs sm:text-sm text-zinc-900" },
                                        React.createElement("span", { className: "text-zinc-500 font-medium" }, t('Stai ordinando da: ', 'Ordering from: ')),
                                        React.createElement("strong", { className: "text-zinc-950 font-display font-black text-sm sm:text-base" }, STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name),
                                        React.createElement("span", { className: "text-zinc-600 hidden sm:inline ml-1 text-xs" },
                                            "(",
                                            STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.address,
                                            ")"),
                                        activeStoreSchedule && (React.createElement("div", { className: "flex flex-wrap items-center gap-2 mt-1" },
                                            React.createElement("span", { className: `text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${activeStoreSchedule.isWip
                                                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                                    : activeStoreSchedule.pickupOnlyNow
                                                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                                        : activeStoreSchedule.isOpen
                                                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                                            : 'bg-red-100 text-red-700 border border-red-300'}` }, activeStoreSchedule.badgeText),
                                            React.createElement("span", { className: "text-[11px] text-zinc-600 font-medium tabular-nums" }, activeStoreSchedule.isWip
                                                ? activeStoreSchedule.nextInfo
                                                : `${t('Oggi', 'Today')}: ${activeStoreSchedule.todayHours}${!activeStoreSchedule.isOpen && activeStoreSchedule.nextInfo ? ` · ${activeStoreSchedule.nextInfo}` : ''}`),
                                            activeStoreSchedule.deliveryCutoffLabel && (React.createElement("span", { className: "inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full" },
                                                React.createElement(NipIcon, { name: "consegna", className: "w-3.5 h-3.5" }),
                                                React.createElement("span", null,
                                                    t('Rider entro le', 'Riders until'),
                                                    " ",
                                                    activeStoreSchedule.deliveryCutoffLabel))))))),
                                React.createElement("div", { className: "flex items-center gap-2.5 flex-wrap sm:flex-nowrap" },
                                    React.createElement("div", { className: "flex bg-stone-100 p-1 rounded-xl border border-zinc-200" },
                                        React.createElement("button", { type: "button", onClick: () => {
                                                setOrderType('asporto');
                                                localStorage.setItem('nip_order_type', 'asporto');
                                            }, className: `px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${orderType === 'asporto' ? 'bg-[#ffee00] text-zinc-950 font-black shadow-sm border border-black/10' : 'text-zinc-600 hover:text-zinc-950 hover:bg-white/70'}` }, t('Ritiro al Locale', 'Store Pickup')),
                                        React.createElement("button", { type: "button", onClick: () => {
                                                setOrderType('domicilio');
                                                localStorage.setItem('nip_order_type', 'domicilio');
                                            }, className: `px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${orderType === 'domicilio' ? 'bg-[#ffee00] text-zinc-950 font-black shadow-sm border border-black/10' : 'text-zinc-600 hover:text-zinc-950 hover:bg-white/70'}` }, t('Consegna a Domicilio', 'Home Delivery'))),
                                    React.createElement("button", { type: "button", onClick: () => setIsLocationModalOpen(true), className: "bg-stone-100 hover:bg-stone-200 text-zinc-900 text-xs font-bold px-3.5 py-2 rounded-xl border border-zinc-300 transition-colors cursor-pointer" }, t('Cambia Sede', 'Change Store')))),
                            activeStoreSchedule && !activeStoreSchedule.isOpen && (React.createElement("div", { className: `${activeStoreSchedule.pickupOnlyNow ? 'bg-amber-50 border-amber-300' : 'bg-red-50 border-red-200'} border-2 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm` },
                                React.createElement("div", { className: `text-xs ${activeStoreSchedule.pickupOnlyNow ? 'text-amber-950' : 'text-red-900'}` },
                                    React.createElement("strong", { className: "block font-display font-black text-sm" }, activeStoreSchedule.isWip
                                        ? t('Sede attualmente chiusa — Lavori in corso', 'Store currently closed — Work in progress')
                                        : activeStoreSchedule.pickupOnlyNow
                                            ? t(`Consegne Rider terminate alle ${activeStoreSchedule.deliveryCutoffLabel} — Solo Ritiro al Locale`, `Delivery ended at ${activeStoreSchedule.deliveryCutoffLabel} — Store Pickup Only`)
                                            : t('Ordinazioni momentaneamente chiuse per questa sede', 'Ordering is currently closed for this store')),
                                    React.createElement("span", { className: `${activeStoreSchedule.pickupOnlyNow ? 'text-amber-800' : 'text-red-700'} font-medium` }, activeStoreSchedule.errorMessage)),
                                React.createElement("div", { className: "flex items-center gap-2 shrink-0 flex-wrap" },
                                    canBookToday && (React.createElement("button", { type: "button", onClick: () => {
                                            setOrderTiming('scheduled');
                                            if (cart.length > 0)
                                                setIsCheckoutOpen(true);
                                        }, className: "bg-[#ffee00] hover:bg-[#ffe600] text-black border border-black/15 font-display font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors" },
                                        "\uD83D\uDCC5 ",
                                        t('Prenota Oggi (Paga Online)', 'Book Today (Pay Online)'),
                                        " \u2192")),
                                    activeStoreSchedule.pickupOnlyNow && (React.createElement("button", { type: "button", onClick: () => {
                                            setOrderType('asporto');
                                            localStorage.setItem('nip_order_type', 'asporto');
                                        }, className: "bg-[#ffee00] hover:bg-[#ffe600] text-black border border-black/15 font-display font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors" }, t('Passa a Ritiro al Locale →', 'Switch to Store Pickup →'))),
                                    React.createElement("button", { type: "button", onClick: () => setIsLocationModalOpen(true), className: "bg-black hover:bg-zinc-800 text-[#ffee00] font-display font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors" }, t('Scegli altra Sede →', 'Choose another Store →'))))))),
                        React.createElement("div", { className: "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8" },
                            React.createElement("div", { className: "flex items-center justify-between sm:justify-start gap-4" },
                                React.createElement("div", null,
                                    React.createElement("div", { className: "inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-600 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 mb-2" },
                                        React.createElement("span", null, "\u2726"),
                                        " ",
                                        t('PRODOTTI ARTIGIANALI FRESCHI', 'FRESH ARTISAN INGREDIENTS')),
                                    React.createElement("h2", { className: "font-display font-black text-3xl sm:text-5xl text-zinc-950 tracking-tight" }, t('Il Nostro Menù', 'Our Menu')),
                                    React.createElement("p", { className: "text-xs sm:text-sm text-zinc-600 mt-1 font-medium" }, (() => {
                                        const activeCat = INITIAL_CATEGORIES.find(c => c.id === selectedCategory);
                                        if (!activeCat)
                                            return t('I nostri piatti', 'Our dishes');
                                        return activeCat.id === 'desserts' ? t('Dolci', 'Desserts & Shakes') : trLabel(activeCat.name);
                                    })())),
                                React.createElement("img", { key: selectedCategory, src: MASCOT_BY_CATEGORY[selectedCategory] || MASCOT_BY_CATEGORY.combo, alt: "Mascot categoria", className: "w-20 h-24 sm:w-28 sm:h-32 object-contain shrink-0 drop-shadow-md transition-transform duration-300 hover:scale-105" })),
                            React.createElement("div", { className: "relative w-full md:w-72" },
                                React.createElement("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: t('Cerca un panino, combo...', 'Search for a burger, combo...'), className: "w-full bg-white border border-zinc-300 rounded-2xl px-4 py-3 pl-10 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#ffee00] focus:ring-2 focus:ring-[#ffee00]/40 shadow-sm transition-all" }),
                                React.createElement("svg", { className: "w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
                                    React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" })))),
                        React.createElement("div", { className: "sm:hidden -mx-4 px-4 mb-6" },
                            React.createElement("div", { className: "flex items-stretch gap-2 overflow-x-auto no-scrollbar snap-x py-1" }, INITIAL_CATEGORIES.map(cat => {
                                const isSel = selectedCategory === cat.id;
                                const mobileShortLabel = cat.id === 'combo' ? t('Combo', 'Combo')
                                    : cat.id === 'burgers' ? 'Smash'
                                        : cat.id === 'novita' ? 'GTA VI'
                                            : cat.id === 'sides' ? t('Sfizi', 'Sides')
                                                : cat.id === 'drinks' ? t('Bibite', 'Drinks')
                                                    : cat.id === 'sauces' ? t('Salse', 'Sauces')
                                                        : t('Dolci', 'Desserts');
                                return (React.createElement("button", { key: cat.id, type: "button", onClick: () => setSelectedCategory(cat.id), className: `shrink-0 snap-start w-[76px] py-2 px-1.5 rounded-2xl flex flex-col items-center justify-between gap-1 transition-all active:scale-95 cursor-pointer border ${isSel
                                        ? 'bg-[#ffee00] text-zinc-950 font-black border-zinc-950 shadow-md scale-[1.02]'
                                        : 'bg-white/85 backdrop-blur-md text-zinc-700 font-bold border-zinc-200/90 shadow-sm hover:border-zinc-400'}` },
                                    React.createElement("img", { src: MASCOT_BY_CATEGORY[cat.id] || MASCOT_BY_CATEGORY.combo, alt: "", className: "w-10 h-11 object-contain pointer-events-none drop-shadow-sm" }),
                                    React.createElement("span", { className: "text-[11px] leading-none tracking-tight truncate w-full text-center" }, mobileShortLabel)));
                            }))),
                        React.createElement("div", { className: "hidden sm:block bg-white/85 backdrop-blur-sm p-3 rounded-3xl border border-zinc-200/90 shadow-sm mb-10" },
                            React.createElement("div", { className: "flex flex-wrap items-center gap-2.5" }, INITIAL_CATEGORIES.map(cat => (React.createElement("button", { key: cat.id, onClick: () => setSelectedCategory(cat.id), className: `px-4 py-2.5 rounded-2xl text-sm font-bold leading-snug text-center transition-all cursor-pointer border-2 flex items-center justify-center gap-2 ${selectedCategory === cat.id
                                    ? 'bg-[#ffee00] text-zinc-950 font-black border-zinc-950 shadow-md'
                                    : 'bg-white text-zinc-800 hover:bg-amber-50 hover:text-zinc-950 border-zinc-200/90 hover:border-zinc-400 shadow-sm'}` },
                                React.createElement("img", { src: MASCOT_BY_CATEGORY[cat.id] || MASCOT_BY_CATEGORY.combo, alt: "", className: "w-7 h-8 object-contain shrink-0 pointer-events-none" }),
                                React.createElement("span", { className: "text-left leading-tight" }, cat.id === 'desserts' ? t('Dolci', 'Desserts & Shakes') : trLabel(cat.name))))))),
                        selectedCategory === 'novita' && (React.createElement("div", { className: "mb-7 rounded-3xl p-[2px] bg-gradient-to-r from-[#8d4475] via-[#e36468] to-[#fce29a] shadow-lg shadow-[#e36468]/20" },
                            React.createElement("div", { className: "relative overflow-hidden bg-[#1b1025] rounded-[22px] p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left" },
                                React.createElement("img", { src: "/vice-city-sunset.jpg", alt: "", "aria-hidden": "true", className: "absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-screen pointer-events-none select-none" }),
                                React.createElement("div", { className: "relative z-10 shrink-0 w-20 h-16 sm:w-24 sm:h-20 flex items-center justify-center" },
                                    React.createElement("img", { src: "/images/logos/gta-vi.png", alt: "GTA VI", className: "w-full h-full object-contain drop-shadow-[0_6px_18px_rgba(227,100,104,0.45)]" })),
                                React.createElement("div", { className: "relative z-10 min-w-0 flex-1 space-y-1" },
                                    React.createElement("span", { className: "inline-flex items-center gap-1.5 bg-[#2a1638]/90 border border-[#f07460]/50 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-[0.18em] text-[#fce29a] uppercase" },
                                        React.createElement(NipIcon, { name: "palma", className: "w-3.5 h-3.5" }),
                                        React.createElement("span", null, "VICE CITY SPECIAL DROP")),
                                    React.createElement("h3", { className: "font-display font-black text-xl sm:text-2xl text-white tracking-tight uppercase italic leading-snug pr-1" },
                                        "WELCOME BACK TO ",
                                        React.createElement("span", { className: "bg-gradient-to-r from-[#e36468] via-[#f07460] to-[#fce29a] bg-clip-text text-transparent inline-block pr-2" }, "VICE CITY")),
                                    React.createElement("p", { className: "text-xs sm:text-sm text-pink-100/85 leading-relaxed" }, t('Edizione limitata ispirata ai tramonti di Ocean Drive: carne Black Angus smashed, bacon caramellato e salse tropicali. Le riconosci subito anche nelle altre categorie grazie alla cornice Vice City!', 'Limited edition inspired by Ocean Drive sunsets: Black Angus smash, caramelized bacon, and tropical sauces. Easily spot them in any category thanks to their Vice City frame!')))))),
                        React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8" }, filteredProducts.map(product => {
                            const storePrice = getStorePrice(product, selectedStoreId);
                            const isAvailable = isProductAvailableAtStore(product.id, selectedStoreId);
                            const isGtaCard = Boolean(product.isGta || product.category === 'novita');
                            return (React.createElement("div", { key: product.id, className: `rounded-3xl transition-all duration-300 flex flex-col group ${isGtaCard
                                    ? `p-[2.5px] bg-gradient-to-br from-[#8d4475] via-[#e36468] to-[#fce29a] shadow-[0_10px_28px_rgba(227,100,104,0.22)] hover:shadow-[0_16px_38px_rgba(227,100,104,0.38)] ${selectedStoreId && !isAvailable ? 'opacity-70 grayscale-[25%]' : ''}`
                                    : `bg-white border border-zinc-200/90 shadow-md hover:shadow-2xl overflow-hidden justify-between ${selectedStoreId && !isAvailable ? 'opacity-70 grayscale-[25%] border-zinc-300' : 'hover:border-amber-400/80'}`}` },
                                React.createElement("div", { className: isGtaCard ? 'bg-gradient-to-b from-white via-[#FFF7F5] to-[#FFFDF5] rounded-[21px] flex-1 flex flex-col justify-between overflow-hidden' : 'contents' },
                                    React.createElement("div", null,
                                        React.createElement("div", { className: "relative h-52 overflow-hidden bg-zinc-100" },
                                            isGtaCard && (React.createElement("div", { className: "absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#8d4475] via-[#e36468] to-[#fce29a] z-20" })),
                                            React.createElement("img", { src: product.image, alt: product.name, className: `w-full h-full ${product.category === 'drinks'
                                                    ? 'object-contain bg-zinc-950 p-3 group-hover:scale-105'
                                                    : 'object-cover group-hover:scale-105'} transition-transform duration-500 ${selectedStoreId && !isAvailable ? 'opacity-40 grayscale' : ''}`, loading: "lazy" }),
                                            React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" }),
                                            selectedStoreId && !isAvailable ? (React.createElement("div", { className: "absolute top-3 right-3 bg-red-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full shadow-lg border border-red-400 flex items-center gap-1 z-20" },
                                                React.createElement("span", null, "\u2715"),
                                                React.createElement("span", null,
                                                    t('Esaurito a', 'Sold out in'),
                                                    " ",
                                                    STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name))) : isGtaCard ? (React.createElement("div", { className: "absolute top-3 right-3 bg-gradient-to-r from-[#8d4475] via-[#e36468] to-[#f9af6e] text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-full shadow-md border border-[#fce29a]/60 tracking-wider z-20 flex items-center gap-1" },
                                                React.createElement("span", null, "VI"),
                                                React.createElement("span", null, "VICE CITY"))) : null,
                                            React.createElement("div", { className: "absolute top-3 left-3 flex gap-2" }, product.badge && (React.createElement("span", { className: `text-[10px] font-black px-3 py-1 rounded-full shadow-md uppercase tracking-wider ${product.badgeColor || 'bg-[#ffee00] text-black'}` }, product.badge)))),
                                        React.createElement("div", { className: "p-6" },
                                            React.createElement("h3", { className: `font-display font-black text-xl text-zinc-950 transition-colors mb-1 ${isGtaCard ? 'group-hover:text-[#c93f56]' : 'group-hover:text-amber-600'}` }, product.name),
                                            React.createElement("p", { className: `text-xs font-bold mb-2.5 ${isGtaCard ? 'text-[#b43767]' : 'text-amber-600'}` }, product.tagline),
                                            React.createElement("p", { className: "text-xs text-zinc-600 leading-relaxed" }, product.description))),
                                    React.createElement("div", { className: `p-6 pt-0 mt-2 flex items-center justify-between border-t pt-4 ${isGtaCard ? 'border-[#e36468]/15' : 'border-zinc-100'}` },
                                        React.createElement("div", null,
                                            React.createElement("span", { className: "text-[10px] text-zinc-400 block uppercase font-bold tracking-wider" }, product.category === 'combo' ? t('Prezzo menù', 'Combo price') : t('Prezzo base', 'Base price')),
                                            selectedStoreId ? (React.createElement("span", { className: "font-display font-black text-2xl text-zinc-950" },
                                                "\u20AC",
                                                storePrice ? storePrice.toFixed(2) : (product.price || 0).toFixed(2))) : (React.createElement("span", { className: "text-xs font-bold text-amber-900 bg-amber-100/90 px-2.5 py-1 rounded-xl border border-amber-300 inline-flex items-center gap-1 shadow-sm" },
                                                React.createElement(NipIcon, { name: "location", className: "w-3.5 h-3.5" }),
                                                " ",
                                                t('Scegli sede per il prezzo', 'Select store for price')))),
                                        selectedStoreId && !isAvailable ? (React.createElement("button", { type: "button", disabled: true, className: "bg-zinc-800 text-zinc-400 font-display font-black text-xs px-4 py-3 rounded-2xl border border-zinc-700 cursor-not-allowed opacity-70 flex items-center gap-1.5" },
                                            React.createElement("span", null,
                                                "\u2715 ",
                                                t('Esaurito a', 'Sold out in'),
                                                " ",
                                                STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name))) : !selectedStoreId ? (React.createElement("button", { type: "button", onClick: () => {
                                                setPendingProduct(product);
                                                setIsLocationModalOpen(true);
                                            }, className: "bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs px-5 py-3 rounded-2xl border border-black/10 transition-transform transform active:scale-95 flex items-center gap-2 shadow-md shadow-[#ffee00]/25 cursor-pointer whitespace-nowrap" },
                                            React.createElement("span", null, t('Scegli Sede', 'Choose Store')),
                                            React.createElement(NipIcon, { name: "location", className: "w-3.5 h-3.5" }))) : (product.category === 'combo' || product.isCombo) ? (React.createElement("button", { type: "button", onClick: () => setSelectedProduct(product), className: "bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs px-5 py-3 rounded-2xl border border-black/10 transition-transform transform active:scale-95 flex items-center gap-2 shadow-md shadow-[#ffee00]/25 cursor-pointer whitespace-nowrap" },
                                            React.createElement("span", null, t('Personalizza', 'Customize')),
                                            React.createElement("span", null, "+"))) : (React.createElement("div", { className: "flex items-center gap-2 shrink-0" },
                                            React.createElement("button", { type: "button", onClick: () => handleQuickAddToCart(product), className: "bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs px-4 sm:px-5 py-3 rounded-2xl border border-black/10 transition-transform transform active:scale-95 flex items-center gap-1.5 shadow-md shadow-[#ffee00]/25 cursor-pointer whitespace-nowrap" },
                                                React.createElement("span", null, t('Aggiungi', 'Add')),
                                                React.createElement("span", null, "+")),
                                            isProductCustomizable(product) && (React.createElement("button", { type: "button", onClick: () => setSelectedProduct(product), title: t('Personalizza ingredienti ed extra', 'Customize ingredients & extras'), "aria-label": t(`Personalizza ${product.name}`, `Customize ${product.name}`), className: "bg-zinc-950 hover:bg-zinc-800 text-[#ffee00] border border-black/15 p-3 rounded-2xl shadow-md transition-all transform active:scale-95 cursor-pointer flex items-center justify-center shrink-0" },
                                                React.createElement("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", strokeWidth: "2.2", viewBox: "0 0 24 24", "aria-hidden": "true" },
                                                    React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M4 7h9m4 0h3M15 7a2 2 0 11-4 0 2 2 0 014 0zM4 17h3m4 0h9M9 17a2 2 0 11-4 0 2 2 0 014 0zM10 12h10M4 12h2M8 12a2 2 0 11-4 0 2 2 0 014 0z" }))))))))));
                        })))),
                adventConfig.enabled && (React.createElement("section", { id: "avvento", className: "scroll-mt-24 pt-10 sm:pt-14 pb-24 sm:pb-32 bg-gradient-to-b from-[#FFFBE6] via-[#FFF6D6] to-[#FCECC8] text-zinc-900 relative overflow-hidden" },
                    React.createElement("div", { className: "absolute inset-0 bg-[radial-gradient(#ffee00_1.5px,transparent_1.5px)] [background-size:26px_26px] opacity-30 pointer-events-none" }),
                    React.createElement("div", { className: "absolute -top-20 left-1/4 w-96 h-96 bg-[#ffee00]/20 rounded-full blur-3xl pointer-events-none" }),
                    React.createElement("div", { className: "absolute top-1/3 right-1/5 w-80 h-80 bg-red-500/10 rounded-full blur-3xl pointer-events-none" }),
                    React.createElement("div", { className: "absolute top-0 inset-x-0 pointer-events-none select-none opacity-90 z-10 overflow-hidden", "aria-hidden": "true" },
                        React.createElement("svg", { viewBox: "0 0 1200 58", className: "w-full h-11 sm:h-14", preserveAspectRatio: "none" },
                            React.createElement("path", { d: "M-20,6 Q150,42 300,12 T600,14 T900,14 T1220,8", fill: "none", stroke: "#18181b", strokeOpacity: "0.22", strokeWidth: "2" }),
                            [
                                { x: 75, y: 22, c: '#dc2626' },
                                { x: 165, y: 28, c: '#ffee00' },
                                { x: 255, y: 18, c: '#ffffff' },
                                { x: 345, y: 8, c: '#dc2626' },
                                { x: 435, y: 4, c: '#ffee00' },
                                { x: 525, y: 10, c: '#dc2626' },
                                { x: 615, y: 15, c: '#ffee00' },
                                { x: 705, y: 22, c: '#ffffff' },
                                { x: 795, y: 20, c: '#dc2626' },
                                { x: 885, y: 15, c: '#ffee00' },
                                { x: 975, y: 10, c: '#dc2626' },
                                { x: 1065, y: 10, c: '#ffee00' },
                                { x: 1150, y: 9, c: '#ffffff' },
                            ].map((b, idx) => (React.createElement("g", { key: idx },
                                React.createElement("circle", { cx: b.x, cy: b.y + 8, r: "10", fill: b.c, fillOpacity: "0.24" }),
                                React.createElement("rect", { x: b.x - 2.5, y: b.y - 1, width: "5", height: "4", rx: "1", fill: "#18181b" }),
                                React.createElement("circle", { cx: b.x, cy: b.y + 8, r: "4.5", fill: b.c, stroke: "#18181b", strokeOpacity: "0.35", strokeWidth: "1", className: idx % 2 === 0 ? 'animate-pulse' : '' })))))),
                    React.createElement("div", { className: "hidden md:block absolute top-24 left-8 text-[#d97706]/35 pointer-events-none select-none", "aria-hidden": "true" },
                        React.createElement("svg", { width: "42", height: "42", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" },
                            React.createElement("path", { d: "M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" }))),
                    React.createElement("div", { className: "hidden md:block absolute top-32 right-10 text-red-600/25 pointer-events-none select-none", "aria-hidden": "true" },
                        React.createElement("svg", { width: "36", height: "36", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" },
                            React.createElement("path", { d: "M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" }))),
                    React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8 sm:space-y-10 pt-4 sm:pt-6" },
                        React.createElement("div", { className: "text-center max-w-2xl mx-auto" },
                            React.createElement("div", { className: "inline-flex items-center justify-center relative mb-3" },
                                React.createElement("div", { className: "relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden bg-black border-2 border-[#ffee00] shadow-xl shadow-[#ffee00]/30 flex items-center justify-center" },
                                    React.createElement("img", { src: "/images/icons/avvento.png", alt: "Calendario dell'Avvento Nip", className: "w-full h-full object-cover select-none pointer-events-none" }))),
                            React.createElement("div", null,
                                React.createElement("span", { className: "inline-flex items-center gap-2 bg-[#12141E] border border-[#ffee00]/60 px-3.5 py-1 rounded-full text-[10px] sm:text-xs font-black tracking-[0.2em] text-[#ffee00] uppercase mb-3 shadow-sm" },
                                    React.createElement("span", { className: "w-2 h-2 rounded-full bg-red-500 animate-pulse" }),
                                    React.createElement("span", null, trSiteText(adventConfig.eyebrow, adventConfig.eyebrowEn)))),
                            React.createElement("h2", { className: "font-display font-black text-3xl sm:text-5xl text-zinc-950 tracking-tight uppercase" }, trSiteText(adventConfig.title, adventConfig.titleEn)),
                            React.createElement("p", { className: "text-zinc-700 text-xs sm:text-base mt-3 leading-relaxed font-medium" }, trSiteText(adventConfig.subtitle, adventConfig.subtitleEn))),
                        (!romeDateInfo.ready || romeDateInfo.month !== 12) && (React.createElement("div", { className: "bg-white/90 border border-amber-200 rounded-3xl p-4 text-center text-xs sm:text-sm text-zinc-700 shadow-sm" }, !romeDateInfo.ready
                            ? t('Sincronizzazione calendario con orario ufficiale del server...', 'Syncing calendar with official server time...')
                            : t("Il Calendario dell'Avvento di Nip è attivo ogni giorno dall'1 al 25 Dicembre secondo l'orario italiano del server.", 'The NIP Advent Calendar unlocks daily offers from December 1 to 25 (Italian server time).'))),
                        adventNotice && (React.createElement("div", { className: "bg-[#12141E] border border-[#ffee00]/70 text-[#ffee00] text-xs font-bold px-4 py-2.5 rounded-2xl text-center max-w-xl mx-auto shadow-md" }, adventNotice)),
                        React.createElement("div", { className: "space-y-3" },
                            React.createElement("div", { className: "flex items-center justify-between gap-3" },
                                React.createElement("div", { className: "flex items-center gap-2 flex-wrap" },
                                    React.createElement("span", { className: "text-[11px] font-display font-black uppercase tracking-wider text-zinc-800 bg-white/80 border border-amber-300/80 px-3 py-1 rounded-full shadow-sm" }, t('1 – 25 Dicembre', 'Dec 1 – 25')),
                                    todayAdventOffer && (React.createElement("button", { type: "button", onClick: () => centerAdventDayCard(todayAdventOffer.day, 'smooth'), className: "text-[11px] font-bold bg-[#12141E] text-[#ffee00] hover:bg-zinc-900 px-3 py-1 rounded-full border border-[#ffee00]/40 shadow-sm cursor-pointer transition-colors" }, t(`Oggi (${String(todayAdventOffer.day).padStart(2, '0')} Dic)`, `Today (Dec ${String(todayAdventOffer.day).padStart(2, '0')})`))),
                                    React.createElement("span", { className: "hidden sm:inline text-xs font-medium text-zinc-600" }, t('Scorri tra i giorni', 'Swipe across days'))),
                                React.createElement("div", { className: "flex items-center gap-1.5 shrink-0" },
                                    React.createElement("button", { type: "button", "aria-label": t('Scorri caselle indietro', 'Scroll calendar left'), onClick: () => adventCarouselRef.current?.scrollBy({ left: -240, behavior: 'smooth' }), className: "w-9 h-9 rounded-full bg-white/95 hover:bg-[#ffee00] text-zinc-950 border border-amber-300/90 shadow-sm flex items-center justify-center font-black text-base transition-colors cursor-pointer active:scale-90" }, "\u2039"),
                                    React.createElement("button", { type: "button", "aria-label": t('Scorri caselle avanti', 'Scroll calendar right'), onClick: () => adventCarouselRef.current?.scrollBy({ left: 240, behavior: 'smooth' }), className: "w-9 h-9 rounded-full bg-white/95 hover:bg-[#ffee00] text-zinc-950 border border-amber-300/90 shadow-sm flex items-center justify-center font-black text-base transition-colors cursor-pointer active:scale-90" }, "\u203A"))),
                            React.createElement("div", { ref: adventCarouselRef, onScroll: scheduleAdventCarouselScale, className: "flex items-center gap-3 overflow-x-auto snap-x snap-proximity py-6 px-[calc(50%-108px)] sm:px-[calc(50%-116px)] no-scrollbar" }, adventConfig.offers.map((offer) => {
                                const isDec = romeDateInfo.ready && romeDateInfo.month === 12;
                                const isToday = isDec && offer.day === romeDateInfo.day;
                                const isPast = isDec && offer.day < romeDateInfo.day;
                                const isApplied = isToday && promoCode === offer.promoCode;
                                const isChristmasDay = offer.day === 25;
                                if (isToday) {
                                    const todayMedia = getAdventOfferMedia(offer);
                                    return (React.createElement("div", { key: offer.day, "data-advent-day": offer.day, className: "relative shrink-0 w-[216px] sm:w-[232px] min-h-[304px] sm:min-h-[316px] snap-center bg-gradient-to-b from-[#12141E] via-[#1c1216] to-[#12141E] border-2 border-[#ffee00] shadow-[0_18px_40px_rgba(18,20,30,0.32)] rounded-3xl p-4 text-white flex flex-col justify-between will-change-transform" },
                                        React.createElement("div", { className: "absolute inset-0 rounded-3xl overflow-hidden pointer-events-none" },
                                            React.createElement("div", { className: "absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-red-600 via-[#ffee00] to-red-600" }),
                                            React.createElement("div", { className: "absolute -right-6 -top-6 w-28 h-28 bg-red-600/20 rounded-full blur-2xl" }),
                                            React.createElement("div", { className: "absolute -left-6 -bottom-6 w-28 h-28 bg-[#ffee00]/15 rounded-full blur-2xl" })),
                                        React.createElement("div", { className: "relative z-10 flex items-center justify-between gap-1 pt-0.5" },
                                            React.createElement("span", { className: "font-display font-black text-xl leading-none text-[#ffee00]" },
                                                String(offer.day).padStart(2, '0'),
                                                " DIC"),
                                            React.createElement("span", { className: "text-[9px] font-black uppercase tracking-wider bg-red-600 text-white px-2 py-0.5 rounded-full" }, t('OGGI', 'TODAY'))),
                                        React.createElement("div", { className: "relative z-10 mx-auto my-2.5 w-28 h-24 sm:w-32 sm:h-28 p-1 rounded-2xl bg-gradient-to-br from-red-600 via-[#ffee00] to-red-600 shadow-[0_10px_22px_rgba(220,38,38,0.36)]" },
                                            React.createElement("svg", { viewBox: "0 0 36 36", className: "w-7 h-7 absolute -top-2.5 -right-2.5 z-20 drop-shadow-md pointer-events-none", "aria-hidden": "true" },
                                                React.createElement("path", { d: "M18 16 C10 10, 6 18, 12 22 C15 20, 17 18, 18 16 Z", fill: "#15803d", stroke: "#18181b", strokeWidth: "1.2" }),
                                                React.createElement("path", { d: "M18 16 C22 6, 30 10, 26 17 C23 17, 20 17, 18 16 Z", fill: "#16a34a", stroke: "#18181b", strokeWidth: "1.2" }),
                                                React.createElement("circle", { cx: "17", cy: "17", r: "3.2", fill: "#dc2626", stroke: "#18181b", strokeWidth: "1" }),
                                                React.createElement("circle", { cx: "22", cy: "19.5", r: "2.7", fill: "#dc2626", stroke: "#18181b", strokeWidth: "1" }),
                                                React.createElement("path", { d: "M8 6 L9.3 9 L12.5 9.5 L10 11.6 L10.7 14.8 L8 13.1 L5.3 14.8 L6 11.6 L3.5 9.5 L6.7 9 Z", fill: "#ffee00", stroke: "#18181b", strokeWidth: "0.9" })),
                                            React.createElement("div", { className: "w-full h-full rounded-[12px] overflow-hidden bg-zinc-950 border border-black/40" },
                                                React.createElement("img", { src: todayMedia.image, alt: t(offer.title, offer.titleEn), className: `w-full h-full ${todayMedia.isDrink ? 'object-contain p-1.5' : 'object-cover'}` }))),
                                        React.createElement("div", { className: "relative z-10 text-center space-y-1.5" },
                                            offer.timeWindow === 'lunch' && (React.createElement("span", { className: "inline-block text-[9px] font-black uppercase bg-[#ffee00] text-zinc-950 px-2 py-0.5 rounded-full" }, t('Pranzo (<16:00)', 'Lunch (<16:00)'))),
                                            offer.timeWindow === 'evening' && (React.createElement("span", { className: "inline-block text-[9px] font-black uppercase bg-red-500 text-white px-2 py-0.5 rounded-full" }, t('Sera (>=18:00)', 'Evening (>=18:00)'))),
                                            React.createElement("h3", { className: "font-display font-black text-lg sm:text-xl text-white leading-tight" }, t(offer.title, offer.titleEn)),
                                            React.createElement("p", { className: "text-[11px] text-zinc-300 leading-snug line-clamp-2" }, t(offer.description, offer.descriptionEn)),
                                            React.createElement("button", { type: "button", onClick: () => {
                                                    handleApplyPromoCode(offer.promoCode);
                                                    const targetId = Array.isArray(offer.targetProductIds) ? offer.targetProductIds[0] : null;
                                                    const targetProd = targetId ? products.find(p => p.id === targetId) : null;
                                                    const alreadyInCart = targetId ? cart.some(c => c.productId === targetId) : false;
                                                    if (!selectedStoreId) {
                                                        if (targetProd)
                                                            setPendingProduct(targetProd);
                                                        setIsLocationModalOpen(true);
                                                    }
                                                    else if (targetProd && !alreadyInCart && isProductAvailableAtStore(targetProd.id, selectedStoreId)) {
                                                        if (isProductCustomizable(targetProd)) {
                                                            setSelectedProduct(targetProd);
                                                        }
                                                        else {
                                                            handleQuickAddToCart(targetProd);
                                                            setIsCartOpen(true);
                                                        }
                                                    }
                                                    else if (cart.length > 0) {
                                                        setIsCartOpen(true);
                                                    }
                                                    else {
                                                        scrollToSection('menu');
                                                    }
                                                }, className: `w-full mt-1.5 px-3 py-2.5 rounded-xl font-display font-black text-xs transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-1 shadow-lg ${isApplied
                                                    ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                                                    : 'bg-[#ffee00] text-zinc-950 hover:bg-[#ffe600]'}` },
                                                React.createElement("span", null, isApplied
                                                    ? (cart.length > 0 ? t('✓ Attiva • Carrello →', '✓ Active • Cart →') : t('✓ Attiva • Ordina →', '✓ Active • Order →'))
                                                    : t('Attiva Offerta →', 'Activate Deal →'))))));
                                }
                                if (isPast) {
                                    const pastMedia = getAdventOfferMedia(offer);
                                    return (React.createElement("button", { key: offer.day, "data-advent-day": offer.day, "data-advent-past": "true", type: "button", "aria-disabled": "true", onClick: () => {
                                            const msg = t(`L'offerta del ${offer.day} Dicembre è scaduta e non è più utilizzabile.`, `December ${offer.day} deal has expired and is no longer available.`);
                                            setAdventNotice(msg);
                                            showClientToast(msg);
                                        }, className: "relative shrink-0 w-[216px] sm:w-[232px] min-h-[296px] sm:min-h-[308px] snap-center rounded-3xl p-4 text-center flex flex-col justify-between bg-white/75 border border-zinc-300/90 text-zinc-500 cursor-not-allowed grayscale shadow-sm will-change-transform" },
                                        React.createElement("div", { className: "flex items-center justify-between gap-1" },
                                            React.createElement("span", { className: "font-display font-black text-lg leading-none text-zinc-400" },
                                                String(offer.day).padStart(2, '0'),
                                                " DIC"),
                                            React.createElement("span", { className: "text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-zinc-200 text-zinc-600" }, t('Scaduta', 'Expired'))),
                                        React.createElement("div", { className: "mx-auto my-2 w-24 h-20 sm:w-28 sm:h-24 p-1 rounded-2xl bg-gradient-to-br from-zinc-400 via-zinc-200 to-zinc-400 shadow-sm" },
                                            React.createElement("div", { className: "w-full h-full rounded-xl overflow-hidden bg-zinc-900" },
                                                React.createElement("img", { src: pastMedia.image, alt: t(offer.title, offer.titleEn), className: `w-full h-full ${pastMedia.isDrink ? 'object-contain p-1.5' : 'object-cover'}` }))),
                                        React.createElement("div", { className: "space-y-1" },
                                            React.createElement("p", { className: "font-display font-bold text-base text-zinc-500 line-through leading-tight" }, t(offer.title, offer.titleEn)),
                                            React.createElement("span", { className: "text-[11px] text-zinc-400 block" }, t('Offerta terminata', 'Offer expired')))));
                                }
                                return (React.createElement("button", { key: offer.day, "data-advent-day": offer.day, type: "button", "aria-disabled": "true", onClick: () => {
                                        const msg = t(`La casella #${String(offer.day).padStart(2, '0')} si sblocca il ${offer.day} Dicembre (orario italiano server)!`, `Door #${String(offer.day).padStart(2, '0')} unlocks on December ${offer.day} (server time)!`);
                                        setAdventNotice(msg);
                                        showClientToast(msg);
                                    }, className: `relative shrink-0 w-[216px] sm:w-[232px] min-h-[296px] sm:min-h-[308px] snap-center rounded-3xl p-4 text-center flex flex-col justify-between border cursor-pointer active:scale-95 will-change-transform ${isChristmasDay
                                        ? 'bg-gradient-to-b from-[#1b1116] via-[#2c1219] to-[#12141E] border-2 border-[#ffee00]/90 hover:border-[#ffee00] shadow-lg text-white'
                                        : 'bg-white/95 border-amber-200/90 hover:border-[#ffee00] shadow-md text-zinc-900'}` },
                                    React.createElement("div", { className: "absolute inset-0 rounded-3xl overflow-hidden pointer-events-none" }, isChristmasDay ? (React.createElement("div", { className: "absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-red-600 via-[#ffee00] to-red-600" })) : (React.createElement("div", { className: "absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-500/75 via-[#ffee00]/90 to-red-500/75" }))),
                                    React.createElement("div", { className: "relative z-10 flex items-center justify-between gap-1 pt-0.5" },
                                        React.createElement("span", { className: `font-display font-black text-xl leading-none ${isChristmasDay ? 'text-[#ffee00]' : 'text-red-700'}` },
                                            String(offer.day).padStart(2, '0'),
                                            " DIC"),
                                        isChristmasDay ? (React.createElement(NipIcon, { name: "admin", className: "w-4 h-4" })) : (React.createElement(NipIcon, { name: "lucchetto", className: "w-4 h-4 opacity-90" }))),
                                    React.createElement("div", { className: `relative z-10 mx-auto my-2 w-24 h-20 sm:w-28 sm:h-24 rounded-2xl border-2 border-dashed flex items-center justify-center ${isChristmasDay ? 'bg-[#12141E]/80 border-[#ffee00]/60' : 'bg-amber-50/75 border-red-400/50'}` },
                                        React.createElement("img", { src: "/images/icons/avvento.png", alt: "", "aria-hidden": "true", className: `w-12 h-12 rounded-xl object-cover ${isChristmasDay ? 'opacity-95' : 'opacity-70'}` })),
                                    React.createElement("div", { className: "relative z-10 space-y-1" },
                                        React.createElement("p", { className: `font-display font-black text-base leading-tight ${isChristmasDay ? 'text-amber-100' : 'text-zinc-800'}` }, isChristmasDay
                                            ? t('Sorpresa di Natale', 'Christmas Surprise')
                                            : t('Offerta Segreta', 'Secret Deal')),
                                        React.createElement("span", { className: `text-[11px] block font-medium ${isChristmasDay ? 'text-[#ffee00]' : 'text-zinc-500'}` }, t(`Si sblocca il ${offer.day} Dicembre`, `Unlocks Dec ${offer.day}`)))));
                            })),
                            React.createElement("p", { className: "sm:hidden text-center text-[10px] font-bold text-zinc-600" }, t('← Scorri orizzontalmente tutti i 25 giorni →', '← Swipe horizontally for all 25 days →')))),
                    React.createElement("div", { className: "absolute bottom-0 inset-x-0 h-20 sm:h-28 pointer-events-none select-none z-0 bg-gradient-to-b from-transparent via-[#FFFDF5]/75 to-white", "aria-hidden": "true" }))),
                React.createElement("div", { className: "w-full bg-white py-3 border-y border-zinc-200/90 overflow-hidden select-none" },
                    React.createElement("div", { className: "w-full h-5 relative flex items-center overflow-hidden" },
                        React.createElement("svg", { className: "w-full h-5 block", xmlns: "http://www.w3.org/2000/svg" },
                            React.createElement("defs", null,
                                React.createElement("pattern", { id: "checker-pattern", width: "20", height: "20", patternUnits: "userSpaceOnUse" },
                                    React.createElement("rect", { width: "10", height: "10", fill: "#E52E2E" }),
                                    React.createElement("rect", { x: "10", width: "10", height: "10", fill: "#FFFFFF" }),
                                    React.createElement("rect", { y: "10", width: "10", height: "10", fill: "#FFFFFF" }),
                                    React.createElement("rect", { x: "10", y: "10", width: "10", height: "10", fill: "#E52E2E" }))),
                            React.createElement("rect", { width: "100%", height: "100%", fill: "url(#checker-pattern)" })))),
                React.createElement("section", { id: "storia", className: "scroll-mt-24 py-16 sm:py-24 bg-white text-zinc-950 border-b border-zinc-200 relative" },
                    React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" },
                        React.createElement("div", { className: "mb-8 sm:mb-10 text-left" },
                            React.createElement("span", { className: "text-xs sm:text-sm font-mono font-bold uppercase tracking-[0.25em] text-red-600 block" }, t('La nostra storia', 'Our story'))),
                        React.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center" },
                            React.createElement("div", { className: "text-left" },
                                React.createElement("h2", { className: "font-display font-black text-4xl sm:text-5xl lg:text-6xl text-zinc-950 tracking-tight leading-tight mb-6" }, t('Nati per il quartiere.', 'Born for the neighborhood.')),
                                React.createElement("p", { className: "text-base sm:text-lg text-zinc-700 leading-relaxed font-light mb-8" },
                                    t('Bottega urbana dal carattere industrial e street: piastra sempre accesa. Niente standardizzazione industriale. ', 'An urban burger shop with an industrial, street soul: the grill never stops. No factory shortcuts. '),
                                    React.createElement("strong", { className: "font-bold text-zinc-950" }, t('Cresciamo insieme alle città in cui arriviamo: ogni bottega è parte del quartiere.', 'We grow alongside the cities we land in: every kitchen belongs to its neighborhood.'))),
                                React.createElement("div", { className: "flex flex-wrap items-center gap-2.5 sm:gap-3" },
                                    React.createElement("div", { className: "inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-300 bg-[#f5f2e3] text-zinc-900 font-bold text-xs sm:text-sm shadow-sm transition-transform hover:scale-105" },
                                        React.createElement("span", { className: "text-red-600 font-black" }, "\u25CF"),
                                        React.createElement("span", null, t('6 locali', '6 locations'))),
                                    React.createElement("div", { className: "inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-300 bg-[#f5f2e3] text-zinc-900 font-bold text-xs sm:text-sm shadow-sm transition-transform hover:scale-105" },
                                        React.createElement("span", { className: "text-amber-500 font-black" }, "\u2605"),
                                        React.createElement("span", null, t('Dal 2024', 'Since 2024'))),
                                    React.createElement("div", { className: "inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-300 bg-[#f5f2e3] text-zinc-900 font-bold text-xs sm:text-sm shadow-sm transition-transform hover:scale-105" },
                                        React.createElement(NipIcon, { name: "location", className: "w-4 h-4" }),
                                        React.createElement("span", null, t('Sicilia - Bologna - Milano', 'Sicily - Bologna - Milan'))))),
                            React.createElement("div", { className: "flex justify-center lg:justify-end" },
                                React.createElement("div", { className: "relative w-full max-w-md" },
                                    React.createElement("img", { src: "/images/mascot/mascot-story.png", alt: "Nip Burger - Nati per il quartiere", className: "w-20 h-24 sm:w-28 sm:h-32 object-contain absolute -bottom-5 -left-3 sm:-bottom-6 sm:-left-6 z-20 pointer-events-none drop-shadow-xl" }),
                                    React.createElement("div", { className: "w-full aspect-square rounded-3xl overflow-hidden shadow-2xl border-4 border-[#f5f2e3] relative group" },
                                        isVideoMedia(siteConfig?.blackBox?.storyPhoto) ? (React.createElement("video", { key: siteConfig.blackBox.storyPhoto, src: siteConfig.blackBox.storyPhoto, autoPlay: true, loop: true, muted: true, playsInline: true, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" })) : (React.createElement("img", { src: siteConfig?.blackBox?.storyPhoto || "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1000&q=80", alt: "Bottega e piastra sempre accesa", className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" })),
                                        React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-50 pointer-events-none" }))))),
                        React.createElement("div", { className: "mt-16 sm:mt-24 bg-black text-white rounded-3xl sm:rounded-[36px] p-8 sm:p-12 lg:p-16 shadow-2xl border border-zinc-800/80 relative overflow-hidden" },
                            React.createElement("div", { className: "absolute top-0 right-0 w-80 h-80 bg-[#ffee00]/5 rounded-full blur-[100px] pointer-events-none" }),
                            React.createElement("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10" },
                                React.createElement("div", { className: "lg:col-span-7 text-left" },
                                    React.createElement("span", { className: "text-xs sm:text-sm font-mono font-bold tracking-[0.25em] text-zinc-400 uppercase block mb-3" }, trSiteText(siteConfig?.blackBox?.subtitle || "Small Spaces.", siteConfig?.blackBox?.subtitleEn)),
                                    React.createElement("h3", { className: "font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-none mb-6" },
                                        React.createElement("span", { className: "block text-white" }, trSiteText(siteConfig?.blackBox?.title1 || "Big Flavor.", siteConfig?.blackBox?.title1En)),
                                        React.createElement("span", { className: "block text-[#ffee00] mt-1 sm:mt-2" }, trSiteText(siteConfig?.blackBox?.title2 || "Massive Scale.", siteConfig?.blackBox?.title2En))),
                                    React.createElement("div", { className: "text-sm sm:text-base text-zinc-300 leading-relaxed font-light space-y-3 max-w-xl" },
                                        React.createElement("p", null, trSiteText(siteConfig?.blackBox?.text1 || "Nip nasce a fine 2024 dall'idea di due giovani imprenditori: un brand di smash burger pensato per crescere.", siteConfig?.blackBox?.text1En)),
                                        React.createElement("p", null, trSiteText(siteConfig?.blackBox?.text2 || "Locali piccoli ed essenziali, pensati per take away e delivery. Niente sala, niente fronzoli: più attenzione alla piastra, più velocità per te.", siteConfig?.blackBox?.text2En)))),
                                React.createElement("div", { className: "lg:col-span-5 w-full" },
                                    React.createElement("div", { className: "grid grid-cols-2 gap-3.5 sm:gap-5 w-full" },
                                        React.createElement("div", { className: "aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-zinc-800/90 relative group" },
                                            isVideoMedia(siteConfig?.blackBox?.photo1) ? (React.createElement("video", { key: siteConfig.blackBox.photo1, src: siteConfig.blackBox.photo1, autoPlay: true, loop: true, muted: true, playsInline: true, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" })) : (React.createElement("img", { src: siteConfig?.blackBox?.photo1 || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80", alt: "Smash Burger Nip - Big Flavor", className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" })),
                                            React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 pointer-events-none" })),
                                        React.createElement("div", { className: "aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-zinc-800/90 relative group sm:translate-y-3" },
                                            isVideoMedia(siteConfig?.blackBox?.photo2) ? (React.createElement("video", { key: siteConfig.blackBox.photo2, src: siteConfig.blackBox.photo2, autoPlay: true, loop: true, muted: true, playsInline: true, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" })) : (React.createElement("img", { src: siteConfig?.blackBox?.photo2 || "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=700&q=80", alt: "Preparazione sulla piastra", className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" })),
                                            React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 pointer-events-none" })))))))),
                React.createElement("section", { id: "instagram-feed", className: "py-16 sm:py-20 bg-[#fdfcf8] text-zinc-950 border-b border-zinc-200/80" },
                    React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" },
                        React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-10" },
                            React.createElement("div", { className: "flex items-center gap-3 text-left" },
                                React.createElement("div", { className: "w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center text-lg sm:text-xl shadow-md shrink-0" },
                                    React.createElement("svg", { className: "w-5 h-5 sm:w-6 sm:h-6 fill-current", viewBox: "0 0 24 24" },
                                        React.createElement("path", { d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" }))),
                                React.createElement("div", null,
                                    React.createElement("div", { className: "flex items-center gap-2" },
                                        React.createElement("h3", { className: "font-display font-black text-xl sm:text-2xl lg:text-3xl text-zinc-950 tracking-tight" }, siteConfig?.instagram?.handle || "@nip.burger"),
                                        React.createElement("span", { className: "bg-gradient-to-r from-purple-500/10 to-rose-500/10 text-rose-600 border border-rose-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm" },
                                            React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" }),
                                            React.createElement("span", null, isInstagramLive ? 'Live Graph API' : t('Feed Ufficiale', 'Official Feed')))),
                                    React.createElement("p", { className: "font-normal text-zinc-500 text-xs sm:text-sm mt-0.5" },
                                        t('Post reali dalla community Nip: tagga ', 'Real posts from the Nip community: tag '),
                                        React.createElement("span", { className: "font-bold text-zinc-800" }, "@nip.burger"),
                                        t(' nelle tue storie!', ' in your stories!')))),
                            React.createElement("a", { href: siteConfig?.instagram?.link || "https://instagram.com/nip.burger", target: "_blank", rel: "noopener noreferrer", className: "inline-flex items-center gap-2 self-start sm:self-auto bg-black hover:bg-zinc-800 text-white font-display font-bold text-xs sm:text-sm py-3 px-6 rounded-2xl shadow-md transition-all hover:scale-105 active:scale-95 group" },
                                React.createElement("span", null, trSiteText((siteConfig?.instagram?.buttonText || "Segui su Instagram").replace(/\s*(?:->|→)\s*$/, ''), siteConfig?.instagram?.buttonTextEn)),
                                React.createElement("span", { className: "text-[#ffee00] font-black group-hover:translate-x-1 transition-transform" }, "\u2192"))),
                        React.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-5" }, (isInstagramLive && instagramFeed && instagramFeed.length > 0 ? instagramFeed : (siteConfig?.instagram?.posts || instagramFeed || INSTAGRAM_POSTS)).slice(0, 6).map((post, idx) => (React.createElement("a", { key: post.id || idx, href: sanitizeExternalUrl(post.permalink || siteConfig?.instagram?.link || "https://instagram.com/nip.burger", "https://instagram.com/nip.burger"), target: "_blank", rel: "noopener noreferrer", className: "group relative aspect-square rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-200/80 bg-stone-100 block" },
                            isVideoMedia(post.image, post.media_type) ? (React.createElement("video", { key: post.image, src: post.image, autoPlay: true, loop: true, muted: true, playsInline: true, className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" })) : (React.createElement("img", { src: post.image, alt: post.caption || "Post Instagram Nip Burger", className: "w-full h-full object-cover group-hover:scale-110 transition-transform duration-700", loading: "lazy" })),
                            React.createElement("div", { className: "absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-3 text-white text-center backdrop-blur-[2px]" },
                                React.createElement("span", { className: "text-xl sm:text-2xl mb-1 transform translate-y-2 group-hover:translate-y-0 transition-transform" }, "\u2764\uFE0F"),
                                React.createElement("span", { className: "text-[11px] font-bold line-clamp-3 text-zinc-100 leading-snug" }, post.caption),
                                React.createElement("span", { className: "mt-2 text-[10px] text-[#ffee00] font-bold flex items-center gap-1 bg-black/40 px-2.5 py-0.5 rounded-full border border-white/20 shadow" }, t('Vedi su Instagram ↗', 'View on Instagram ↗'))))))))),
                React.createElement("section", { id: "dove-trovarci", className: "scroll-mt-24 py-20 bg-white text-zinc-900 border-b border-zinc-200" },
                    React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" },
                        React.createElement("div", { className: "text-center max-w-xl mx-auto mb-14" },
                            React.createElement("span", { className: "text-xs font-black text-amber-500 uppercase tracking-widest block mb-2" }, t('I NOSTRI STORE', 'OUR STORES')),
                            React.createElement("h2", { className: "font-display font-black text-3xl sm:text-4xl text-zinc-950 tracking-tight" }, t('Dove Trovarci.', 'Find Us.')),
                            React.createElement("p", { className: "text-zinc-500 text-xs sm:text-sm mt-2" }, t('Seleziona la tua sede per ritirare il tuo smash caldo e croccante.', 'Select your kitchen to pick up your hot & crispy smash burger.'))),
                        React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto" }, STORE_LOCATIONS.map((loc) => {
                            const isActive = activeLocationId === loc.id;
                            const sched = getStoreScheduleStatus(loc.id, new Date(nowTick), null, lang);
                            return (React.createElement("div", { key: loc.id, onClick: () => setActiveLocationId(isActive ? null : loc.id), className: `group rounded-3xl p-5 sm:p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between gap-3 border select-none ${sched.isWip
                                    ? 'bg-stone-100/90 border-stone-300/80 opacity-90'
                                    : isActive
                                        ? 'bg-[#fff8c9] border-[#ffee00] scale-[1.03] shadow-[0_14px_38px_rgba(255,238,0,0.5)] ring-4 ring-[#ffee00]/40'
                                        : 'bg-[#f5f2e3] border-stone-200/60 shadow-sm hover:shadow-md hover:scale-[1.01]'}` },
                                React.createElement("div", { className: "flex items-start justify-between gap-3" },
                                    React.createElement("div", { className: "flex-1 min-w-0" },
                                        React.createElement("div", { className: "flex items-center gap-2 flex-wrap mb-1" },
                                            React.createElement("h3", { className: "font-display font-black text-xl sm:text-2xl text-zinc-950 tracking-tight" }, loc.name),
                                            React.createElement("span", { className: `text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${sched.isWip
                                                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                                    : sched.pickupOnlyNow
                                                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                                        : sched.isOpen
                                                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                                            : 'bg-red-100 text-red-700 border border-red-300'}` }, sched.badgeText)),
                                        React.createElement("p", { className: "text-xs sm:text-sm font-light text-zinc-600 leading-relaxed" }, loc.address)),
                                    React.createElement(BurgerLocationIcon, { isRotated: isActive })),
                                React.createElement("div", { className: "space-y-2.5" },
                                    React.createElement("div", { className: "bg-white/80 rounded-xl p-2.5 border border-stone-300/70 text-[11px]" },
                                        React.createElement("div", { className: "flex items-center justify-between gap-2" },
                                            React.createElement("div", { className: "min-w-0" },
                                                React.createElement("span", { className: `font-bold block leading-snug tabular-nums ${sched.isWip ? 'text-amber-800' : 'text-zinc-900'}` }, sched.isWip
                                                    ? t('Apertura prossimamente', 'Opening soon')
                                                    : `${t('Oggi:', 'Today:')} ${sched.todayHours}`),
                                                !sched.isWip && sched.deliveryCutoffLabel && (React.createElement("span", { className: "text-[10px] text-zinc-500 font-medium inline-flex items-center gap-1 mt-0.5 whitespace-nowrap" },
                                                    React.createElement(NipIcon, { name: "consegna", className: "w-3 h-3" }),
                                                    React.createElement("span", null,
                                                        t('Rider entro le', 'Riders until'),
                                                        " ",
                                                        sched.deliveryCutoffLabel)))),
                                            !sched.isWip && sched.weeklyRows?.length > 0 && (React.createElement("button", { type: "button", onClick: (e) => {
                                                    e.stopPropagation();
                                                    setExpandedHoursStoreId(expandedHoursStoreId === loc.id ? null : loc.id);
                                                }, className: "text-[10px] font-bold text-zinc-700 hover:text-black bg-stone-100 hover:bg-stone-200 px-2.5 py-1 rounded-lg border border-stone-300/80 shrink-0 cursor-pointer transition-colors" }, expandedHoursStoreId === loc.id ? t('Chiudi ▴', 'Hide ▴') : t('Orari ▾', 'Hours ▾')))),
                                        expandedHoursStoreId === loc.id && sched.weeklyRows?.length > 0 && (React.createElement("div", { className: "mt-2 pt-2 border-t border-stone-200/80 space-y-1" }, sched.weeklyRows.map((row, rIdx) => (React.createElement("div", { key: rIdx, className: "flex items-center justify-between gap-2 text-[10.5px] leading-snug" },
                                            React.createElement("span", { className: "text-zinc-500 font-medium shrink-0" }, row.label),
                                            React.createElement("span", { className: "text-zinc-900 font-bold text-right tabular-nums" }, row.value))))))),
                                    React.createElement("div", { className: "flex items-center justify-between gap-2 flex-wrap" },
                                        (() => {
                                            const storePhone = getStorePhone(loc, siteConfig);
                                            return storePhone ? (React.createElement("a", { href: formatTelHref(storePhone), onClick: (e) => e.stopPropagation(), className: "inline-flex items-center gap-1.5 text-xs font-mono font-bold text-zinc-800 hover:text-red-600 bg-white/85 hover:bg-white px-2.5 py-1 rounded-xl border border-stone-300/80 transition-colors shadow-sm", title: `Chiama ${loc.name} per urgenze o informazioni` },
                                                React.createElement("span", null, "\uD83D\uDCDE"),
                                                React.createElement("span", null, storePhone))) : React.createElement("span", null);
                                        })(),
                                        React.createElement("button", { type: "button", onClick: (e) => {
                                                e.stopPropagation();
                                                setMapsModalLocation(loc);
                                            }, className: "inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 tracking-wide transition-colors py-1" },
                                            React.createElement("span", null, t('APRI IN MAPS →', 'OPEN IN MAPS →')))),
                                    sched.isWip ? (React.createElement("div", { className: "py-2 px-3 rounded-xl text-xs font-display font-bold bg-stone-200 text-zinc-600 text-center border border-stone-300 cursor-not-allowed" }, t('Work in progress • Presto aperto', 'Work in progress • Opening soon'))) : (React.createElement("button", { type: "button", onClick: (e) => {
                                            e.stopPropagation();
                                            setSelectedStoreId(loc.id);
                                            localStorage.setItem('nip_selected_store', loc.id);
                                            scrollToSection('menu');
                                        }, className: `w-full py-2.5 px-3 rounded-xl text-xs font-display font-black transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer ${selectedStoreId === loc.id
                                            ? 'bg-black text-[#ffee00]'
                                            : 'bg-black hover:bg-zinc-800 text-white'}` },
                                        React.createElement("span", null, selectedStoreId === loc.id ? t('✓ Sede Attiva per Ordini', '✓ Active Store') : t('Ordina da questa sede →', 'Order from this store →')))))));
                        })))),
                React.createElement("section", { id: "contatti", className: "scroll-mt-24 py-16 sm:py-24 bg-[#fdfcf8] text-zinc-950 border-b border-zinc-200/80" },
                    React.createElement("div", { className: "max-w-4xl sm:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8" },
                        React.createElement("div", { className: "bg-white rounded-3xl sm:rounded-[36px] p-8 sm:p-14 lg:p-16 shadow-[0_20px_50px_rgba(0,0,0,0.07)] border border-stone-200/70 text-center relative overflow-hidden" },
                            React.createElement("div", { className: "absolute top-0 right-0 w-64 h-64 bg-amber-100/30 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" }),
                            React.createElement("div", { className: "absolute bottom-0 left-0 w-64 h-64 bg-rose-100/30 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" }),
                            React.createElement("div", { className: "relative z-10 max-w-2xl mx-auto" }, !isContactFormOpen ? (React.createElement(React.Fragment, null,
                                React.createElement("img", { src: "/images/mascot/mascot-phone.png", alt: "Ordina online", className: "w-20 h-24 sm:w-24 sm:h-28 mx-auto mb-3 object-contain drop-shadow-md" }),
                                React.createElement("h2", { className: "font-display font-black text-3xl sm:text-5xl lg:text-6xl text-zinc-950 tracking-tight leading-tight" }, trSiteText(siteConfig?.contacts?.title || "Fame? Take a NIP.", siteConfig?.contacts?.titleEn)),
                                React.createElement("p", { className: "text-zinc-600 font-medium text-sm sm:text-base lg:text-lg mt-3 sm:mt-4 leading-relaxed" }, trSiteText(siteConfig?.contacts?.subtitle || "Ordina online, ritira in negozio o seguici su Instagram per le novità.", siteConfig?.contacts?.subtitleEn)),
                                React.createElement("div", { className: "flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 mt-8 sm:mt-10" },
                                    React.createElement("button", { type: "button", onClick: () => {
                                            setIsContactFormOpen(true);
                                            setContactSuccess(false);
                                            setContactError('');
                                        }, className: "w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-black hover:bg-zinc-800 text-white font-display font-bold text-sm sm:text-base px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 active:scale-95 group cursor-pointer" },
                                        React.createElement("span", null, trSiteText(siteConfig?.contacts?.btn1Text || "Contattaci", siteConfig?.contacts?.btn1TextEn)),
                                        React.createElement("span", { className: "text-[#ffee00] font-black group-hover:translate-x-0.5 transition-transform" }, "\u2709")),
                                    React.createElement("a", { href: sanitizeExternalUrl(siteConfig?.contacts?.btn2Link || "https://instagram.com/nip.burger", "https://instagram.com/nip.burger"), target: "_blank", rel: "noopener noreferrer", className: "w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-white hover:bg-zinc-50 text-zinc-950 font-display font-black text-sm sm:text-base px-8 py-4 rounded-2xl shadow-md hover:shadow-lg border-2 border-zinc-950 transition-all duration-200 hover:scale-105 active:scale-95 group" },
                                        React.createElement("svg", { className: "w-4 h-4 fill-current text-pink-600 group-hover:scale-110 transition-transform", viewBox: "0 0 24 24" },
                                            React.createElement("path", { d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" })),
                                        React.createElement("span", null, trSiteText(siteConfig?.contacts?.btn2Text || "@NIP.BURGER", siteConfig?.contacts?.btn2TextEn)))))) : contactSuccess ? (React.createElement("div", { className: "py-4 space-y-5 text-center animate-in fade-in duration-200" },
                                React.createElement("div", { className: "w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 border-2 border-emerald-300 flex items-center justify-center text-2xl mx-auto shadow-sm font-black" }, "\u2713"),
                                React.createElement("div", { className: "space-y-2" },
                                    React.createElement("h3", { className: "font-display font-black text-2xl sm:text-3xl text-zinc-950" }, t('Richiesta inviata!', 'Request Sent!')),
                                    React.createElement("p", { className: "text-sm text-zinc-600 max-w-md mx-auto leading-relaxed" },
                                        t('Grazie ', 'Thank you '),
                                        React.createElement("strong", { className: "text-zinc-950" },
                                            contactForm.firstName,
                                            " ",
                                            contactForm.lastName),
                                        t(', abbiamo ricevuto il tuo messaggio e ti risponderemo al più presto su ', ', we received your message and will reply shortly at '),
                                        React.createElement("strong", { className: "text-zinc-950" }, contactForm.email),
                                        ".")),
                                React.createElement("div", { className: "flex flex-col sm:flex-row items-center justify-center gap-3 pt-2" },
                                    React.createElement("button", { type: "button", onClick: () => {
                                            setContactForm({ firstName: '', lastName: '', email: '', message: '' });
                                            setContactSuccess(false);
                                        }, className: "w-full sm:w-auto px-6 py-3 rounded-2xl bg-black hover:bg-zinc-800 text-white font-display font-bold text-xs sm:text-sm cursor-pointer transition-all" }, t('Invia un altro messaggio', 'Send another message')),
                                    React.createElement("button", { type: "button", onClick: () => {
                                            setContactForm({ firstName: '', lastName: '', email: '', message: '' });
                                            setContactSuccess(false);
                                            setIsContactFormOpen(false);
                                        }, className: "w-full sm:w-auto px-6 py-3 rounded-2xl border-2 border-zinc-300 hover:border-zinc-950 text-zinc-800 font-display font-bold text-xs sm:text-sm cursor-pointer transition-all" }, t('Chiudi', 'Close'))))) : (React.createElement("form", { onSubmit: handleSubmitContactForm, className: "text-left space-y-4 animate-in fade-in duration-200" },
                                React.createElement("div", { className: "flex items-start justify-between gap-4 pb-3 border-b border-stone-200" },
                                    React.createElement("div", null,
                                        React.createElement("span", { className: "text-[11px] font-black uppercase tracking-widest text-amber-600 block" }, t('Scrivici direttamente', 'Write to us')),
                                        React.createElement("h3", { className: "font-display font-black text-2xl sm:text-3xl text-zinc-950 mt-0.5" }, t('Come possiamo aiutarti?', 'How can we help?'))),
                                    React.createElement("button", { type: "button", onClick: () => setIsContactFormOpen(false), className: "px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-zinc-700 font-bold text-xs cursor-pointer transition-colors shrink-0" },
                                        "\u2715 ",
                                        t('Chiudi', 'Close'))),
                                React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5" },
                                    React.createElement("div", null,
                                        React.createElement("label", { className: "block text-xs font-bold text-zinc-800 mb-1" }, t('Nome *', 'First Name *')),
                                        React.createElement("input", { type: "text", required: true, value: contactForm.firstName, onChange: (e) => setContactForm({ ...contactForm, firstName: e.target.value }), placeholder: t('Il tuo nome', 'Your first name'), className: "w-full bg-[#fdfcf8] border border-stone-300 focus:border-zinc-950 rounded-2xl px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 outline-none transition-colors" })),
                                    React.createElement("div", null,
                                        React.createElement("label", { className: "block text-xs font-bold text-zinc-800 mb-1" }, t('Cognome *', 'Last Name *')),
                                        React.createElement("input", { type: "text", required: true, value: contactForm.lastName, onChange: (e) => setContactForm({ ...contactForm, lastName: e.target.value }), placeholder: t('Il tuo cognome', 'Your last name'), className: "w-full bg-[#fdfcf8] border border-stone-300 focus:border-zinc-950 rounded-2xl px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 outline-none transition-colors" }))),
                                React.createElement("div", null,
                                    React.createElement("label", { className: "block text-xs font-bold text-zinc-800 mb-1" }, "Email *"),
                                    React.createElement("input", { type: "email", required: true, value: contactForm.email, onChange: (e) => setContactForm({ ...contactForm, email: e.target.value }), placeholder: "name@example.com", className: "w-full bg-[#fdfcf8] border border-stone-300 focus:border-zinc-950 rounded-2xl px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 outline-none transition-colors" })),
                                React.createElement("div", null,
                                    React.createElement("label", { className: "block text-xs font-bold text-zinc-800 mb-1" }, t('Cosa vuoi chiedere? *', 'Your message *')),
                                    React.createElement("textarea", { rows: 4, required: true, maxLength: 2000, value: contactForm.message, onChange: (e) => setContactForm({ ...contactForm, message: e.target.value }), placeholder: t('Scrivi qui la tua richiesta su ordini, sedi, eventi, allergeni o collaborazioni...', 'Write your message about orders, locations, events, allergens or collaborations...'), className: "w-full bg-[#fdfcf8] border border-stone-300 focus:border-zinc-950 rounded-2xl px-4 py-3 text-sm text-zinc-950 placeholder-zinc-400 outline-none transition-colors resize-y" })),
                                contactError && (React.createElement("div", { className: "p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold" }, contactError)),
                                React.createElement("div", { className: "flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-1" },
                                    React.createElement("button", { type: "button", onClick: () => setIsContactFormOpen(false), className: "w-full sm:w-auto px-6 py-3.5 rounded-2xl border-2 border-stone-300 hover:border-zinc-950 text-zinc-800 font-display font-bold text-sm cursor-pointer transition-all" }, t('Annulla', 'Cancel')),
                                    React.createElement("button", { type: "submit", disabled: contactSending, className: "w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-black hover:bg-zinc-800 disabled:opacity-60 text-white font-display font-bold text-sm px-8 py-3.5 rounded-2xl shadow-lg cursor-pointer transition-all active:scale-95" },
                                        React.createElement("span", null, contactSending ? t('Invio in corso...', 'Sending...') : t('Invia Richiesta', 'Send Request')),
                                        React.createElement("span", { className: "text-[#ffee00] font-black" }, "\u2192")))))))))))),
            React.createElement("footer", { className: "bg-[#090A0E] border-t border-zinc-800/80 py-10 max-md:pb-28 mt-12 text-zinc-400 text-xs" },
                React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6" },
                    React.createElement("div", { className: "flex flex-col md:flex-row items-start md:items-center justify-between gap-6" },
                        React.createElement("div", { className: "flex items-center gap-3" },
                            React.createElement("img", { src: siteConfig?.logoUrl || "/logo.png", alt: siteConfig?.brandName || "Nip Burger - Smash In Town", className: "h-10 w-auto object-contain" }),
                            React.createElement("span", { className: "text-zinc-600" }, "|"),
                            React.createElement("div", null,
                                React.createElement("span", { className: "text-white font-bold block" }, siteConfig?.brandName || "Nip Burger - Smash In Town"),
                                React.createElement("span", { className: "text-[11px] text-zinc-500" }, "Small Spaces. Big Flavor."))),
                        React.createElement("div", { className: "flex flex-wrap items-center gap-3" },
                            React.createElement("button", { type: "button", onClick: () => setIsAllergenModalOpen(true), className: "bg-[#151824] hover:bg-[#1E2334] text-amber-300 border border-amber-500/30 px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 font-bold text-xs shadow-sm" },
                                React.createElement("span", null, "\uD83D\uDCCB"),
                                React.createElement("span", null, t('Allergeni & Protocollo HACCP', 'Allergens & HACCP Protocol'))),
                            React.createElement("button", { type: "button", onClick: () => setIsPrivacyModalOpen(true), className: "bg-[#12141E] hover:bg-[#191C2A] text-zinc-300 border border-zinc-800 px-3.5 py-2 rounded-xl transition-colors cursor-pointer text-xs font-medium" }, "Privacy Policy (GDPR)"),
                            React.createElement("a", { href: "#admin", onClick: (e) => { e.preventDefault(); window.location.hash = 'admin'; setViewMode(mgmtSession ? 'admin_dashboard' : 'admin_login'); }, className: "text-zinc-500 hover:text-zinc-300 px-3 py-2 rounded-xl border border-zinc-800/70 transition-colors flex items-center gap-1.5 cursor-pointer select-none text-xs", title: "Accesso Riservato Staff & Gestione (Scorciatoia: Alt+A)" },
                                React.createElement(NipIcon, { name: "lucchetto", className: "w-3.5 h-3.5" }),
                                React.createElement("span", null, "Area Riservata Staff")))),
                    React.createElement("div", { className: "pt-5 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500" },
                        React.createElement("p", null,
                            "\u00A9 2026 ",
                            siteConfig?.brandName || "Nip Burger - Smash In Town",
                            ". Tutti i diritti riservati."),
                        React.createElement("p", null, "Informazioni su allergeni e sicurezza alimentare HACCP ai sensi del Reg. UE 1169/2011 e Reg. CE 852/2004 disponibili nella sezione dedicata.")))),
            selectedAdventOffer && (() => {
                const isTodayModal = romeDateInfo.ready && romeDateInfo.month === 12 && selectedAdventOffer.day === romeDateInfo.day;
                const isFutureModal = !romeDateInfo.ready || romeDateInfo.month < 12 || (romeDateInfo.month === 12 && selectedAdventOffer.day > romeDateInfo.day);
                const isActiveCode = promoCode === selectedAdventOffer.promoCode && Boolean(selectedAdventOffer.promoCode);
                const targetProd = selectedAdventOffer.targetProductIds?.[0]
                    ? products.find((p) => p.id === selectedAdventOffer.targetProductIds[0])
                    : null;
                const alreadyInCart = targetProd ? cart.some((i) => i.productId === targetProd.id) : false;
                return (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4" },
                    React.createElement("div", { className: "fixed inset-0 bg-black/80 backdrop-blur-md", onClick: () => setSelectedAdventOffer(null) }),
                    React.createElement("div", { className: "relative overflow-hidden bg-gradient-to-br from-[#12141E] via-[#1c1218] to-[#12141E] mobile-liquid-glass-modal border-2 border-[#ffee00]/80 rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 text-white space-y-5 animate-in fade-in zoom-in-95 duration-200" },
                        React.createElement("div", { className: "absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-red-600 via-[#ffee00] to-red-600" }),
                        React.createElement("button", { type: "button", onClick: () => setSelectedAdventOffer(null), "aria-label": t('Chiudi modale Avvento', 'Close Advent modal'), className: "absolute top-4 right-4 bg-black/60 hover:bg-black text-white w-8 h-8 rounded-full flex items-center justify-center border border-white/15 cursor-pointer" }, "\u2715"),
                        (() => {
                            const modalMedia = getAdventOfferMedia(selectedAdventOffer);
                            return (React.createElement("div", { className: "flex items-center gap-3.5 pr-8" },
                                React.createElement("div", { className: "relative shrink-0 w-16 h-16 p-1 rounded-2xl bg-gradient-to-br from-red-600 via-[#ffee00] to-red-600 shadow-lg" },
                                    React.createElement("div", { className: "w-full h-full rounded-[11px] overflow-hidden bg-zinc-950 relative" },
                                        React.createElement("img", { src: modalMedia.image, alt: t(selectedAdventOffer.title, selectedAdventOffer.titleEn), className: `w-full h-full ${modalMedia.isDrink ? 'object-contain p-1' : 'object-cover'}` }),
                                        React.createElement("span", { className: "absolute top-1 left-1 bg-[#ffee00] text-zinc-950 px-1 py-0.5 rounded text-[8px] font-black leading-none" }, String(selectedAdventOffer.day).padStart(2, '0')))),
                                React.createElement("div", null,
                                    React.createElement("div", { className: "flex flex-wrap items-center gap-1.5 mb-1" },
                                        React.createElement("span", { className: `text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full inline-block ${isTodayModal ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300'}` }, isTodayModal ? t('Offerta di Oggi', 'Today’s Deal') : t(`Offerta del ${selectedAdventOffer.day} Dicembre`, `Dec ${selectedAdventOffer.day} Deal`)),
                                        selectedAdventOffer.timeWindow === 'lunch' && (React.createElement("span", { className: "text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30" },
                                            "\u2600\uFE0F ",
                                            t('Solo a Pranzo (<16:00)', 'Lunch Only (<16:00)'))),
                                        selectedAdventOffer.timeWindow === 'evening' && (React.createElement("span", { className: "text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200 border border-indigo-400/30" },
                                            "\uD83C\uDF19 ",
                                            t('Solo la Sera (>=18:00)', 'Evening Only (>=18:00)')))),
                                    React.createElement("h3", { className: "font-display font-black text-xl text-white leading-tight" }, t(selectedAdventOffer.title, selectedAdventOffer.titleEn)))));
                        })(),
                        React.createElement("p", { className: "text-xs sm:text-sm text-zinc-300 leading-relaxed bg-black/35 border border-zinc-800 rounded-2xl p-3.5" },
                            t(selectedAdventOffer.description, selectedAdventOffer.descriptionEn),
                            selectedAdventOffer.minOrder > 0 && (React.createElement("span", { className: "block mt-2 text-xs font-bold text-[#ffee00]" }, t(`Ordine minimo: €${Number(selectedAdventOffer.minOrder).toFixed(2)}`, `Minimum order: €${Number(selectedAdventOffer.minOrder).toFixed(2)}`)))),
                        isTodayModal ? (React.createElement("button", { type: "button", onClick: () => {
                                handleApplyPromoCode(selectedAdventOffer.promoCode);
                                setSelectedAdventOffer(null);
                                if (targetProd && !alreadyInCart && selectedStoreId && isProductAvailableAtStore(targetProd.id, selectedStoreId)) {
                                    if (isProductCustomizable(targetProd)) {
                                        setSelectedProduct(targetProd);
                                    }
                                    else {
                                        handleQuickAddToCart(targetProd);
                                    }
                                }
                                else if (cart.length > 0) {
                                    setIsCartOpen(true);
                                }
                                else {
                                    scrollToSection('menu');
                                }
                            }, className: `w-full py-3.5 px-5 rounded-2xl font-display font-black text-sm shadow-xl cursor-pointer transition-all active:scale-95 ${isActiveCode ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400' : 'bg-[#ffee00] text-zinc-950 hover:bg-[#ffe600]'}` }, isActiveCode
                            ? (cart.length > 0 ? t('✓ Offerta Attiva • Apri Carrello →', '✓ Deal Active • Open Cart →') : t('✓ Offerta Attiva • Scegli dal Menù →', '✓ Deal Active • Go to Menu →'))
                            : (targetProd && !alreadyInCart && selectedStoreId
                                ? t(`Attiva & Aggiungi ${targetProd.name} →`, `Activate & Add ${targetProd.name} →`)
                                : t('Attiva Offerta & Ordina Ora →', 'Activate Deal & Order →')))) : (React.createElement("div", { className: "text-center text-xs font-bold text-zinc-400 bg-zinc-900/80 border border-zinc-800 rounded-2xl py-3 px-4" }, !romeDateInfo.ready
                            ? t('Verifica orario server in corso...', 'Checking server clock...')
                            : isFutureModal
                                ? t(`Questa casella è bloccata fino al ${selectedAdventOffer.day} Dicembre (orario server Roma).`, `This door is locked until Dec ${selectedAdventOffer.day} (Rome server time).`)
                                : t('Questa offerta è scaduta a mezzanotte e non può più essere utilizzata.', 'This offer expired at midnight and can no longer be used.'))))));
            })(),
            selectedProduct && (React.createElement(ProductModal, { key: selectedProduct.id, product: selectedProduct, storeId: selectedStoreId, orderType: orderType, onClose: () => setSelectedProduct(null), onAdd: handleAddToCart, onOpenAllergens: () => setIsAllergenModalOpen(true) })),
            React.createElement(AllergenModal, { isOpen: isAllergenModalOpen, onClose: () => setIsAllergenModalOpen(false), products: products }),
            React.createElement(PrivacyModal, { isOpen: isPrivacyModalOpen, onClose: () => setIsPrivacyModalOpen(false), legal: siteConfig?.legal }),
            React.createElement(LocationOrderModal, { isOpen: isLocationModalOpen, onClose: () => setIsLocationModalOpen(false), selectedStoreId: selectedStoreId, currentOrderType: orderType, onConfirm: handleConfirmStoreSelection, siteConfig: siteConfig }),
            clientToast && (React.createElement("div", { role: "status", "aria-live": "polite", className: `fixed left-1/2 -translate-x-1/2 z-[80] w-[calc(100vw-1.5rem)] sm:w-auto sm:max-w-md bg-zinc-950/95 text-white border border-[#ffee00]/50 rounded-2xl px-3.5 py-2.5 shadow-2xl flex items-center justify-between gap-2.5 backdrop-blur-md animate-in fade-in slide-in-from-top-3 duration-200 ${(isCheckoutOpen || selectedProduct || isLocationModalOpen || selectedAdventOffer || isCartOpen)
                    ? 'top-3 sm:top-4'
                    : 'top-[72px] sm:top-[84px]'}` },
                React.createElement("span", { className: "text-xs sm:text-sm font-bold text-[#ffee00] leading-snug" }, clientToast.message),
                React.createElement("div", { className: "flex items-center gap-1.5 shrink-0" },
                    !isCartOpen && !isCheckoutOpen && cart.length > 0 && (React.createElement("button", { type: "button", onClick: () => {
                            setClientToast(null);
                            setIsCartOpen(true);
                        }, className: "text-[11px] font-black uppercase bg-[#ffee00] text-zinc-950 px-2.5 py-1 rounded-xl cursor-pointer hover:bg-[#ffe600] transition-colors" }, t('Carrello →', 'Cart →'))),
                    React.createElement("button", { type: "button", onClick: () => setClientToast(null), "aria-label": t('Chiudi notifica', 'Close notification'), className: "w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer" }, "\u2715")))),
            isTrackerOpen && activeOrder && (React.createElement("div", { role: "dialog", "aria-modal": "true", "aria-label": "Stato della Comanda", className: "fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6" },
                React.createElement("div", { className: "fixed inset-0 bg-black/80 backdrop-blur-md animate-backdrop-fade", onClick: () => setIsTrackerOpen(false) }),
                React.createElement("div", { className: "relative bg-[#151822] mobile-liquid-glass-modal border border-zinc-700/80 rounded-3xl max-w-xl w-full max-h-[82dvh] sm:max-h-[86vh] overflow-y-auto overscroll-contain custom-scrollbar p-5 sm:p-8 shadow-2xl shadow-black z-10 animate-slide-up-modal", style: { WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' } },
                    React.createElement("button", { type: "button", onClick: () => setIsTrackerOpen(false), "aria-label": "Chiudi stato comanda", className: "absolute top-4 right-4 w-9 h-9 rounded-full bg-zinc-800/90 hover:bg-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center font-bold text-sm transition-colors cursor-pointer" }, "\u2715"),
                    React.createElement("div", { className: "flex flex-wrap items-start justify-between gap-3 pb-5 pr-10 border-b border-zinc-800" },
                        React.createElement("div", null,
                            React.createElement("div", { className: "flex flex-wrap items-center gap-2" },
                                React.createElement("span", { className: "bg-[#ffee00] text-black text-[11px] font-mono font-black px-2.5 py-0.5 rounded-full" },
                                    "ORDINE #",
                                    activeOrder.id),
                                activeOrder.scheduledSlot && (React.createElement("span", { className: "bg-amber-400/20 text-[#ffee00] border border-[#ffee00]/50 text-[11px] font-mono font-black px-2.5 py-0.5 rounded-full" },
                                    "\uD83D\uDCC5 PRENOTATO OGGI \u2022 ",
                                    activeOrder.scheduledSlot)),
                                React.createElement("span", { className: "text-zinc-300 text-xs font-bold inline-flex items-center gap-1 flex-wrap" },
                                    React.createElement(IconText, { text: `📍 ${activeOrder.storeName || 'Catania'} (${activeOrder.orderType === 'asporto' ? '🛍️ Ritiro' : '🛵 Consegna'})`, iconClass: "w-3.5 h-3.5" })),
                                React.createElement("span", { className: "inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full" },
                                    React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" }),
                                    React.createElement("span", null, "Live"))),
                            React.createElement("h2", { className: "font-display font-black text-2xl sm:text-3xl text-white mt-2" }, "Stato della Comanda")),
                        React.createElement("div", { className: "text-right" },
                            React.createElement("span", { className: "text-[10px] text-zinc-400 uppercase font-bold tracking-wider block" }, "Totale"),
                            React.createElement("span", { className: "text-[#ffee00] font-mono font-black text-xl" },
                                "\u20AC",
                                (activeOrder.total || 0).toFixed(2)))),
                    activeOrder.status === 'annullato' || activeOrder.refundStatus === 'REFUNDED' || activeOrder.refundStatus === 'PARTIAL_REFUNDED' ? (React.createElement("div", { className: "my-6 bg-red-950/40 border border-red-500/40 rounded-2xl p-4 space-y-2 text-center" },
                        React.createElement("img", { src: getOrderMascot(activeOrder.status), alt: t('Ordine annullato', 'Order cancelled'), className: "w-24 h-28 mx-auto object-contain drop-shadow-lg" }),
                        React.createElement("h4", { className: "font-display font-black text-base text-white" }, activeOrder.status === 'annullato'
                            ? t('Ordine Annullato', 'Order Cancelled')
                            : t('Rimborso Parziale Emesso', 'Partial Refund Issued')),
                        (activeOrder.refundStatus === 'REFUNDED' || activeOrder.refundStatus === 'PARTIAL_REFUNDED') && (React.createElement("div", { className: "bg-emerald-950/50 border border-emerald-500/40 rounded-xl p-3 text-xs text-emerald-200 space-y-1" },
                            React.createElement("p", { className: "font-black text-emerald-300" }, t(`Rimborso emesso: €${(activeOrder.refundAmount || 0).toFixed(2)}`, `Refund issued: €${(activeOrder.refundAmount || 0).toFixed(2)}`)),
                            activeOrder.refundId && (React.createElement("p", { className: "font-mono text-[11px] text-zinc-300" }, t(`Codice pratica: ${activeOrder.refundId}`, `Refund ID: ${activeOrder.refundId}`))))),
                        activeOrder.refundReason && (React.createElement("p", { className: "text-[11px] text-zinc-300 italic" }, activeOrder.refundReason)))) : (React.createElement("div", { className: "my-5" },
                        React.createElement("div", { className: "flex items-center justify-center gap-4 mb-5 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-3 sm:p-4" },
                            React.createElement("img", { src: getOrderMascot(activeOrder.status), alt: activeOrder.status, className: "w-20 h-24 sm:w-24 sm:h-28 object-contain shrink-0 drop-shadow-lg" }),
                            React.createElement("div", { className: "text-left" },
                                React.createElement("span", { className: "text-[10px] font-black uppercase tracking-widest text-[#ffee00] block" }, t('AGGIORNAMENTO LIVE', 'LIVE STATUS')),
                                React.createElement("p", { className: "font-display font-black text-base sm:text-lg text-white leading-tight mt-0.5" }, activeOrder.status === 'ricevuto'
                                    ? t('Comanda ricevuta!', 'Order received!')
                                    : activeOrder.status === 'in_preparazione'
                                        ? t('Smash sulla piastra!', 'On the grill!')
                                        : activeOrder.status === 'pronto'
                                            ? (activeOrder.orderType === 'domicilio'
                                                ? t('Il rider sta arrivando!', 'Rider on the way!')
                                                : t('Pronto per il ritiro!', 'Ready for pickup!'))
                                            : t('Ordine completato!', 'Order completed!')),
                                React.createElement("p", { className: "text-[11px] text-zinc-400 mt-1" }, activeOrder.status === 'ricevuto'
                                    ? t('La cucina ha appena preso in carico il tuo ordine.', 'The kitchen just received your ticket.')
                                    : activeOrder.status === 'in_preparazione'
                                        ? t('I nostri chef stanno preparando il tuo smash fresco.', 'Our chefs are smashing your burger fresh.')
                                        : activeOrder.status === 'pronto'
                                            ? t('Caldo e croccante, tutto pronto!', 'Hot and crispy, all ready!')
                                            : t('Buon appetito da Nip Burger!', 'Enjoy your Nip Burger!')))),
                        React.createElement("div", { className: "grid grid-cols-4 gap-2 text-center relative" }, [
                            { id: 'ricevuto', label: t('Ricevuto', 'Received'), icon: '📝' },
                            { id: 'in_preparazione', label: t('In Piastra', 'On the Grill'), icon: '🔥' },
                            { id: 'pronto', label: t('Pronto', 'Ready'), icon: '📦' },
                            { id: 'completato', label: t('Completato', 'Completed'), icon: '🎉' },
                        ].map((step, idx) => {
                            const statusOrder = ['ricevuto', 'in_preparazione', 'pronto', 'completato'];
                            const currentIdx = statusOrder.indexOf(activeOrder.status);
                            const isDone = currentIdx >= idx;
                            const isCurrent = currentIdx === idx;
                            return (React.createElement("div", { key: step.id, className: "flex flex-col items-center relative z-10" },
                                React.createElement("div", { className: `w-12 h-12 rounded-2xl flex items-center justify-center text-lg mb-2 transition-all ${isCurrent
                                        ? 'bg-[#ffee00] text-black font-black scale-110 shadow-lg shadow-[#ffee00]/30 ring-4 ring-[#ffee00]/20'
                                        : isDone
                                            ? 'bg-emerald-600 text-white font-bold'
                                            : 'bg-zinc-800/90 text-zinc-500 border border-zinc-700/60'}` }, isDone && !isCurrent ? '✓' : step.icon),
                                React.createElement("span", { className: `text-[11px] font-bold ${isCurrent ? 'text-[#ffee00]' : isDone ? 'text-emerald-400' : 'text-zinc-400'}` }, step.label)));
                        })))),
                    activeOrder.status === 'ricevuto' && (React.createElement("div", { className: "mb-4" },
                        React.createElement("button", { type: "button", onClick: handleCancelActiveOrder, className: "w-full py-2.5 px-4 rounded-xl bg-red-950/50 hover:bg-red-900/70 text-red-200 border border-red-500/40 text-xs font-bold transition-colors cursor-pointer" }, ['PAID', 'PARTIAL_REFUNDED'].includes(activeOrder.paymentStatus)
                            ? t(`✕ Annulla ordine e ricevi rimborso (€${(activeOrder.total || 0).toFixed(2)})`, `✕ Cancel order & get refund (€${(activeOrder.total || 0).toFixed(2)})`)
                            : t('✕ Annulla ordine prima della preparazione', '✕ Cancel order before preparation')))),
                    notifPermission !== 'unsupported' && activeOrder.status !== 'completato' && activeOrder.status !== 'annullato' && (React.createElement("div", { className: "mb-4" },
                        notifPermission === 'default' && (React.createElement("button", { type: "button", onClick: requestBrowserNotificationPermission, className: "w-full py-2.5 px-4 rounded-xl bg-[#ffee00]/15 hover:bg-[#ffee00]/25 text-[#ffee00] border border-[#ffee00]/40 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer" },
                            React.createElement("span", null, "\uD83D\uDD14"),
                            React.createElement("span", null, t('Attiva notifica sul dispositivo quando l\'ordine è pronto', 'Enable browser notification when your order is ready')))),
                        notifPermission === 'granted' && (React.createElement("div", { className: "w-full py-2 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold flex items-center justify-center gap-1.5" },
                            React.createElement("span", null, "\uD83D\uDD14"),
                            React.createElement("span", null, t('Notifiche attive: ti avviseremo appena è pronto!', 'Notifications active: we will alert you as soon as it is ready!')))),
                        notifPermission === 'denied' && (React.createElement("div", { className: "w-full py-2 px-3 rounded-xl bg-zinc-800/70 border border-zinc-700 text-zinc-400 text-[11px] text-center" }, t('🔕 Notifiche bloccate dal browser: tieni aperta questa pagina per gli aggiornamenti in diretta.', '🔕 Browser notifications blocked: keep this page open for live updates.'))))),
                    Array.isArray(activeOrder.items) && activeOrder.items.length > 0 && (React.createElement("div", { className: "bg-[#10131C] border border-zinc-800 rounded-2xl p-4 space-y-2.5 mb-4" },
                        React.createElement("span", { className: "text-[10px] font-black uppercase tracking-wider text-zinc-400 block" },
                            "Riepilogo Comanda (",
                            activeOrder.items.length,
                            " ",
                            activeOrder.items.length === 1 ? 'articolo' : 'articoli',
                            ")"),
                        React.createElement("div", { className: "space-y-2 max-h-44 overflow-y-auto custom-scrollbar pr-1" }, activeOrder.items.map((it, idx) => (React.createElement("div", { key: idx, className: "flex items-start justify-between gap-2 text-xs pb-2 last:pb-0 border-b border-zinc-800/70 last:border-0" },
                            React.createElement("div", { className: "min-w-0" },
                                React.createElement("span", { className: "font-bold text-white" },
                                    it.quantity,
                                    "x ",
                                    it.name),
                                it.size && React.createElement("span", { className: "text-[11px] text-zinc-400 ml-1.5" },
                                    "(",
                                    it.size,
                                    ")"),
                                (it.friesOption || it.drinkOption || (it.dietOption && it.dietOption !== 'Classico')) && (React.createElement("p", { className: "text-[11px] text-amber-300/90 mt-0.5" }, [
                                    it.friesOption ? `Patatine: ${it.friesOption}` : null,
                                    it.drinkOption ? `Bibita: ${it.drinkOption}` : null,
                                    (it.dietOption && it.dietOption !== 'Classico') ? it.dietOption : null
                                ].filter(Boolean).join(' • '))),
                                it.extras?.length > 0 && (React.createElement("p", { className: "text-[11px] text-emerald-400 mt-0.5" },
                                    "+ ",
                                    it.extras.join(', ')))),
                            it.price != null && (React.createElement("span", { className: "font-mono font-bold text-zinc-200 shrink-0" },
                                "\u20AC",
                                (Number(it.price) * Number(it.quantity || 1)).toFixed(2))))))))),
                    (() => {
                        const trackPhone = getStorePhone(activeOrder.storeId, siteConfig);
                        return trackPhone ? (React.createElement("div", { className: "bg-[#1B1F2E] border border-zinc-700/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5" },
                            React.createElement("div", null,
                                React.createElement("span", { className: "text-[10px] font-black uppercase tracking-wider text-amber-400 block" }, "Urgenze sull'ordine o contatto locale"),
                                React.createElement("p", { className: "text-xs text-zinc-300 mt-0.5" },
                                    "Devi comunicare un imprevisto alla sede ",
                                    React.createElement("strong", { className: "text-white" }, activeOrder.storeName || 'Catania'),
                                    "?")),
                            React.createElement("a", { href: formatTelHref(trackPhone), className: "inline-flex items-center justify-center gap-2 bg-[#ffee00] hover:bg-[#ffe600] text-black font-mono font-black text-xs px-4 py-2.5 rounded-xl shadow shrink-0 transition-transform active:scale-95" },
                                React.createElement("span", null, "\uD83D\uDCDE"),
                                React.createElement("span", null, trackPhone)))) : null;
                    })(),
                    React.createElement("div", { className: "flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/80" },
                        React.createElement("button", { type: "button", onClick: () => {
                                localStorage.removeItem('nip_active_order');
                                setActiveOrder(null);
                                setIsTrackerOpen(false);
                            }, className: "text-zinc-500 hover:text-red-400 text-xs font-bold transition-colors cursor-pointer" }, "Archivia Comanda \u2715"),
                        React.createElement("button", { type: "button", onClick: () => setIsTrackerOpen(false), className: "bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors cursor-pointer" }, "Chiudi e continua sul Men\u00F9"))))),
            viewMode === 'client' && !selectedProduct && !selectedAdventOffer && !isCheckoutOpen && !isLocationModalOpen && !isTrackerOpen && !isAllergenModalOpen && !isPrivacyModalOpen && (React.createElement("nav", { "aria-label": "Navigazione sezioni mobile", className: `md:hidden fixed bottom-3 left-2.5 right-2.5 z-40 rounded-[28px] p-1.5 transition-all duration-300 ${isBottomLight ? 'mobile-liquid-glass-light' : 'mobile-liquid-glass'}`, style: { marginBottom: 'env(safe-area-inset-bottom, 0px)' } },
                React.createElement("div", { className: `grid ${adventConfig.enabled ? 'grid-cols-6' : 'grid-cols-5'} items-center gap-0.5` }, [
                    {
                        id: 'menu',
                        label: t('Menù', 'Menu'),
                        onTap: () => scrollToSection('menu'),
                        renderIcon: (isActive) => (React.createElement("svg", { className: "w-[18px] h-[18px]", fill: "none", stroke: "currentColor", strokeWidth: isActive ? "2.4" : "1.9", viewBox: "0 0 24 24" },
                            React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M4 11h16M5 11c0-3.866 3.134-6 7-6s7 2.134 7 6M5 15h14m-13 0c0 2.21 1.79 4 4 4h4c2.21 0 4-1.79 4-4M4 13l2 1 3-1 3 1 3-1 3 1 2-1" })))
                    },
                    ...(adventConfig.enabled ? [{
                            id: 'avvento',
                            label: t('Avvento', 'Advent'),
                            isAdvent: true,
                            onTap: () => scrollToSection('avvento'),
                            renderIcon: () => (React.createElement("span", { "aria-hidden": "true", className: "bg-red-600 text-white text-[10px] font-display font-black px-1.5 py-0.5 rounded shadow-sm tracking-tighter leading-none" }, romeDateInfo.ready ? String(romeDateInfo.day).padStart(2, '0') : '••'))
                        }] : []),
                    {
                        id: 'novita',
                        label: 'GTA VI',
                        isGta: true,
                        onTap: () => { setSelectedCategory('novita'); scrollToSection('menu'); },
                        renderIcon: () => (React.createElement("span", { className: "font-display font-black text-[13px] tracking-tighter leading-none" }, "VI"))
                    },
                    {
                        id: 'storia',
                        label: t('Storia', 'Story'),
                        onTap: () => scrollToSection('storia'),
                        renderIcon: (isActive) => (React.createElement("svg", { className: "w-[19px] h-[19px]", fill: "none", stroke: "currentColor", strokeWidth: isActive ? "2.4" : "1.9", viewBox: "0 0 24 24" },
                            React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 3c.5 3.5 3.5 5 3.5 8.5a3.5 3.5 0 01-7 0c0-1.3.5-2.6 1.2-3.7C7.6 9 6 11.4 6 14a6 6 0 0012 0c0-4.2-2.8-7.8-6-11z" })))
                    },
                    {
                        id: 'dove-trovarci',
                        label: t('Sedi', 'Stores'),
                        onTap: () => scrollToSection('dove-trovarci'),
                        renderIcon: (isActive) => (React.createElement("svg", { className: "w-[19px] h-[19px]", fill: "none", stroke: "currentColor", strokeWidth: isActive ? "2.4" : "1.9", viewBox: "0 0 24 24" },
                            React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" }),
                            React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 11a3 3 0 11-6 0 3 3 0 016 0z" })))
                    },
                    {
                        id: 'contatti',
                        label: t('Contatti', 'Contact'),
                        onTap: () => scrollToSection('contatti'),
                        renderIcon: (isActive) => (React.createElement("svg", { className: "w-[19px] h-[19px]", fill: "none", stroke: "currentColor", strokeWidth: isActive ? "2.4" : "1.9", viewBox: "0 0 24 24" },
                            React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" })))
                    }
                ].map(item => {
                    const isActive = item.id === 'novita'
                        ? (activeSection === 'menu' && selectedCategory === 'novita')
                        : item.id === 'menu'
                            ? (activeSection === 'menu' && selectedCategory !== 'novita')
                            : activeSection === item.id;
                    return (React.createElement("button", { key: item.id, type: "button", onClick: item.onTap, className: `flex flex-col items-center justify-center py-2 px-0.5 rounded-[22px] transition-all duration-200 cursor-pointer active:scale-90 select-none ${isActive
                            ? (item.isGta
                                ? 'bg-gradient-to-tr from-[#8d4475] via-[#e36468] to-[#f9af6e] text-white font-black shadow-md'
                                : item.isAdvent
                                    ? 'bg-gradient-to-tr from-red-600 to-amber-500 text-white font-black shadow-md'
                                    : 'bg-[#ffee00] text-zinc-950 font-black shadow-md')
                            : (item.isGta
                                ? (isBottomLight ? 'text-[#c23b45] hover:bg-black/5' : 'text-[#ff8d91] hover:bg-white/10')
                                : item.isAdvent
                                    ? (isBottomLight ? 'text-red-700 hover:bg-black/5' : 'text-[#ffee00] hover:bg-white/10')
                                    : (isBottomLight ? 'text-zinc-800 hover:bg-black/5' : 'text-zinc-100 hover:bg-white/10'))}` },
                        React.createElement("span", { className: "flex items-center justify-center h-5" }, item.renderIcon(isActive)),
                        React.createElement("span", { className: `text-[9px] sm:text-[10px] leading-none mt-1 tracking-tight truncate max-w-full ${isActive ? 'font-black' : 'font-semibold opacity-90'}` }, item.label)));
                })))),
            viewMode === 'client' && activeOrder && !isTrackerOpen && !selectedProduct && !isCheckoutOpen && !isLocationModalOpen && !selectedAdventOffer && (React.createElement("aside", { role: "region", "aria-label": "Tracking Ordine Attivo", onClick: () => setIsTrackerOpen(true), className: "fixed bottom-4 max-md:bottom-[88px] left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 bg-[#141721] mobile-liquid-glass border-2 border-[#ffee00] rounded-3xl sm:rounded-2xl p-3.5 shadow-2xl shadow-black/90 flex items-center justify-between cursor-pointer hover:bg-[#1A1E2B] transition-all transform hover:scale-[1.02] active:scale-95 group" },
                React.createElement("div", { className: "flex items-center gap-3" },
                    React.createElement("div", { className: "w-12 h-12 -my-1 flex items-center justify-center shrink-0" },
                        React.createElement("img", { src: getOrderMascot(activeOrder.status), alt: activeOrder.status, className: "w-full h-full object-contain drop-shadow-md" })),
                    React.createElement("div", null,
                        React.createElement("div", { className: "flex items-center gap-2" },
                            React.createElement("span", { className: "font-mono font-black text-xs text-white" },
                                "#",
                                activeOrder.id),
                            activeOrder.scheduledSlot && (React.createElement("span", { className: "text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-[#ffee00] text-black" },
                                "\uD83D\uDCC5 ",
                                activeOrder.scheduledSlot)),
                            React.createElement("span", { className: `text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${activeOrder.status === 'annullato' ? 'bg-red-500/20 text-red-300' :
                                    activeOrder.status === 'ricevuto' ? 'bg-amber-500/20 text-amber-300' :
                                        (activeOrder.status === 'in_preparazione' ? 'bg-orange-500/20 text-orange-300' :
                                            (activeOrder.status === 'pronto' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-blue-500/20 text-blue-300'))}` }, (activeOrder.status === 'annullato' ? (activeOrder.refundStatus === 'REFUNDED' ? t('Rimborsato 💸', 'Refunded 💸') : t('Annullato', 'Cancelled')) :
                                activeOrder.status === 'ricevuto' ? t('Ricevuto', 'Received') :
                                    (activeOrder.status === 'in_preparazione' ? t('In Piastra', 'On the Grill') :
                                        (activeOrder.status === 'pronto' ? React.createElement(IconText, { text: activeOrder.orderType === 'domicilio' ? t('In Consegna 🛵', 'Out for Delivery 🛵') : t('Pronto al Banco 🛍️', 'Ready for Pickup 🛍️'), iconClass: "w-3 h-3" }) : t('Completato', 'Completed')))))),
                        React.createElement("p", { className: "text-[11px] text-zinc-400 mt-0.5" }, t('Tocca per seguire lo stato in tempo reale', 'Tap to track live order status')))),
                React.createElement("span", { className: "text-xs font-bold text-[#ffee00] group-hover:translate-x-1 transition-transform shrink-0" }, t('Dettagli →', 'Details →')))),
            !cookieConsent && !selectedProduct && !isCheckoutOpen && !isLocationModalOpen && (React.createElement("aside", { role: "region", "aria-label": "Informativa Cookie e Privacy", className: "fixed bottom-0 left-0 right-0 z-50 bg-[#11131B]/95 backdrop-blur-md border-t border-zinc-800 p-4 sm:p-5 shadow-2xl max-md:bottom-[88px] max-md:left-3 max-md:right-3 max-md:rounded-3xl max-md:mobile-liquid-glass" },
                React.createElement("div", { className: "max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4" },
                    React.createElement("div", { className: "flex items-start gap-3 text-xs text-zinc-300" },
                        React.createElement("span", { className: "text-2xl" }, "\uD83C\uDF6A"),
                        React.createElement("div", { className: "leading-relaxed" },
                            React.createElement("strong", { className: "text-white" }, "Informativa Cookie & Privacy (GDPR): "),
                            "Utilizziamo cookie tecnici indispensabili per consentirti di selezionare la bottega, gestire il carrello e ordinare online. Non utilizziamo cookie di profilazione pubblicitaria.")),
                    React.createElement("div", { className: "flex items-center gap-2.5 shrink-0 w-full sm:w-auto" },
                        React.createElement("button", { type: "button", onClick: () => setIsPrivacyModalOpen(true), className: "flex-1 sm:flex-none px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold rounded-xl border border-zinc-700 transition-colors cursor-pointer" }, "Informativa Completa"),
                        React.createElement("button", { type: "button", onClick: () => {
                                localStorage.setItem('nip_cookie_consent', 'accepted');
                                setCookieConsent('accepted');
                            }, className: "flex-1 sm:flex-none px-5 py-2 bg-[#ffee00] hover:bg-[#ffe600] text-black text-xs font-display font-black rounded-xl transition-transform active:scale-95 shadow cursor-pointer" }, "Accetta Cookie Tecnici \u2713"))))),
            isCheckoutOpen && (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-hidden" },
                React.createElement("div", { className: "fixed inset-0 bg-black/80 backdrop-blur-md", onClick: () => setIsCheckoutOpen(false) }),
                React.createElement("div", { className: "relative bg-[#141720] mobile-liquid-glass-modal border border-zinc-700/90 rounded-3xl max-w-md sm:max-w-lg md:max-w-xl w-full overflow-hidden shadow-2xl z-10 flex flex-col max-h-[82dvh] sm:max-h-[86vh] animate-in fade-in zoom-in-95 duration-200" },
                    paymentStep === 'input' && (() => {
                        const checkoutSteps = [
                            {
                                id: 'timing',
                                short: t('Sede & Orario', 'Store & Time'),
                                title: t('Sede & Orario', 'Store & Timing'),
                                subtitle: t('Conferma bottega, modalità di ritiro e fascia oraria', 'Confirm store, fulfillment mode and time slot'),
                                icon: 'location',
                            },
                            {
                                id: 'customer',
                                short: t('Dati', 'Details'),
                                title: t('I tuoi Dati', 'Your Contact Details'),
                                subtitle: t('Necessari per ricevuta email e stato live della comanda', 'Needed for your email receipt and live order tracker'),
                                icon: '👤',
                            },
                            ...(orderType === 'domicilio'
                                ? [{
                                        id: 'address',
                                        short: t('Indirizzo', 'Address'),
                                        title: t('Indirizzo di Consegna', 'Delivery Address'),
                                        subtitle: t('Controlla la copertura entro 5 km dalla bottega', 'Verify delivery coverage within 5 km of the store'),
                                        icon: 'consegna',
                                    }]
                                : []),
                            {
                                id: 'payment',
                                short: t('Pagamento', 'Payment'),
                                title: t('Riepilogo & Pagamento', 'Summary & Payment'),
                                subtitle: t('Controlla il totale e scegli come pagare', 'Review your order and choose payment method'),
                                icon: 'carta',
                            },
                        ];
                        const safeCheckoutIdx = Math.min(Math.max(0, checkoutStepIdx), checkoutSteps.length - 1);
                        const currentCheckoutStep = checkoutSteps[safeCheckoutIdx];
                        const isLastCheckoutStep = safeCheckoutIdx === checkoutSteps.length - 1;
                        const checkoutProgressPct = Math.round(((safeCheckoutIdx + 1) / checkoutSteps.length) * 100);
                        const validateAndAdvanceCheckout = () => {
                            if (currentCheckoutStep.id === 'timing') {
                                if (orderTiming === 'now' && activeStoreSchedule && !activeStoreSchedule.isOpen) {
                                    setCheckoutStepError(activeStoreSchedule.errorMessage);
                                    return;
                                }
                                if (orderTiming === 'scheduled' && (!scheduledSlot || getSlotCapacity(scheduledSlot).full)) {
                                    setCheckoutStepError(t('Seleziona una fascia oraria valida per oggi.', 'Please select a valid time slot for today.'));
                                    return;
                                }
                            }
                            else if (currentCheckoutStep.id === 'customer') {
                                const cleanN = (customerName || '').replace(/[<>]/g, '').trim();
                                if (!cleanN) {
                                    setCheckoutStepError(t('Inserisci il tuo Nome e Cognome per proseguire.', 'Please enter your full name to continue.'));
                                    return;
                                }
                                const emailCheck = validateClientEmail(customerEmail);
                                if (!emailCheck.valid) {
                                    setCheckoutStepError(emailCheck.error);
                                    return;
                                }
                                const phoneCheck = validateClientPhoneNumber(customerPhone);
                                if (!phoneCheck.valid) {
                                    setCheckoutStepError(phoneCheck.error);
                                    return;
                                }
                            }
                            else if (currentCheckoutStep.id === 'address') {
                                const cleanStreet = (deliveryStreet || '').replace(/[<>]/g, '').trim();
                                const cleanCivico = (deliveryCivico || '').replace(/[<>]/g, '').trim();
                                const cleanCap = (deliveryCap || '').replace(/[^\d]/g, '').trim();
                                if (!cleanStreet) {
                                    setCheckoutStepError(t('Inserisci la Via / Piazza di consegna.', 'Please enter your delivery street.'));
                                    return;
                                }
                                if (!cleanCivico) {
                                    setCheckoutStepError(t('Il Numero Civico è obbligatorio.', 'Street number is required.'));
                                    return;
                                }
                                if (cleanCap.length !== 5) {
                                    setCheckoutStepError(t('Inserisci un CAP valido di 5 cifre.', 'Please enter a valid 5-digit postal code.'));
                                    return;
                                }
                                const coverage = checkDeliveryCoverage(selectedStoreId, deliveryCap, deliveryStreet);
                                if (!coverage.isDeliverable) {
                                    setCheckoutStepError(coverage.message || t('Indirizzo fuori dal raggio di 5 km.', 'Address outside 5 km delivery radius.'));
                                    return;
                                }
                            }
                            setCheckoutStepError('');
                            setIsSlotDropdownOpen(false);
                            setCheckoutStepIdx(prev => Math.min(checkoutSteps.length - 1, prev + 1));
                            setTimeout(() => checkoutBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' }), 10);
                        };
                        const goPrevCheckout = () => {
                            setCheckoutStepError('');
                            setCheckoutStepIdx(prev => Math.max(0, prev - 1));
                            setTimeout(() => checkoutBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' }), 10);
                        };
                        return (React.createElement("form", { noValidate: true, onSubmit: (e) => {
                                e.preventDefault();
                                if (!isLastCheckoutStep) {
                                    validateAndAdvanceCheckout();
                                }
                            }, className: "flex flex-col flex-1 min-h-0" },
                            React.createElement("div", { className: "p-4 sm:p-5 pb-3 border-b border-zinc-800/80 bg-[#171A24]/90 shrink-0" },
                                React.createElement("div", { className: "flex items-center justify-between gap-2" },
                                    React.createElement("div", { className: "flex items-center gap-2.5 min-w-0" },
                                        React.createElement("img", { src: "/images/mascot/mascot-checkout.png", alt: "Checkout", className: "w-10 h-11 sm:w-12 sm:h-13 object-contain shrink-0 drop-shadow" }),
                                        React.createElement("div", { className: "min-w-0" },
                                            React.createElement("span", { className: "text-[10px] font-display font-black text-[#ffee00] uppercase tracking-wider block" }, t(`Passaggio ${safeCheckoutIdx + 1} di ${checkoutSteps.length}`, `Step ${safeCheckoutIdx + 1} of ${checkoutSteps.length}`)),
                                            React.createElement("h3", { className: "font-display font-black text-lg sm:text-xl text-white leading-tight truncate" }, t('Conferma & Paga', 'Confirm & Pay')))),
                                    React.createElement("div", { className: "flex items-center gap-2 shrink-0" },
                                        React.createElement("div", { className: "bg-black/75 border border-[#ffee00]/40 px-2.5 py-1 rounded-2xl text-right" },
                                            React.createElement("span", { className: "text-[9px] text-zinc-400 block leading-none" }, t('Totale ora', 'Total')),
                                            React.createElement("span", { className: "font-mono font-black text-xs sm:text-sm text-[#ffee00] whitespace-nowrap" },
                                                "\u20AC",
                                                totalAmount.toFixed(2))),
                                        React.createElement("button", { type: "button", onClick: () => setIsCheckoutOpen(false), className: "w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center text-xs cursor-pointer" }, "\u2715"))),
                                React.createElement("div", { className: "mt-3 space-y-2" },
                                    React.createElement("div", { className: "h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden" },
                                        React.createElement("div", { className: "h-full bg-[#ffee00] rounded-full transition-all duration-300", style: { width: `${checkoutProgressPct}%` } })),
                                    React.createElement("div", { className: `grid gap-1.5 ${checkoutSteps.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}` }, checkoutSteps.map((st, idx) => {
                                        const isCur = idx === safeCheckoutIdx;
                                        const isDone = idx < safeCheckoutIdx;
                                        return (React.createElement("button", { key: st.id, type: "button", disabled: idx > safeCheckoutIdx, onClick: () => {
                                                if (idx < safeCheckoutIdx) {
                                                    setCheckoutStepError('');
                                                    setCheckoutStepIdx(idx);
                                                }
                                            }, className: `px-1.5 sm:px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center justify-center gap-1 min-w-0 transition-all ${isCur
                                                ? 'bg-[#ffee00] text-black font-black shadow-sm'
                                                : isDone
                                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 cursor-pointer hover:bg-emerald-500/25'
                                                    : 'bg-zinc-900/70 text-zinc-500 border border-zinc-800 cursor-default'}` },
                                            React.createElement("span", { className: "shrink-0 inline-flex items-center" }, isDone ? '✓' : (NIP_ICONS[st.icon] ? React.createElement(NipIcon, { name: st.icon, className: "w-3.5 h-3.5" }) : st.icon)),
                                            React.createElement("span", { className: "truncate" }, st.short)));
                                    })))),
                            React.createElement("div", { ref: checkoutBodyRef, className: "p-4 sm:p-5 md:p-6 overflow-y-auto overscroll-contain space-y-4 custom-scrollbar flex-1 min-h-0 text-xs md:text-sm", style: { WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' } },
                                React.createElement("div", { className: "space-y-0.5" },
                                    React.createElement("h4", { className: "font-display font-black text-base sm:text-lg md:text-xl text-white flex items-center gap-2" },
                                        React.createElement("span", { className: "inline-flex items-center" }, NIP_ICONS[currentCheckoutStep.icon] ? React.createElement(NipIcon, { name: currentCheckoutStep.icon, className: "w-5 h-5" }) : currentCheckoutStep.icon),
                                        React.createElement("span", null, currentCheckoutStep.title)),
                                    React.createElement("p", { className: "text-[11px] md:text-xs text-zinc-400" }, currentCheckoutStep.subtitle)),
                                currentCheckoutStep.id === 'timing' && (React.createElement("div", { className: "space-y-4 animate-in fade-in duration-150" },
                                    React.createElement("div", { className: "bg-[#1A1E29] p-3 rounded-2xl border border-zinc-700/80 flex items-center justify-between text-xs" },
                                        React.createElement("div", null,
                                            React.createElement("span", { className: "text-zinc-400 block text-[10px] uppercase font-bold tracking-wider" }, "Bottega di preparazione"),
                                            React.createElement("span", { className: "font-bold text-white text-sm inline-flex items-center gap-1.5" },
                                                React.createElement(NipIcon, { name: "location", className: "w-4 h-4" }),
                                                React.createElement("span", null, STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name || 'Catania')),
                                            React.createElement("span", { className: "text-[11px] text-zinc-400 block" }, STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.address)),
                                        React.createElement("button", { type: "button", onClick: () => {
                                                setIsCheckoutOpen(false);
                                                setIsLocationModalOpen(true);
                                            }, className: "text-amber-400 hover:text-amber-300 font-bold text-xs underline" }, "Cambia")),
                                    React.createElement("div", null,
                                        React.createElement("label", { className: "block text-xs font-bold text-zinc-300 mb-1.5" }, "Modalit\u00E0 di Ricezione Ordine"),
                                        React.createElement("div", { className: "grid grid-cols-2 gap-2" },
                                            React.createElement("button", { type: "button", onClick: () => {
                                                    setOrderType('asporto');
                                                    localStorage.setItem('nip_order_type', 'asporto');
                                                    setCheckoutStepError('');
                                                }, className: `py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${orderType === 'asporto'
                                                    ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-md font-black'
                                                    : 'bg-[#1A1E29] text-zinc-400 border-zinc-700 hover:text-white'}` },
                                                React.createElement(NipIcon, { name: "ritiro", className: "w-4 h-4" }),
                                                React.createElement("span", null, t('Ritiro in Sede', 'Store Pickup'))),
                                            React.createElement("button", { type: "button", onClick: () => {
                                                    setOrderType('domicilio');
                                                    localStorage.setItem('nip_order_type', 'domicilio');
                                                    setCheckoutStepError('');
                                                }, className: `py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${orderType === 'domicilio'
                                                    ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-md font-black'
                                                    : 'bg-[#1A1E29] text-zinc-400 border-zinc-700 hover:text-white'}` },
                                                React.createElement(NipIcon, { name: "consegna", className: "w-4 h-4" }),
                                                React.createElement("span", null, t('A Domicilio', 'Delivery'))))),
                                    React.createElement("div", { className: "bg-[#181C26] p-3.5 rounded-2xl border border-zinc-700/80 space-y-3" },
                                        React.createElement("div", { className: "flex items-center justify-between gap-2" },
                                            React.createElement("label", { className: "text-xs font-bold text-white flex items-center gap-1.5" },
                                                React.createElement(NipIcon, { name: "timer", className: "w-4 h-4" }),
                                                React.createElement("span", null, t('Quando vuoi l\'ordine? (Solo oggi)', 'When do you want your order? (Today only)'))),
                                            React.createElement("span", { className: "text-[10px] font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full" }, new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'it-IT', { weekday: 'short', day: 'numeric', month: 'short' }))),
                                        React.createElement("div", { className: "grid grid-cols-2 gap-2" },
                                            React.createElement("button", { type: "button", disabled: activeStoreSchedule && !activeStoreSchedule.isOpen, onClick: () => setOrderTiming('now'), className: `py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-left flex flex-col gap-0.5 ${activeStoreSchedule && !activeStoreSchedule.isOpen
                                                    ? 'bg-zinc-900/60 text-zinc-500 border-zinc-800 cursor-not-allowed opacity-60'
                                                    : orderTiming === 'now'
                                                        ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-md font-black cursor-pointer'
                                                        : 'bg-[#12151E] text-zinc-300 border-zinc-700 hover:text-white cursor-pointer'}` },
                                                React.createElement("span", null,
                                                    "\u26A1 ",
                                                    t('Adesso (Subito)', 'Now (ASAP)')),
                                                React.createElement("span", { className: `text-[10px] font-normal ${orderTiming === 'now' && activeStoreSchedule?.isOpen ? 'text-zinc-800' : 'text-zinc-400'}` }, activeStoreSchedule && !activeStoreSchedule.isOpen
                                                    ? t('Chiuso adesso', 'Closed now')
                                                    : t('Preparazione immediata', 'Prepared right away'))),
                                            React.createElement("button", { type: "button", disabled: !canBookToday, onClick: () => {
                                                    setOrderTiming('scheduled');
                                                    if (!isOnlinePaymentMethod(paymentMethod))
                                                        setPaymentMethod('card');
                                                }, className: `py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-left flex flex-col gap-0.5 ${!canBookToday
                                                    ? 'bg-zinc-900/60 text-zinc-500 border-zinc-800 cursor-not-allowed opacity-60'
                                                    : orderTiming === 'scheduled'
                                                        ? 'bg-[#ffee00] text-black border-[#ffee00] shadow-md font-black cursor-pointer'
                                                        : 'bg-[#12151E] text-zinc-300 border-zinc-700 hover:text-white cursor-pointer'}` },
                                                React.createElement("span", null,
                                                    "\uD83D\uDCC5 ",
                                                    t('Prenota Oggi', 'Schedule Today')),
                                                React.createElement("span", { className: `text-[10px] font-normal ${orderTiming === 'scheduled' ? 'text-zinc-800' : 'text-amber-300'}` }, canBookToday
                                                    ? t('Solo pagamento online', 'Online payment only')
                                                    : t('Nessuna fascia oggi', 'No slots left today')))),
                                        orderTiming === 'scheduled' && (React.createElement("div", { className: "space-y-2.5 pt-1 animate-in fade-in duration-150" },
                                            React.createElement("div", { className: "bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2 text-[11px] text-amber-200 flex items-start gap-2" },
                                                React.createElement(NipIcon, { name: "lucchetto", className: "w-4 h-4 shrink-0 mt-0.5" }),
                                                React.createElement("span", null, t('Prenotazione valida solo per oggi e solo con pagamento online immediato (Carta, Apple Pay / Google Pay o PayPal) per evitare overbooking.', 'Reservations are valid for today only and require instant online payment to prevent overbooking.'))),
                                            todayReservationSlots.length > 0 ? (React.createElement("div", { className: "relative" },
                                                React.createElement("div", { className: "flex items-center justify-between gap-2 mb-1.5" },
                                                    React.createElement("span", { className: "text-[10px] font-bold text-zinc-400 uppercase tracking-wider" }, t(`Fascia oraria di oggi (${openTodaySlots.length} disponibili):`, `Today's time slot (${openTodaySlots.length} available):`)),
                                                    React.createElement("span", { className: "text-[10px] font-mono text-zinc-400" }, t(`Max ${slotMaxCapacity} ordini/fascia`, `Max ${slotMaxCapacity} orders/slot`))),
                                                React.createElement("button", { type: "button", "aria-expanded": isSlotDropdownOpen, onClick: () => setIsSlotDropdownOpen(prev => !prev), className: `w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-2xl border text-left transition-all cursor-pointer ${isSlotDropdownOpen
                                                        ? 'bg-[#12151E] border-[#ffee00] ring-1 ring-[#ffee00]/50 shadow-lg'
                                                        : scheduledSlot
                                                            ? 'bg-[#12151E] border-[#ffee00]/60 hover:border-[#ffee00]'
                                                            : 'bg-[#12151E] border-zinc-700 hover:border-zinc-500'}` },
                                                    React.createElement("div", { className: "flex items-center gap-2.5 min-w-0" },
                                                        React.createElement("span", { className: "text-base shrink-0" }, "\uD83D\uDD52"),
                                                        React.createElement("div", { className: "min-w-0" },
                                                            React.createElement("span", { className: "font-mono font-black text-sm text-white block truncate" }, scheduledSlot || t('Seleziona una fascia oraria...', 'Select a time slot...')),
                                                            scheduledSlot && (() => {
                                                                const selCap = getSlotCapacity(scheduledSlot);
                                                                return (React.createElement("span", { className: `text-[10px] font-medium block ${selCap.remaining <= 3 ? 'text-amber-400' : 'text-emerald-400'}` }, selCap.remaining <= 3
                                                                    ? t(`Rimasti solo ${selCap.remaining} posti`, `Only ${selCap.remaining} left`)
                                                                    : t('Disponibile per oggi', 'Available today')));
                                                            })())),
                                                    React.createElement("div", { className: "flex items-center gap-2 shrink-0" },
                                                        React.createElement("span", { className: "text-[10px] font-bold text-[#ffee00] uppercase" }, isSlotDropdownOpen ? t('Chiudi', 'Close') : t('Cambia', 'Choose')),
                                                        React.createElement("svg", { className: `w-4 h-4 text-zinc-300 transition-transform duration-200 ${isSlotDropdownOpen ? 'rotate-180 text-[#ffee00]' : ''}`, fill: "none", stroke: "currentColor", viewBox: "0 0 24 24" },
                                                            React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2.5", d: "M19 9l-7 7-7-7" })))),
                                                isSlotDropdownOpen && (React.createElement("div", { className: "mt-2 bg-[#12151E] border border-zinc-700/90 rounded-2xl shadow-2xl max-h-56 overflow-y-auto overscroll-contain custom-scrollbar p-1.5 space-y-1 animate-in fade-in duration-150", style: { WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' } }, todayReservationSlots.map(slot => {
                                                    const cap = getSlotCapacity(slot.value);
                                                    const isSel = scheduledSlot === slot.value && !cap.full;
                                                    return (React.createElement("button", { key: slot.value, type: "button", disabled: cap.full, onClick: () => {
                                                            if (cap.full)
                                                                return;
                                                            setScheduledSlot(slot.value);
                                                            setIsSlotDropdownOpen(false);
                                                            setCheckoutStepError('');
                                                        }, className: `w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-all ${cap.full
                                                            ? 'bg-zinc-900/50 text-zinc-600 cursor-not-allowed opacity-55'
                                                            : isSel
                                                                ? 'bg-[#ffee00] text-black font-black shadow-sm cursor-pointer'
                                                                : 'hover:bg-[#1E2332] text-zinc-200 cursor-pointer'}` },
                                                        React.createElement("span", { className: `font-mono text-xs sm:text-sm font-bold ${cap.full ? 'line-through' : ''}` },
                                                            "\uD83D\uDD52 ",
                                                            slot.value),
                                                        cap.full ? (React.createElement("span", { className: "text-[10px] font-bold text-red-400 bg-red-950/50 border border-red-500/30 px-2 py-0.5 rounded-full" }, t('Completo', 'Full'))) : isSel ? (React.createElement("span", { className: "text-[10px] font-black uppercase bg-black text-[#ffee00] px-2 py-0.5 rounded-full" },
                                                            "\u2713 ",
                                                            t('Selezionata', 'Selected'))) : cap.remaining <= 3 ? (React.createElement("span", { className: "text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full" }, t(`Rimasti ${cap.remaining}`, `${cap.remaining} left`))) : (React.createElement("span", { className: "text-[10px] font-semibold text-emerald-400" }, t('Disponibile', 'Available')))));
                                                }))))) : (React.createElement("p", { className: "text-[11px] text-red-400 font-medium" }, t('Non ci sono più fasce orarie disponibili per oggi.', 'No time slots remaining for today.')))))))),
                                currentCheckoutStep.id === 'customer' && (React.createElement("div", { className: "space-y-3.5 animate-in fade-in duration-150" },
                                    React.createElement("div", null,
                                        React.createElement("label", { className: "block text-xs font-bold text-zinc-300 mb-1" }, "Nome e Cognome *"),
                                        React.createElement("input", { type: "text", required: true, maxLength: 60, value: customerName, onChange: (e) => setCustomerName(e.target.value), placeholder: "Mario Rossi", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-xs text-white" })),
                                    React.createElement("div", null,
                                        React.createElement("label", { className: "block text-xs font-bold text-zinc-300 mb-1" }, "Email per conferma ordine *"),
                                        (() => {
                                            const trimmedEmail = (customerEmail || '').trim();
                                            const emailStatus = trimmedEmail.length > 0 ? validateClientEmail(trimmedEmail) : null;
                                            return (React.createElement(React.Fragment, null,
                                                React.createElement("input", { type: "email", required: true, maxLength: 150, value: customerEmail, onChange: (e) => setCustomerEmail(e.target.value), placeholder: "mario.rossi@email.it", className: `w-full bg-[#1A1E29] border rounded-xl p-2.5 text-xs text-white outline-none transition-colors ${!emailStatus
                                                        ? 'border-zinc-700 focus:border-[#ffee00]'
                                                        : emailStatus.valid
                                                            ? 'border-emerald-500/70 focus:border-emerald-400'
                                                            : 'border-red-500/80 focus:border-red-400'}` }),
                                                emailStatus && !emailStatus.valid && (React.createElement("p", { className: "text-[11px] text-red-400 mt-1" }, emailStatus.error)),
                                                emailStatus && emailStatus.valid && (React.createElement("p", { className: "text-[11px] text-emerald-400 mt-1" },
                                                    "\u2713 Email valida (",
                                                    emailStatus.normalized,
                                                    ")"))));
                                        })()),
                                    React.createElement("div", null,
                                        React.createElement("label", { className: "block text-xs font-bold text-zinc-300 mb-1" }, "Telefono per la comanda *"),
                                        (() => {
                                            const trimmed = (customerPhone || '').trim();
                                            const phoneStatus = trimmed.length > 0 ? validateClientPhoneNumber(trimmed) : null;
                                            return (React.createElement(React.Fragment, null,
                                                React.createElement("input", { type: "tel", required: true, maxLength: 20, value: customerPhone, onChange: (e) => setCustomerPhone(e.target.value), placeholder: "es. +39 348 8391042", className: `w-full bg-[#1A1E29] border rounded-xl p-2.5 text-xs text-white outline-none transition-colors ${!phoneStatus
                                                        ? 'border-zinc-700 focus:border-[#ffee00]'
                                                        : phoneStatus.valid
                                                            ? 'border-emerald-500/70 focus:border-emerald-400'
                                                            : 'border-red-500/80 focus:border-red-400'}` }),
                                                phoneStatus && !phoneStatus.valid && (React.createElement("p", { className: "text-[11px] text-red-400 mt-1" }, phoneStatus.error)),
                                                phoneStatus && phoneStatus.valid && (React.createElement("p", { className: "text-[11px] text-emerald-400 mt-1" },
                                                    "\u2713 Numero valido (",
                                                    phoneStatus.normalized,
                                                    ")"))));
                                        })()))),
                                currentCheckoutStep.id === 'address' && orderType === 'domicilio' && (React.createElement("div", { className: "animate-in fade-in duration-150" },
                                    React.createElement("div", { className: "space-y-3 bg-[#171A24] p-3.5 rounded-2xl border border-zinc-700/80" },
                                        React.createElement("div", { className: "flex items-center justify-between border-b border-zinc-700/80 pb-2" },
                                            React.createElement("span", { className: "font-display font-bold text-xs text-white flex items-center gap-1.5" },
                                                React.createElement(NipIcon, { name: "location", className: "w-4 h-4" }),
                                                React.createElement("span", null, "Indirizzo di Consegna")),
                                            React.createElement("span", { className: "text-[10px] text-amber-400 font-mono" }, STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name || 'Città')),
                                        React.createElement("div", { className: "relative" },
                                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1 flex items-center justify-between" },
                                                React.createElement("span", null, "Via / Piazza / Corso *"),
                                                React.createElement("span", { className: "text-[10px] text-amber-400 font-normal" }, isSearchingStreets ? 'ricerca vie...' : 'autocompletamento stradario')),
                                            React.createElement("input", { type: "text", required: true, maxLength: 80, value: deliveryStreet, onChange: (e) => {
                                                    setDeliveryStreet(e.target.value);
                                                    setIsStreetDropdownOpen(true);
                                                }, onFocus: () => setIsStreetDropdownOpen(true), onBlur: () => setTimeout(() => setIsStreetDropdownOpen(false), 160), onKeyDown: (e) => {
                                                    if (e.key === 'Escape')
                                                        setIsStreetDropdownOpen(false);
                                                }, placeholder: CITY_STREETS[selectedStoreId]?.streets?.length
                                                    ? `${t('es.', 'e.g.')} ${CITY_STREETS[selectedStoreId].streets.slice(0, 2).join(', ')}...`
                                                    : t('es. Via Roma, Corso Italia...', 'e.g. Via Roma, Corso Italia...'), className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-xs text-white placeholder-zinc-500 focus:border-[#ffee00] outline-none" }),
                                            isStreetDropdownOpen && (() => {
                                                const defaultCap = CITY_STREETS[selectedStoreId]?.defaultCap || '95124';
                                                const qLower = (deliveryStreet || '').trim().toLowerCase();
                                                const localMatches = (CITY_STREETS[selectedStoreId]?.streets || [
                                                    'Via Roma', 'Corso Italia', 'Via Garibaldi', 'Via Dante', 'Via Cavour'
                                                ])
                                                    .filter(s => !qLower || s.toLowerCase().includes(qLower))
                                                    .map(s => ({ street: s, cap: defaultCap, city: STORE_LOCATIONS.find(x => x.id === selectedStoreId)?.name || '' }));
                                                const seen = new Set();
                                                const combined = [];
                                                [...remoteStreetSuggestions, ...localMatches].forEach(item => {
                                                    const k = item.street.toLowerCase();
                                                    if (!seen.has(k)) {
                                                        seen.add(k);
                                                        combined.push(item);
                                                    }
                                                });
                                                return (React.createElement("div", { className: "absolute left-0 right-0 top-full mt-1 bg-[#141722] border border-zinc-700 rounded-2xl shadow-2xl z-40 max-h-48 overflow-y-auto custom-scrollbar p-1 ring-1 ring-black/50" },
                                                    React.createElement("div", { className: "px-2.5 py-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider border-b border-zinc-800 flex justify-between items-center" },
                                                        React.createElement("span", null, isSearchingStreets
                                                            ? `Ricerca in ${STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name}...`
                                                            : `Vie suggerite (${STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name})`),
                                                        React.createElement("button", { type: "button", onMouseDown: (e) => { e.preventDefault(); setIsStreetDropdownOpen(false); }, className: "text-zinc-400 hover:text-white px-1" }, "\u2715")),
                                                    combined.length > 0 ? (combined.slice(0, 10).map((item, idx) => (React.createElement("button", { key: `${item.street}-${item.cap}-${idx}`, type: "button", onMouseDown: (e) => {
                                                            e.preventDefault();
                                                            setDeliveryStreet(item.street);
                                                            if (item.cap)
                                                                setDeliveryCap(item.cap);
                                                            setIsStreetDropdownOpen(false);
                                                        }, className: "w-full text-left px-3 py-2 text-xs text-zinc-200 hover:text-white hover:bg-[#1E2332] rounded-xl transition-colors flex items-center justify-between group" },
                                                        React.createElement("span", { className: "font-medium group-hover:text-[#ffee00] truncate pr-2" }, item.street),
                                                        React.createElement("span", { className: "text-[10px] text-zinc-500 font-mono shrink-0" },
                                                            "CAP ",
                                                            item.cap))))) : (React.createElement("div", { className: "px-3 py-2.5 text-[11px] text-zinc-400" }, isSearchingStreets
                                                        ? 'Ricerca sullo stradario in corso...'
                                                        : 'Nessun suggerimento esatto: puoi continuare a scrivere la via e inserire Civico e CAP qui sotto.'))));
                                            })()),
                                        React.createElement("div", { className: "grid grid-cols-2 gap-2.5" },
                                            React.createElement("div", null,
                                                React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1 flex items-center justify-between" },
                                                    React.createElement("span", null, "Numero Civico *"),
                                                    React.createElement("span", { className: "text-red-400 text-[10px]" }, "obbligatorio")),
                                                React.createElement("input", { type: "text", required: true, maxLength: 10, value: deliveryCivico, onChange: (e) => setDeliveryCivico(e.target.value), placeholder: "es. 12/A, 44", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-xs text-white placeholder-zinc-500 focus:border-[#ffee00] outline-none font-bold" })),
                                            React.createElement("div", null,
                                                React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1 flex items-center justify-between" },
                                                    React.createElement("span", null, "CAP *"),
                                                    React.createElement("span", { className: "text-red-400 text-[10px]" }, "5 cifre")),
                                                React.createElement("input", { type: "text", required: true, maxLength: 5, pattern: "[0-9]{5}", value: deliveryCap, onChange: (e) => setDeliveryCap(e.target.value.replace(/[^\d]/g, '').slice(0, 5)), placeholder: `${t('es.', 'e.g.')} ${CITY_STREETS[selectedStoreId]?.defaultCap || '95124'}`, className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-xs text-white placeholder-zinc-500 focus:border-[#ffee00] outline-none font-mono font-bold" }))),
                                        (() => {
                                            const coverage = checkDeliveryCoverage(selectedStoreId, deliveryCap, deliveryStreet);
                                            return (React.createElement("div", { className: "pt-0.5" },
                                                coverage.status === 'IN_RANGE' && (React.createElement("div", { className: "bg-emerald-950/40 border border-emerald-500/50 rounded-xl p-2.5 text-xs text-emerald-300 flex items-center justify-between" },
                                                    React.createElement("div", { className: "flex items-center gap-2" },
                                                        React.createElement(NipIcon, { name: "consegna", className: "w-5 h-5" }),
                                                        React.createElement("div", null,
                                                            React.createElement("span", { className: "font-bold text-white block" },
                                                                "Indirizzo coperto (~",
                                                                coverage.distanceKm.toFixed(1),
                                                                " km)"),
                                                            React.createElement("span", { className: "text-[10px] text-emerald-400" },
                                                                "Tempo stimato: ",
                                                                coverage.timeEstimate))),
                                                    React.createElement("span", { className: "text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold uppercase border border-emerald-500/30" }, "Raggio 5 km \u2713"))),
                                                coverage.status === 'OUT_OF_RANGE' && (React.createElement("div", { className: "bg-red-950/50 border border-red-500/50 rounded-xl p-3 text-xs text-red-200 space-y-2" },
                                                    React.createElement("div", { className: "flex items-start gap-2" },
                                                        React.createElement(NipIcon, { name: "danger", className: "w-5 h-5 mt-0.5" }),
                                                        React.createElement("div", { className: "flex-1" },
                                                            React.createElement("span", { className: "font-bold text-white block" }, "Indirizzo oltre 5 km (Fuori Zona)"),
                                                            React.createElement("span", { className: "text-[11px] text-zinc-300 block mt-0.5" }, coverage.message))),
                                                    React.createElement("button", { type: "button", onClick: () => setOrderType('asporto'), className: "w-full bg-[#ffee00] text-black font-bold text-xs py-2 rounded-xl hover:bg-[#ffe600] transition-colors flex items-center justify-center gap-1.5 shadow cursor-pointer" },
                                                        React.createElement(NipIcon, { name: "ritiro", className: "w-4 h-4" }),
                                                        React.createElement("span", null, "Passa a Ritiro in Sede (Asporto Gratuito)")))),
                                                coverage.status === 'INCOMPLETE' && (React.createElement("div", { className: "text-[11px] text-zinc-400 flex items-center gap-1.5 bg-[#12151E] p-2 rounded-xl border border-zinc-800" },
                                                    React.createElement("span", null, "\u2139\uFE0F"),
                                                    React.createElement("span", null, "Consegna garantita entro un raggio di circa 5 km dalla bottega selezionata.")))));
                                        })(),
                                        React.createElement("div", null,
                                            React.createElement("label", { className: "block text-[11px] font-bold text-zinc-300 mb-1" }, "Citofono / Piano / Scala (opzionale):"),
                                            React.createElement("input", { type: "text", maxLength: 60, value: deliveryExtra, onChange: (e) => setDeliveryExtra(e.target.value), placeholder: "es. Citofono Rossi, 2\u00B0 Piano, Scala B", className: "w-full bg-[#1A1E29] border border-zinc-700 rounded-xl p-2.5 text-xs text-white placeholder-zinc-500 focus:border-[#ffee00] outline-none" }))))),
                                currentCheckoutStep.id === 'payment' && (React.createElement("div", { className: "space-y-4 animate-in fade-in duration-150" },
                                    React.createElement("div", { className: "bg-[#181C26] border border-zinc-700/80 rounded-2xl p-3.5 space-y-2 text-xs" },
                                        React.createElement("div", { className: "flex items-center justify-between text-zinc-300" },
                                            React.createElement("span", { className: "font-bold text-white inline-flex items-center gap-1 flex-wrap" },
                                                React.createElement(IconText, { text: `📍 ${STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name} • ${orderType === 'asporto' ? t('🛍️ Ritiro', '🛍️ Pickup') : t('🛵 Domicilio', '🛵 Delivery')}`, iconClass: "w-3.5 h-3.5" })),
                                            React.createElement("span", { className: "text-[11px] font-mono text-amber-300 font-bold" }, orderTiming === 'scheduled' ? `📅 ${scheduledSlot}` : `⚡ ${t('Subito', 'ASAP')}`)),
                                        React.createElement("div", { className: "text-[11px] text-zinc-400 truncate" },
                                            "\uD83D\uDC64 ",
                                            customerName,
                                            " \u2022 ",
                                            customerPhone,
                                            orderType === 'domicilio' && deliveryStreet ? ` • ${deliveryStreet}, ${deliveryCivico} (${deliveryCap})` : ''),
                                        React.createElement("div", { className: "pt-2 border-t border-zinc-700/70 space-y-2" },
                                            todayAdventOffer && (React.createElement("div", { className: `border rounded-xl p-2.5 space-y-1.5 ${promoCode === todayAdventOffer.promoCode && adventEval.applied
                                                    ? 'bg-emerald-950/35 border-emerald-500/40'
                                                    : promoCode === todayAdventOffer.promoCode && !adventEval.applied
                                                        ? 'bg-red-950/35 border-red-500/40'
                                                        : 'bg-[#12151E] border-zinc-800'}` },
                                                React.createElement("div", { className: "flex items-center justify-between gap-2" },
                                                    React.createElement("div", { className: "min-w-0" },
                                                        React.createElement("span", { className: "text-[10px] font-black uppercase tracking-wider text-[#ffee00] block" }, t('Offerta Avvento di Oggi', 'Today’s Advent Deal')),
                                                        React.createElement("span", { className: "text-xs font-bold text-white block truncate" }, t(todayAdventOffer.title, todayAdventOffer.titleEn))),
                                                    promoCode === todayAdventOffer.promoCode ? (React.createElement("button", { type: "button", onClick: () => handleApplyPromoCode('', { announce: false }), className: "px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-red-300 text-[11px] font-bold border border-zinc-700 cursor-pointer shrink-0" }, t('Disattiva', 'Disable'))) : (React.createElement("button", { type: "button", onClick: () => handleApplyPromoCode(todayAdventOffer.promoCode), className: "px-3 py-1.5 rounded-lg bg-[#ffee00] hover:bg-[#ffe600] text-black text-[11px] font-black cursor-pointer shrink-0" }, t('Attiva Offerta', 'Activate Deal')))),
                                                promoCode === todayAdventOffer.promoCode && adventEval.applied && (React.createElement("p", { className: "text-[10px] text-emerald-400 font-bold" },
                                                    "\u2713 ",
                                                    t('Offerta attiva e verificata in cassa', 'Deal active and verified in checkout'))),
                                                promoCode === todayAdventOffer.promoCode && !adventEval.applied && adventEval.error && (React.createElement("p", { className: "text-[10px] text-amber-300 font-medium leading-snug" }, adventEval.error)))),
                                            React.createElement("div", { className: "space-y-1" },
                                                React.createElement("div", { className: "flex justify-between text-[11px] text-zinc-400" },
                                                    React.createElement("span", null,
                                                        t('Subtotale', 'Subtotal'),
                                                        " (",
                                                        totalCartCount,
                                                        " ",
                                                        totalCartCount === 1 ? t('articolo', 'item') : t('articoli', 'items'),
                                                        ")"),
                                                    React.createElement("span", { className: "font-mono text-zinc-200" },
                                                        "\u20AC",
                                                        subtotal.toFixed(2))),
                                                discountAmount > 0 && (React.createElement("div", { className: "flex justify-between text-[11px] text-emerald-400 font-bold" },
                                                    React.createElement("span", null, t(`Sconto Avvento (${adventEval.offer?.title || todayAdventOffer?.title || 'Oggi'})`, `Advent Discount (${adventEval.offer?.titleEn || todayAdventOffer?.titleEn || 'Today'})`)),
                                                    React.createElement("span", { className: "font-mono" },
                                                        "-\u20AC",
                                                        discountAmount.toFixed(2)))),
                                                orderType === 'domicilio' && (React.createElement("div", { className: "flex justify-between text-[11px] text-zinc-400" },
                                                    React.createElement("span", null, t('Consegna', 'Delivery fee')),
                                                    React.createElement("span", { className: "font-mono text-zinc-200" }, deliveryFee === 0
                                                        ? (adventEval.applied && adventEval.freeDelivery ? t('Gratis (Avvento)', 'Free (Advent)') : t('Gratis', 'Free'))
                                                        : `€${deliveryFee.toFixed(2)}`))),
                                                React.createElement("div", { className: "flex justify-between font-black text-sm text-white pt-1" },
                                                    React.createElement("span", null, t('Totale da pagare', 'Total due')),
                                                    React.createElement("span", { className: "font-mono text-[#ffee00]" },
                                                        "\u20AC",
                                                        totalAmount.toFixed(2)))))),
                                    React.createElement("div", { className: "pt-0.5" },
                                        React.createElement("div", { className: "flex items-center justify-between gap-2 mb-2" },
                                            React.createElement("label", { className: "text-xs font-bold text-zinc-300" }, t('Metodo di Pagamento:', 'Payment Method:')),
                                            orderTiming === 'scheduled' && (React.createElement("span", { className: "text-[10px] font-black text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2 py-0.5 rounded-full" },
                                                "\u2713 ",
                                                t('Pagamento Online Obbligatorio', 'Online Payment Required')))),
                                        React.createElement("div", { className: "space-y-2" },
                                            ONLINE_PAYMENT_METHODS.map(pm => {
                                                const isSel = paymentMethod === pm.id;
                                                return (React.createElement("label", { key: pm.id, onClick: () => setPaymentMethod(pm.id), className: `flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${isSel
                                                        ? 'bg-[#ffee00]/10 border-[#ffee00] ring-1 ring-[#ffee00]'
                                                        : 'bg-[#1A1E29] border-zinc-800 hover:border-zinc-700'}` },
                                                    React.createElement("input", { type: "radio", name: "checkoutPayment", checked: isSel, onChange: () => setPaymentMethod(pm.id), className: "mt-1 text-[#ffee00] focus:ring-0 cursor-pointer" }),
                                                    React.createElement("div", { className: "flex-1 min-w-0" },
                                                        React.createElement("div", { className: "flex flex-wrap items-center justify-between gap-2" },
                                                            React.createElement("span", { className: "font-bold text-xs text-white flex items-center gap-2.5 min-w-0" },
                                                                pm.iconImg ? (React.createElement("img", { src: pm.iconImg, alt: t(pm.labelIt, pm.labelEn), className: "h-5 sm:h-6 w-auto max-w-[84px] object-contain shrink-0" })) : (React.createElement("span", { className: "shrink-0" }, pm.icon)),
                                                                React.createElement("span", { className: "truncate" }, t(pm.labelIt, pm.labelEn))),
                                                            React.createElement("span", { className: "text-[10px] font-bold px-2 py-0.5 rounded-full border text-emerald-400 bg-emerald-950/60 border-emerald-500/30 whitespace-nowrap shrink-0" }, siteConfig?.onlinePaymentsEnabled ? t('Stripe Checkout ✓', 'Stripe Checkout ✓') : t(pm.badgeIt, pm.badgeEn))),
                                                        React.createElement("p", { className: "text-[11px] text-zinc-400 mt-0.5" }, t(pm.descIt, pm.descEn)))));
                                            }),
                                            React.createElement("label", { onClick: () => orderTiming !== 'scheduled' && setPaymentMethod('cash'), className: `flex items-start gap-3 p-3 rounded-2xl border transition-all ${orderTiming === 'scheduled'
                                                    ? 'bg-[#11141C] border-zinc-800/70 opacity-50 cursor-not-allowed'
                                                    : paymentMethod === 'cash'
                                                        ? 'bg-[#ffee00]/10 border-[#ffee00] ring-1 ring-[#ffee00] cursor-pointer'
                                                        : 'bg-[#1A1E29] border-zinc-800 hover:border-zinc-700 cursor-pointer'}` },
                                                React.createElement("input", { type: "radio", name: "checkoutPayment", disabled: orderTiming === 'scheduled', checked: paymentMethod === 'cash', onChange: () => orderTiming !== 'scheduled' && setPaymentMethod('cash'), className: "mt-1 text-[#ffee00] focus:ring-0 cursor-pointer" }),
                                                React.createElement("div", { className: "flex-1 min-w-0" },
                                                    React.createElement("div", { className: "flex items-center justify-between gap-2" },
                                                        React.createElement("span", { className: "font-bold text-xs text-white flex items-center gap-1.5" },
                                                            orderType === 'domicilio' ? React.createElement(NipIcon, { name: "contanti", className: "w-4 h-4" }) : React.createElement("span", null, "\uD83C\uDFEA"),
                                                            React.createElement("span", null, orderType === 'domicilio' ? t('Contanti alla Consegna', 'Cash on Delivery') : t('Alla Cassa (al Ritiro)', 'Pay at Counter (Pickup)'))),
                                                        React.createElement("span", { className: `text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 inline-flex items-center gap-1 ${orderTiming === 'scheduled'
                                                                ? 'text-red-300 bg-red-950/60 border-red-500/40'
                                                                : 'text-amber-400 bg-amber-950/60 border-amber-500/30'}` }, orderTiming === 'scheduled'
                                                            ? React.createElement(IconText, { text: t('🔒 No prenotazioni', '🔒 Locked for bookings'), iconClass: "w-3 h-3" })
                                                            : (orderType === 'domicilio' ? t('Al Rider', 'To Rider') : t('In Bottega', 'In Store')))),
                                                    React.createElement("p", { className: "text-[11px] text-zinc-400 mt-0.5" }, orderTiming === 'scheduled'
                                                        ? t('Disabilitato per le prenotazioni orarie: per evitare overbooking è richiesto il pagamento online subito.', 'Disabled for scheduled bookings: instant online payment is required to prevent overbooking.')
                                                        : (orderType === 'domicilio'
                                                            ? 'Paga comodamente in contanti direttamente al rider all\x27arrivo.'
                                                            : 'Paga alla cassa al momento del ritiro (in contanti, bancomat o carta).')))),
                                            orderType === 'domicilio' && (React.createElement("label", { onClick: () => orderTiming !== 'scheduled' && setPaymentMethod('pos_delivery'), className: `flex items-start gap-3 p-3 rounded-2xl border transition-all ${orderTiming === 'scheduled'
                                                    ? 'bg-[#11141C] border-zinc-800/70 opacity-50 cursor-not-allowed'
                                                    : paymentMethod === 'pos_delivery'
                                                        ? 'bg-[#ffee00]/10 border-[#ffee00] ring-1 ring-[#ffee00] cursor-pointer'
                                                        : 'bg-[#1A1E29] border-zinc-800 hover:border-zinc-700 cursor-pointer'}` },
                                                React.createElement("input", { type: "radio", name: "checkoutPayment", disabled: orderTiming === 'scheduled', checked: paymentMethod === 'pos_delivery', onChange: () => orderTiming !== 'scheduled' && setPaymentMethod('pos_delivery'), className: "mt-1 text-[#ffee00] focus:ring-0 cursor-pointer" }),
                                                React.createElement("div", { className: "flex-1 min-w-0" },
                                                    React.createElement("div", { className: "flex items-center justify-between gap-2" },
                                                        React.createElement("span", { className: "font-bold text-xs text-white flex items-center gap-1.5" },
                                                            React.createElement("span", null, "\uD83D\uDCF1"),
                                                            React.createElement("span", null, t('POS / Carta alla Consegna', 'POS / Card on Delivery'))),
                                                        React.createElement("span", { className: `text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 inline-flex items-center gap-1 ${orderTiming === 'scheduled'
                                                                ? 'text-red-300 bg-red-950/60 border-red-500/40'
                                                                : 'text-purple-400 bg-purple-950/60 border-purple-500/30'}` }, orderTiming === 'scheduled' ? React.createElement(IconText, { text: t('🔒 No prenotazioni', '🔒 Locked for bookings'), iconClass: "w-3 h-3" }) : t('Con POS Rider', 'Rider POS'))),
                                                    React.createElement("p", { className: "text-[11px] text-zinc-400 mt-0.5" }, orderTiming === 'scheduled'
                                                        ? t('Disabilitato per le prenotazioni orarie: paga online subito per bloccare la fascia.', 'Disabled for scheduled bookings: pay online now to lock your slot.')
                                                        : 'Il rider porterà il POS portatile: paga con carta, bancomat o smartphone all\x27arrivo.')))))),
                                    orderTiming === 'now' && activeStoreSchedule && !activeStoreSchedule.isOpen && (React.createElement("div", { className: "p-3 rounded-2xl bg-red-950/60 border border-red-500/50 text-xs text-red-200 font-medium space-y-2" },
                                        React.createElement("p", null, activeStoreSchedule.errorMessage),
                                        canBookToday && (React.createElement("button", { type: "button", onClick: () => setOrderTiming('scheduled'), className: "w-full py-2 px-3 rounded-xl bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs cursor-pointer transition-colors" },
                                            "\uD83D\uDCC5 ",
                                            t('Prenota una fascia oraria per oggi →', 'Book a time slot for today →'))),
                                        activeStoreSchedule.isPickupOpen && (React.createElement("button", { type: "button", onClick: () => {
                                                setOrderType('asporto');
                                                localStorage.setItem('nip_order_type', 'asporto');
                                            }, className: "w-full py-2 px-3 rounded-xl bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs cursor-pointer transition-colors" }, "Passa a Ritiro al Locale (Aperto ora) \u2192"))))))),
                            React.createElement("div", { className: "p-4 border-t border-zinc-800 bg-[#171A24] shrink-0 space-y-2.5" },
                                checkoutStepError && (React.createElement("div", { className: "bg-red-950/60 border border-red-500/50 text-red-200 text-[11px] font-medium px-3 py-2 rounded-xl flex items-start gap-2" },
                                    React.createElement(NipIcon, { name: "danger", className: "w-4 h-4 shrink-0 mt-0.5" }),
                                    React.createElement("span", null, checkoutStepError))),
                                !isLastCheckoutStep ? (React.createElement("div", { key: "checkout-footer-nav", className: "flex items-center justify-between gap-3" },
                                    React.createElement("button", { key: "checkout-prev-btn", type: "button", disabled: safeCheckoutIdx === 0, onClick: goPrevCheckout, className: `px-4 py-3 rounded-2xl font-display font-bold text-xs border transition-all ${safeCheckoutIdx === 0
                                            ? 'bg-zinc-900 text-zinc-600 border-zinc-800 cursor-not-allowed'
                                            : 'bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700 cursor-pointer'}` }, t('← Indietro', '← Back')),
                                    React.createElement("button", { key: "checkout-next-btn", type: "button", onClick: (e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            validateAndAdvanceCheckout();
                                        }, className: "flex-1 bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs sm:text-sm py-3 px-4 rounded-2xl shadow-lg shadow-[#ffee00]/15 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95" },
                                        React.createElement("span", null, t('Avanti', 'Next')),
                                        React.createElement("span", null, "\u2192")))) : (React.createElement("div", { key: "checkout-footer-final", className: "space-y-2.5" },
                                    React.createElement("div", { className: "flex items-center justify-between gap-3" },
                                        React.createElement("button", { key: "checkout-final-prev-btn", type: "button", onClick: goPrevCheckout, className: "px-4 py-2.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-display font-bold text-xs border border-zinc-700 cursor-pointer shrink-0 whitespace-nowrap" }, t('← Indietro', '← Back')),
                                        React.createElement("span", { className: "text-[11px] text-zinc-400 font-medium truncate" }, isOnlinePaymentMethod(paymentMethod)
                                            ? t('Pagamento crittografato SSL', 'SSL Encrypted Payment')
                                            : t('Pagamento alla consegna / ritiro', 'Pay on delivery / pickup'))),
                                    React.createElement("button", { key: "checkout-confirm-pay-btn", type: "button", onClick: (e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleStartPayment(e);
                                        }, disabled: (orderTiming === 'now' && activeStoreSchedule && !activeStoreSchedule.isOpen) || (orderTiming === 'scheduled' && (!scheduledSlot || getSlotCapacity(scheduledSlot).full || !isOnlinePaymentMethod(paymentMethod))) || (orderType === 'domicilio' && checkDeliveryCoverage(selectedStoreId, deliveryCap, deliveryStreet).status === 'OUT_OF_RANGE'), className: `w-full font-display font-black text-xs sm:text-sm py-3.5 px-5 rounded-2xl shadow-xl transition-all flex items-center justify-between cursor-pointer ${(orderTiming === 'now' && activeStoreSchedule && !activeStoreSchedule.isOpen) || (orderTiming === 'scheduled' && (!scheduledSlot || getSlotCapacity(scheduledSlot).full || !isOnlinePaymentMethod(paymentMethod))) || (orderType === 'domicilio' && checkDeliveryCoverage(selectedStoreId, deliveryCap, deliveryStreet).status === 'OUT_OF_RANGE') ? 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed' : 'bg-[#ffee00] hover:bg-[#ffe600] text-black hover:scale-[1.01] active:scale-95'}` },
                                        React.createElement("span", null, orderTiming === 'now' && activeStoreSchedule && !activeStoreSchedule.isOpen
                                            ? activeStoreSchedule.badgeText
                                            : (orderTiming === 'scheduled'
                                                ? t(`Paga Ora e Prenota (${scheduledSlot})`, `Pay Now & Book (${scheduledSlot})`)
                                                : (isOnlinePaymentMethod(paymentMethod)
                                                    ? t('Paga Ora Online', 'Pay Now Online')
                                                    : (orderType === 'asporto'
                                                        ? t('Conferma Ordine (Paga alla Cassa)', 'Confirm Order (Pay at Counter)')
                                                        : (paymentMethod === 'cash'
                                                            ? t('Conferma Ordine (Contanti al Rider)', 'Confirm Order (Cash on Delivery)')
                                                            : t('Conferma Ordine (POS al Rider)', 'Confirm Order (Rider POS)')))))),
                                        React.createElement("span", { className: "font-mono bg-black text-[#ffee00] px-3 py-1 rounded-xl text-xs whitespace-nowrap shrink-0 ml-2" },
                                            "\u20AC",
                                            totalAmount.toFixed(2),
                                            " \u2192")))))));
                    })(),
                    paymentStep === 'processing' && (React.createElement("div", { className: "p-6 text-center py-12 space-y-3" },
                        React.createElement("div", { className: "w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" }),
                        React.createElement("p", { className: "text-xs text-zinc-300" }, isOnlinePaymentMethod(paymentMethod)
                            ? t('Autorizzazione pagamento online e conferma comanda...', 'Authorizing online payment & confirming order...')
                            : (orderType === 'asporto'
                                ? 'Trasmissione comanda in cucina (saldo alla cassa)...'
                                : 'Elaborazione e trasmissione comanda al rider...')))),
                    paymentStep === 'success' && (React.createElement("div", { className: "p-5 sm:p-6 text-center py-8 space-y-3" },
                        React.createElement("div", { className: "w-14 h-14 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center text-3xl mx-auto" }, "\u2713"),
                        React.createElement("h4", { className: "font-display font-black text-xl text-white" }, orderTiming === 'scheduled' ? t('Prenotazione Confermata!', 'Booking Confirmed!') : t('Ordine Confermato con Successo!', 'Order Confirmed!')),
                        React.createElement("p", { className: "text-xs text-zinc-300" },
                            "La tua comanda \u00E8 stata ricevuta e inoltrata alla piastra di ",
                            React.createElement("strong", null, STORE_LOCATIONS.find(s => s.id === selectedStoreId)?.name || 'Catania'),
                            "."),
                        orderTiming === 'scheduled' && scheduledSlot && (React.createElement("div", { className: "inline-flex items-center gap-1.5 bg-[#ffee00]/15 border border-[#ffee00]/50 text-[#ffee00] px-3 py-1.5 rounded-xl font-mono font-black text-xs" },
                            React.createElement("span", null, "\uD83D\uDCC5"),
                            React.createElement("span", null, t(`Prenotato per oggi: ${scheduledSlot}`, `Booked for today: ${scheduledSlot}`)))),
                        React.createElement("div", { className: "bg-[#181B27] p-3.5 rounded-2xl border border-zinc-800 text-xs text-zinc-300 space-y-1" },
                            React.createElement("div", { className: "flex justify-between font-bold text-white" },
                                React.createElement("span", null, t('Modalità di Pagamento:', 'Payment Method:')),
                                React.createElement("span", { className: "text-emerald-400 inline-flex items-center gap-1" },
                                    React.createElement(IconText, { text: paymentMethod === 'cash'
                                            ? (orderType === 'asporto' ? '🏪 Da Saldare alla Cassa' : '💵 Contanti alla Consegna')
                                            : paymentMethod === 'pos_delivery'
                                                ? '📱 POS con il Rider'
                                                : (paymentMethod === 'apple_pay'
                                                    ? '📱 Pagato (Apple Pay / Google Pay) ✓'
                                                    : paymentMethod === 'paypal'
                                                        ? '🅿️ Pagato (PayPal) ✓'
                                                        : '💳 Pagato Online (Carta) ✓'), iconClass: "w-3.5 h-3.5" }))),
                            React.createElement("div", { className: "flex justify-between text-[11px] text-zinc-400" },
                                React.createElement("span", null, "Importo da saldare:"),
                                React.createElement("span", { className: "font-mono font-bold text-white" },
                                    "\u20AC",
                                    totalAmount.toFixed(2))))))))),
            mapsModalLocation && (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4" },
                React.createElement("div", { className: "fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity", onClick: () => setMapsModalLocation(null) }),
                React.createElement("div", { className: "relative bg-[#151822] mobile-liquid-glass-modal border border-zinc-700 rounded-3xl max-w-sm sm:max-w-md w-full p-6 sm:p-7 shadow-2xl z-10 text-center animate-in fade-in zoom-in-95 duration-200" },
                    React.createElement("button", { onClick: () => setMapsModalLocation(null), className: "absolute top-4 right-4 text-zinc-400 hover:text-white bg-zinc-800/80 hover:bg-zinc-800 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors" }, "\u2715"),
                    React.createElement("div", { className: "w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-4 border border-red-500/20" },
                        React.createElement(NipIcon, { name: "location", className: "w-7 h-7" })),
                    React.createElement("h3", { className: "font-display font-black text-xl text-white" }, "Apri in Maps"),
                    React.createElement("p", { className: "text-xs text-zinc-400 mt-1 mb-6" },
                        mapsModalLocation.name,
                        " \u2022 ",
                        React.createElement("span", { className: "text-zinc-300 font-light" }, mapsModalLocation.address)),
                    React.createElement("div", { className: "space-y-3" },
                        (() => {
                            const mapPhone = getStorePhone(mapsModalLocation, siteConfig);
                            return mapPhone ? (React.createElement("a", { href: formatTelHref(mapPhone), className: "w-full bg-[#1F2433] hover:bg-zinc-700 text-[#ffee00] font-mono font-bold text-sm py-3.5 px-5 rounded-2xl border border-zinc-600 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] shadow-lg" },
                                React.createElement("span", null, "\uD83D\uDCDE"),
                                React.createElement("span", null,
                                    "Chiama Sede: ",
                                    mapPhone))) : null;
                        })(),
                        React.createElement("a", { href: `https://maps.apple.com/?q=${encodeURIComponent(mapsModalLocation.query)}`, target: "_blank", rel: "noopener noreferrer", onClick: () => setMapsModalLocation(null), className: "w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm py-3.5 px-5 rounded-2xl border border-zinc-600 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] shadow-lg" },
                            React.createElement("span", { className: "text-lg" }, "\uD83C\uDF4E"),
                            React.createElement("span", null, "Apri con Apple Maps")),
                        React.createElement("a", { href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsModalLocation.query)}`, target: "_blank", rel: "noopener noreferrer", onClick: () => setMapsModalLocation(null), className: "w-full bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-sm py-3.5 px-5 rounded-2xl border border-[#ffee00] flex items-center justify-center gap-3 transition-all hover:scale-[1.02] shadow-lg" },
                            React.createElement("span", { className: "text-lg" }, "\uD83D\uDDFA\uFE0F"),
                            React.createElement("span", null, "Apri con Google Maps")))))))));
}
// --- PRODUCT MODAL ---
// =========================================================================
// MODALE REGISTRO UFFICIALE ALLERGENI & PROTOCOLLO HACCP (REG. UE 1169/2011)
// =========================================================================
function AllergenModal({ isOpen, onClose, products = [] }) {
    const { t, lang } = React.useContext(LangContext);
    if (!isOpen)
        return null;
    const catLabels = {
        combo: 'Menù Combo',
        burgers: 'Smash Burger',
        novita: 'Novità GTA',
        sides: 'Sfiziosità',
        drinks: 'Bibite',
        sauces: 'Salse',
        desserts: 'Dolci'
    };
    const sourceProducts = products && products.length > 0 ? products : INITIAL_PRODUCTS;
    const items = sourceProducts.map(p => {
        const defaultAlgs = p.allergens != null
            ? p.allergens
            : (PRODUCT_ALLERGENS_MAP[p.id] || (p.category === 'drinks' ? [] : ['🌾 Glutine', '🥛 Latte & Lattosio', '🌱 Semi di Sesamo']));
        return {
            name: p.name,
            cat: catLabels[p.category] || p.category,
            allergens: defaultAlgs,
            note: p.haccpNote || (p.category === 'sides' ? 'Friggitrice dedicata con olio altoleico' : p.category === 'drinks' ? 'Conservazione +2°C / +4°C' : 'Piastra Black Angus >75°C al cuore')
        };
    });
    return (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200" },
        React.createElement("div", { className: "fixed inset-0 bg-black/85 backdrop-blur-md", onClick: onClose }),
        React.createElement("div", { className: "relative bg-[#11141C] border border-zinc-700 rounded-3xl max-w-3xl w-full p-5 sm:p-7 shadow-2xl z-10 max-h-[92vh] flex flex-col" },
            React.createElement("div", { className: "flex items-start justify-between pb-4 border-b border-zinc-800" },
                React.createElement("div", { className: "flex items-center gap-3" },
                    React.createElement("div", { className: "w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center text-2xl shadow-inner" }, "\uD83C\uDF3E"),
                    React.createElement("div", null,
                        React.createElement("div", { className: "flex items-center gap-2" },
                            React.createElement("h3", { className: "font-display font-black text-xl text-white" }, t('Registro Ufficiale Allergeni', 'Official Allergen Registry')),
                            React.createElement("span", { className: "text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold" }, t('Reg. UE 1169/2011', 'EU Reg. 1169/2011'))),
                        React.createElement("p", { className: "text-xs text-zinc-400 mt-0.5" }, t('Trasparenza alimentare e protocolli igienico-sanitari HACCP Nip Burger', 'Food transparency and Nip Burger HACCP hygiene protocols')))),
                React.createElement("button", { onClick: onClose, className: "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors cursor-pointer" }, "\u2715")),
            React.createElement("div", { className: "my-3.5 bg-[#171A24] p-3.5 rounded-2xl border border-zinc-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] text-zinc-300" },
                React.createElement("div", { className: "flex items-start gap-2.5" },
                    React.createElement("span", { className: "text-xl" }, "\uD83E\uDD69"),
                    React.createElement("div", null,
                        React.createElement("strong", { className: "text-white block font-bold" }, "100% Black Angus"),
                        "Carne di prima scelta certificata, cotta ad alta temperatura (>75\u00B0C al cuore del patty).")),
                React.createElement("div", { className: "flex items-start gap-2.5" },
                    React.createElement("span", { className: "text-xl" }, "\u2744\uFE0F"),
                    React.createElement("div", null,
                        React.createElement("strong", { className: "text-white block font-bold" }, "Catena del Freddo"),
                        "Stoccaggio a temperatura controllata (+2\u00B0C / +4\u00B0C) con registro HACCP compilato quotidianamente.")),
                React.createElement("div", { className: "flex items-start gap-2.5" },
                    React.createElement(NipIcon, { name: "danger", className: "w-6 h-6 shrink-0" }),
                    React.createElement("div", null,
                        React.createElement("strong", { className: "text-white block font-bold" }, "Contaminazioni Crociate"),
                        "Friggitrici separate per patatine e pollo. I bun contengono glutine e sesamo volatile in laboratorio."))),
            React.createElement("div", { className: "flex-1 overflow-y-auto custom-scrollbar pr-1 my-2" },
                React.createElement("table", { className: "w-full text-left text-xs border-collapse" },
                    React.createElement("thead", null,
                        React.createElement("tr", { className: "border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-400" },
                            React.createElement("th", { className: "py-2.5 px-3" }, "Prodotto"),
                            React.createElement("th", { className: "py-2.5 px-3" }, "Categoria"),
                            React.createElement("th", { className: "py-2.5 px-3" }, "Allergeni Presenti"),
                            React.createElement("th", { className: "py-2.5 px-3 text-right" }, "Note HACCP"))),
                    React.createElement("tbody", { className: "divide-y divide-zinc-800/60 font-sans" }, items.map((item, idx) => (React.createElement("tr", { key: idx, className: "hover:bg-[#181C28] transition-colors" },
                        React.createElement("td", { className: "py-2.5 px-3 font-bold text-white flex items-center gap-2" },
                            React.createElement("span", null, "\uD83C\uDF54"),
                            React.createElement("span", null, item.name)),
                        React.createElement("td", { className: "py-2.5 px-3 text-zinc-400" },
                            React.createElement("span", { className: "text-[10px] bg-zinc-800 px-2 py-0.5 rounded-full font-bold" }, item.cat)),
                        React.createElement("td", { className: "py-2.5 px-3" },
                            React.createElement("div", { className: "flex flex-wrap gap-1" }, item.allergens.length > 0 ? item.allergens.map((alg, aIdx) => (React.createElement("span", { key: aIdx, className: "bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] px-2 py-0.5 rounded-md font-medium" }, alg))) : (React.createElement("span", { className: "text-emerald-400 text-[10px] font-bold" }, "\u2713 Nessun allergene")))),
                        React.createElement("td", { className: "py-2.5 px-3 text-right text-zinc-400 text-[11px]" }, item.note))))))),
            React.createElement("div", { className: "pt-3 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400" },
                React.createElement("div", { className: "text-[11px] leading-tight" },
                    "\u2139\uFE0F ",
                    React.createElement("em", null, "In caso di allergie gravi o intolleranze specifiche, si prega di informare telefonicamente o al banco il personale prima di effettuare l'ordine.")),
                React.createElement("button", { onClick: onClose, className: "bg-[#ffee00] text-black font-display font-black px-6 py-2.5 rounded-xl hover:bg-[#ffe600] transition-transform active:scale-95 shrink-0 cursor-pointer shadow-md" }, "Ho Capito \u2713")))));
}
// =========================================================================
// MODALE INFORMATIVA PRIVACY & TRATTAMENTO DATI (REG. UE 2016/679 - GDPR)
// =========================================================================
function PrivacyModal({ isOpen, onClose, legal }) {
    const { t, lang } = React.useContext(LangContext);
    if (!isOpen)
        return null;
    return (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4" },
        React.createElement("div", { className: "fixed inset-0 bg-black/85 backdrop-blur-md", onClick: onClose }),
        React.createElement("div", { className: "relative bg-[#141720] border border-zinc-700 rounded-3xl max-w-2xl w-full p-6 sm:p-8 z-10 max-h-[88vh] overflow-y-auto space-y-5 custom-scrollbar text-zinc-300 text-xs sm:text-sm" },
            React.createElement("div", { className: "flex items-start justify-between border-b border-zinc-800 pb-4" },
                React.createElement("div", null,
                    React.createElement("div", { className: "flex items-center gap-2" },
                        React.createElement("span", { className: "bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border border-emerald-500/30" }, "Regolamento UE 2016/679 (GDPR)")),
                    React.createElement("h3", { className: "font-display font-black text-xl text-white mt-1" }, t('Informativa Privacy & Trattamento Dati', 'Privacy Policy & Data Protection')),
                    React.createElement("p", { className: "text-zinc-400 text-xs mt-0.5" }, t('Trasparenza e protezione dei dati personali dei clienti Nip Burger', 'Transparency and protection of Nip Burger customer data'))),
                React.createElement("button", { type: "button", onClick: onClose, className: "w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center font-bold text-sm transition-colors cursor-pointer" }, "\u2715")),
            React.createElement("div", { className: "space-y-3.5" },
                React.createElement("div", { className: "bg-[#191D28] p-4 rounded-2xl border border-zinc-800 space-y-1" },
                    React.createElement("h4", { className: "font-bold text-white text-xs uppercase tracking-wider text-amber-400" }, "1. Titolare del Trattamento"),
                    React.createElement("p", { className: "leading-relaxed" },
                        "Il Titolare del trattamento \u00E8 ",
                        React.createElement("strong", null, legal?.companyName || 'Nip Burger S.r.l.'),
                        ", con sede legale in ",
                        legal?.city || 'Catania (CT)',
                        ", P.IVA ",
                        legal?.vatNumber || 'da configurare',
                        ", contattabile per qualsiasi chiarimento all'indirizzo email: ",
                        React.createElement("span", { className: "text-white underline" }, legal?.privacyEmail || 'privacy@nipburger.it'),
                        ".")),
                React.createElement("div", { className: "bg-[#191D28] p-4 rounded-2xl border border-zinc-800 space-y-1" },
                    React.createElement("h4", { className: "font-bold text-white text-xs uppercase tracking-wider text-amber-400" }, "2. Dati Raccolti e Finalit\u00E0 del Servizio"),
                    React.createElement("p", { className: "leading-relaxed" }, "Trattiamo esclusivamente i dati strettamente necessari per l'erogazione del servizio di ristorazione:"),
                    React.createElement("ul", { className: "list-disc list-inside space-y-1 text-zinc-300 ml-1" },
                        React.createElement("li", null,
                            React.createElement("strong", null, "Nome e Cognome:"),
                            " per l'identificazione della comanda al banco o la consegna al domicilio indicato."),
                        React.createElement("li", null,
                            React.createElement("strong", null, "Recapito Telefonico:"),
                            " per comunicazioni operative di servizio urgenti (es. ritardo rider o chiarimenti sull'indirizzo)."),
                        React.createElement("li", null,
                            React.createElement("strong", null, "Indirizzo di Consegna (Via, Civico, CAP):"),
                            " per la verifica del raggio di copertura (~5 km dalla sede selezionata) e il recapito del cibo."),
                        React.createElement("li", null,
                            React.createElement("strong", null, "Dati di Pagamento:"),
                            " gestiti interamente dai gateway certificati PCI-DSS (Stripe). Nip Burger non memorizza n\u00E9 ha accesso ai numeri completi delle carte di credito."))),
                React.createElement("div", { className: "bg-[#191D28] p-4 rounded-2xl border border-zinc-800 space-y-1" },
                    React.createElement("h4", { className: "font-bold text-white text-xs uppercase tracking-wider text-amber-400" }, "3. Base Giuridica & Periodo di Conservazione"),
                    React.createElement("p", { className: "leading-relaxed" }, "La base giuridica \u00E8 l'esecuzione di un contratto di acquisto (art. 6, par. 1, lett. b GDPR) e l'adempimento di obblighi fiscali e contabili. I dati vengono conservati per il tempo strettamente necessario all'evasione dell'ordine e per le prescrizioni amministrative di legge.")),
                React.createElement("div", { className: "bg-[#191D28] p-4 rounded-2xl border border-zinc-800 space-y-1" },
                    React.createElement("h4", { className: "font-bold text-white text-xs uppercase tracking-wider text-amber-400" }, "4. Diritti dell'Interessato"),
                    React.createElement("p", { className: "leading-relaxed" },
                        "In qualunque momento hai il diritto di richiedere l'accesso, la rettifica o la cancellazione dei tuoi dati personali (artt. 15-22 GDPR) inviando una comunicazione a ",
                        React.createElement("span", { className: "text-white underline" }, "privacy@nipburger.it"),
                        ".")),
                React.createElement("div", { className: "bg-[#191D28] p-4 rounded-2xl border border-zinc-800 space-y-1" },
                    React.createElement("h4", { className: "font-bold text-white text-xs uppercase tracking-wider text-amber-400" }, "5. Cookie Tecnici & Storage"),
                    React.createElement("p", { className: "leading-relaxed" },
                        "Questo sito fa uso esclusivo di ",
                        React.createElement("strong", null, "cookie e storage tecnici"),
                        " indispensabili per salvare lo stato del carrello, la selezione del locale e il codice dell'ordine attivo. Non utilizziamo cookie di profilazione pubblicitaria n\u00E9 tracker di terze parti a scopo di marketing."))),
            React.createElement("div", { className: "pt-2" },
                React.createElement("button", { type: "button", onClick: onClose, className: "w-full bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs py-3 rounded-xl transition-all shadow cursor-pointer" }, "Ho Preso Visione \u2713")))));
}
const BURGER_EXTRA_VISUALS = {
    'fried eggo': { icon: '🍳', badge: 'bg-amber-400/20 border-amber-400/50 text-amber-200', layer: 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-zinc-950' },
    'jalapenos': { icon: '🌶️', badge: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200', layer: 'bg-gradient-to-r from-emerald-600 to-lime-500 text-white' },
    'bacon': { icon: '🥓', badge: 'bg-rose-500/20 border-rose-400/50 text-rose-200', layer: 'bg-gradient-to-r from-rose-700 via-red-600 to-amber-700 text-white' },
    'bacon jam': { icon: '🍯', badge: 'bg-orange-500/20 border-orange-400/50 text-orange-200', layer: 'bg-gradient-to-r from-amber-800 to-orange-700 text-amber-100' },
    'onions': { icon: '🧅', badge: 'bg-purple-500/20 border-purple-400/50 text-purple-200', layer: 'bg-gradient-to-r from-purple-700/80 to-fuchsia-600/80 text-white' },
    'lettuce': { icon: '🥬', badge: 'bg-green-500/20 border-green-400/50 text-green-200', layer: 'bg-gradient-to-r from-green-600 to-emerald-500 text-white' },
    'tomato': { icon: '🍅', badge: 'bg-red-500/20 border-red-400/50 text-red-200', layer: 'bg-gradient-to-r from-red-600 to-rose-500 text-white' },
    'pickles': { icon: '🥒', badge: 'bg-lime-500/20 border-lime-400/50 text-lime-200', layer: 'bg-gradient-to-r from-lime-700 to-green-600 text-white' },
    'ufo burger': { icon: '🛸', badge: 'bg-[#ffee00]/20 border-[#ffee00]/60 text-[#ffee00]', layer: 'bg-gradient-to-r from-[#ffee00] to-amber-400 text-black' }
};
function ProductModal({ product, storeId, orderType, onClose, onAdd, onOpenAllergens }) {
    const { t, trLabel, lang } = React.useContext(LangContext);
    const isComboMenu = product.category === 'combo';
    const hasBurgerOptions = isComboMenu || product.category === 'burgers';
    const [quantity, setQuantity] = useState(1);
    const [selectedFries, setSelectedFries] = useState(isComboMenu ? MENU_FRIES_OPTIONS[0] : null);
    const [selectedDrink, setSelectedDrink] = useState(isComboMenu ? (MENU_DRINK_OPTIONS.find(d => d.default) || MENU_DRINK_OPTIONS[0]) : null);
    const [selectedSize, setSelectedSize] = useState(product.sizeOptions?.find(s => s.default) || product.sizeOptions?.[0] || null);
    const [selectedDiet, setSelectedDiet] = useState(hasBurgerOptions ? BURGER_DIET_OPTIONS[0] : null);
    const [removedIngredients, setRemovedIngredients] = useState([]);
    const [selectedExtras, setSelectedExtras] = useState([]);
    const [notes, setNotes] = useState('');
    const [stepIdx, setStepIdx] = useState(0);
    const advanceTimerRef = useRef(null);
    useEffect(() => {
        return () => {
            if (advanceTimerRef.current)
                clearTimeout(advanceTimerRef.current);
        };
    }, []);
    const toggleRemoved = (ing) => {
        setRemovedIngredients(prev => prev.includes(ing) ? prev.filter(x => x !== ing) : [...prev, ing]);
    };
    const toggleExtra = (extra) => {
        setSelectedExtras(prev => prev.some(x => x.name === extra.name) ? prev.filter(x => x.name !== extra.name) : [...prev, extra]);
    };
    const store = STORE_LOCATIONS.find(s => s.id === storeId);
    const mult = store ? (store.priceMultiplier || 1.0) : 1.0;
    const basePrice = getStorePrice(product, storeId) != null ? getStorePrice(product, storeId) : applyStoreMultiplier(product.price || 0, mult);
    const friesPrice = (isComboMenu && selectedFries) ? applyStoreMultiplier(selectedFries.priceDelta || 0, mult) : 0;
    const drinkPrice = (isComboMenu && selectedDrink) ? applyStoreMultiplier(selectedDrink.priceDelta || 0, mult) : 0;
    const sizePrice = selectedSize ? applyStoreMultiplier(selectedSize.priceDelta || 0, mult) : 0;
    const dietPrice = (hasBurgerOptions && selectedDiet) ? applyStoreMultiplier(selectedDiet.priceDelta || 0, mult) : 0;
    const extrasPrice = selectedExtras.reduce((sum, e) => sum + applyStoreMultiplier(e.price || 0, mult), 0);
    const unitPrice = Math.max(0, Math.round((basePrice + friesPrice + drinkPrice + sizePrice + dietPrice + extrasPrice) * 100) / 100);
    const totalPrice = Math.round(unitPrice * quantity * 100) / 100;
    const allExtras = (product.extraToppings && product.extraToppings.length > 0)
        ? product.extraToppings
        : (hasBurgerOptions ? BURGER_EXTRAS_LIST : []);
    const ufoExtra = allExtras.find(e => e.name.toLowerCase() === 'ufo burger');
    const standardExtras = allExtras.filter(e => e.name.toLowerCase() !== 'ufo burger');
    const wizardSteps = [
        ...(isComboMenu ? [{ id: 'fries', short: t('Patatine', 'Fries'), title: t('Scegli le Patatine', 'Choose your Fries'), subtitle: t('Passo 1: seleziona il contorno incluso nel tuo menù', 'Step 1: select the side included in your combo'), optional: false }] : []),
        ...(isComboMenu ? [{ id: 'drink', short: t('Bibita', 'Drink'), title: t('Scegli la Bibita', 'Choose your Drink'), subtitle: t('Seleziona la bevanda fresca da abbinare', 'Select a cold drink to pair with your meal'), optional: false }] : []),
        ...((product.pattyLock !== 'locked' && product.sizeOptions?.length > 1) ? [{ id: 'patty', short: 'Patty', title: t('Quantità Patty', 'Patty Count'), subtitle: t('Scegli quanta carne smash vuoi nel panino', 'Choose how many smash patties you want'), optional: false }] : []),
        ...(hasBurgerOptions ? [{ id: 'diet', short: t('Dieta', 'Diet'), title: t('Opzione Alimentare', 'Dietary Option'), subtitle: t('Scegli tipologia di preparazione e bun', 'Choose bun & preparation style'), optional: false }] : []),
        ...((product.removableIngredients?.length > 0) ? [{ id: 'remove', short: t('Togli', 'Remove'), title: t('Vuoi togliere qualcosa?', 'Remove Ingredients?'), subtitle: t('Tocca gli ingredienti che preferisci escludere', 'Tap any ingredients you would like to leave out'), optional: true }] : []),
        ...((allExtras.length > 0) ? [{ id: 'extras', short: t('Extra', 'Extras'), title: t('Vuoi aggiungere Extra?', 'Add Extras?'), subtitle: t('Arricchisci il tuo smash o attivalo in versione UFO', 'Upgrade your smash or make it a UFO Burger'), optional: true }] : []),
        { id: 'summary', short: t('Riepilogo', 'Summary'), title: t('Riepilogo & Note', 'Summary & Notes'), subtitle: t('Controlla le tue scelte prima di aggiungere al carrello', 'Review your choices before adding to cart'), optional: false }
    ];
    const safeStepIdx = Math.min(Math.max(0, stepIdx), wizardSteps.length - 1);
    const currentStep = wizardSteps[safeStepIdx];
    const isLastStep = safeStepIdx === wizardSteps.length - 1;
    const progressPct = Math.round(((safeStepIdx + 1) / wizardSteps.length) * 100);
    const goNext = () => {
        if (advanceTimerRef.current)
            clearTimeout(advanceTimerRef.current);
        setStepIdx(prev => Math.min(wizardSteps.length - 1, prev + 1));
    };
    const goPrev = () => {
        if (advanceTimerRef.current)
            clearTimeout(advanceTimerRef.current);
        setStepIdx(prev => Math.max(0, prev - 1));
    };
    const selectAndAdvance = (setter, val) => {
        setter(val);
        if (advanceTimerRef.current)
            clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = setTimeout(() => {
            setStepIdx(prev => Math.min(wizardSteps.length - 1, prev + 1));
        }, 180);
    };
    return (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-hidden" },
        React.createElement("div", { className: "fixed inset-0 bg-black/80 backdrop-blur-md", onClick: onClose }),
        React.createElement("div", { className: "relative bg-[#151822] mobile-liquid-glass-modal border border-zinc-700/90 rounded-3xl max-w-md sm:max-w-lg md:max-w-xl w-full overflow-hidden shadow-2xl z-10 flex flex-col max-h-[82dvh] sm:max-h-[86vh] animate-in fade-in zoom-in-95 duration-200" },
            React.createElement("div", { className: `relative h-36 sm:h-44 md:h-48 shrink-0 ${product.category === 'drinks' ? 'bg-zinc-950' : 'bg-zinc-900'}` },
                React.createElement("img", { src: product.image, alt: product.name, className: `w-full h-full ${product.category === 'drinks' ? 'object-contain p-3' : 'object-cover'}` }),
                React.createElement("div", { className: "pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/45 to-transparent" }),
                React.createElement("button", { type: "button", onClick: onClose, "aria-label": t('Chiudi modale', 'Close modal'), className: "absolute top-3 right-3 bg-black/75 hover:bg-black text-white w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-105 border border-white/15 shadow-lg" }, "\u2715")),
            React.createElement("div", { className: "px-4 sm:px-5 md:px-6 py-3 bg-[#12151f] border-b border-zinc-800/80 flex items-center justify-between gap-3 shrink-0" },
                React.createElement("div", { className: "min-w-0" },
                    React.createElement("span", { className: "text-[10px] md:text-xs font-bold text-[#ffee00] uppercase tracking-wider block mb-0.5 truncate" }, t(`Bottega di ${store?.name || 'Sede Nip'}`, `${store?.name || 'Nip'} Kitchen`)),
                    React.createElement("h3", { className: "font-display font-black text-base sm:text-xl md:text-2xl text-white leading-tight truncate" }, trLabel(product.name)),
                    product.tagline && (React.createElement("p", { className: "text-[11px] md:text-xs text-amber-300/90 font-medium line-clamp-1" }, product.tagline))),
                React.createElement("div", { className: "bg-black/75 border border-[#ffee00]/40 px-3 py-1.5 rounded-2xl shrink-0 text-right shadow-inner" },
                    React.createElement("span", { className: "text-[9px] md:text-[10px] text-zinc-400 block leading-none" }, t('Totale ora', 'Current total')),
                    React.createElement("span", { className: "font-mono font-black text-sm md:text-base text-[#ffee00] whitespace-nowrap" },
                        "\u20AC",
                        unitPrice.toFixed(2)))),
            React.createElement("div", { className: "p-4 sm:p-5 md:p-6 overflow-y-auto overscroll-contain space-y-4 custom-scrollbar flex-1 min-h-0 text-xs md:text-sm", style: { WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' } },
                React.createElement("div", { className: "space-y-0.5" },
                    wizardSteps.length > 1 && (React.createElement("span", { className: "text-[10px] md:text-xs font-display font-black text-[#ffee00] uppercase tracking-wider block" }, t(`Passaggio ${safeStepIdx + 1} di ${wizardSteps.length}`, `Step ${safeStepIdx + 1} of ${wizardSteps.length}`))),
                    React.createElement("h4", { className: "font-display font-black text-lg md:text-2xl text-white" }, currentStep.title),
                    React.createElement("p", { className: "text-[11px] md:text-xs text-zinc-400" }, currentStep.subtitle)),
                currentStep.id === 'fries' && (React.createElement("div", { className: "grid grid-cols-1 gap-2.5 animate-in fade-in duration-150" }, MENU_FRIES_OPTIONS.map(opt => {
                    const isSel = selectedFries?.label === opt.label;
                    const delta = applyStoreMultiplier(opt.priceDelta || 0, mult);
                    return (React.createElement("button", { key: opt.label, type: "button", onClick: () => selectAndAdvance(setSelectedFries, opt), className: `flex items-center justify-between p-4 rounded-2xl border text-left transition-all cursor-pointer ${isSel
                            ? 'bg-[#ffee00]/15 border-[#ffee00] text-white font-bold shadow-lg shadow-[#ffee00]/10 scale-[1.01]'
                            : 'bg-[#181C26] border-zinc-800 text-zinc-200 hover:border-zinc-500 hover:bg-[#1e2330]'}` },
                        React.createElement("div", { className: "flex items-center gap-3" },
                            React.createElement("img", { src: opt.image || (opt.label.toLowerCase().includes('dolci') ? '/uploads/customizer/patatine-dolci.jpg' : '/uploads/customizer/patatine-classiche.jpg'), alt: opt.label, className: "w-12 h-12 rounded-xl bg-white object-contain p-1 shrink-0 shadow-sm" }),
                            React.createElement("div", null,
                                React.createElement("span", { className: "text-sm font-display font-bold block" }, trLabel(opt.label)),
                                React.createElement("span", { className: "text-[11px] text-zinc-400 font-normal" }, opt.label.toLowerCase().includes('dolci') ? t('Patate dolci croccanti dorate', 'Crispy golden sweet potato fries') : t('Patatine classiche croccanti', 'Crispy classic fries')))),
                        React.createElement("span", { className: `font-mono font-black text-xs px-2.5 py-1 rounded-xl whitespace-nowrap shrink-0 ml-2 ${delta > 0 ? 'bg-[#ffee00]/15 text-[#ffee00]' : 'bg-emerald-500/15 text-emerald-400'}` }, delta > 0 ? `+€${delta.toFixed(2)}` : t('Incluso', 'Included'))));
                }))),
                currentStep.id === 'drink' && (React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2 animate-in fade-in duration-150" }, MENU_DRINK_OPTIONS.map(opt => {
                    const isSel = selectedDrink?.label === opt.label;
                    const delta = applyStoreMultiplier(opt.priceDelta || 0, mult);
                    return (React.createElement("button", { key: opt.label, type: "button", onClick: () => selectAndAdvance(setSelectedDrink, opt), className: `flex items-center justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${isSel
                            ? 'bg-[#ffee00]/15 border-[#ffee00] text-white font-bold shadow-md scale-[1.01]'
                            : 'bg-[#181C26] border-zinc-800 text-zinc-200 hover:border-zinc-500 hover:bg-[#1e2330]'}` },
                        React.createElement("div", { className: "flex items-center gap-2.5 min-w-0" },
                            React.createElement("img", { src: opt.image || '/uploads/customizer/coca-cola.jpg', alt: opt.label, className: "w-11 h-11 rounded-xl bg-white object-contain p-1 shrink-0 shadow-sm" }),
                            React.createElement("span", { className: "text-xs font-bold truncate" }, trLabel(opt.label))),
                        React.createElement("span", { className: `font-mono font-bold text-[11px] whitespace-nowrap shrink-0 ml-2 ${delta > 0 ? 'text-[#ffee00]' : 'text-emerald-400'}` }, delta > 0 ? `+€${delta.toFixed(2)}` : t('Inclusa', 'Included'))));
                }))),
                currentStep.id === 'patty' && (React.createElement("div", { className: "grid grid-cols-1 gap-2.5 animate-in fade-in duration-150" }, product.sizeOptions.map(opt => {
                    const isSel = selectedSize?.label === opt.label;
                    const delta = applyStoreMultiplier(opt.priceDelta || 0, mult);
                    const cnt = opt.label.toLowerCase().includes('tripl') ? 3 : (opt.label.toLowerCase().includes('doppi') || opt.label.toLowerCase().includes('double') ? 2 : 1);
                    const pattyImg = `/uploads/customizer/patty-${cnt}.jpg`;
                    return (React.createElement("button", { key: opt.label, type: "button", onClick: () => selectAndAdvance(setSelectedSize, opt), className: `w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${isSel
                            ? 'bg-[#ffee00]/15 border-[#ffee00] text-white font-bold shadow-md scale-[1.01]'
                            : 'bg-[#181C26] border-zinc-800 text-zinc-200 hover:border-zinc-500 hover:bg-[#1e2330]'}` },
                        React.createElement("div", { className: "flex items-center gap-3" },
                            React.createElement("img", { src: pattyImg, alt: opt.label, className: "w-12 h-12 rounded-xl bg-white object-contain p-1 shrink-0 shadow-sm" }),
                            React.createElement("span", { className: "text-sm font-display font-bold" }, trLabel(opt.label))),
                        React.createElement("span", { className: `font-mono font-black text-xs px-2.5 py-1 rounded-xl whitespace-nowrap shrink-0 ml-2 ${delta > 0 ? 'bg-[#ffee00]/15 text-[#ffee00]' : 'bg-emerald-500/15 text-emerald-400'}` }, delta > 0 ? `+€${delta.toFixed(2)}` : t('Incluso', 'Included'))));
                }))),
                currentStep.id === 'diet' && (React.createElement("div", { className: "grid grid-cols-1 gap-2.5 animate-in fade-in duration-150" }, BURGER_DIET_OPTIONS.map(opt => {
                    const isSel = selectedDiet?.label === opt.label;
                    const delta = applyStoreMultiplier(opt.priceDelta || 0, mult);
                    return (React.createElement("button", { key: opt.label, type: "button", onClick: () => selectAndAdvance(setSelectedDiet, opt), className: `flex items-center justify-between p-4 rounded-2xl border text-left transition-all cursor-pointer ${isSel
                            ? 'bg-[#ffee00]/15 border-[#ffee00] text-white font-bold shadow-md scale-[1.01]'
                            : 'bg-[#181C26] border-zinc-800 text-zinc-200 hover:border-zinc-500 hover:bg-[#1e2330]'}` },
                        React.createElement("div", { className: "flex items-center min-w-0" },
                            React.createElement("span", { className: "text-sm font-display font-bold truncate" }, opt.label)),
                        React.createElement("span", { className: `font-mono font-black text-xs px-2.5 py-1 rounded-xl shrink-0 ml-2 ${delta > 0 ? 'bg-[#ffee00]/15 text-[#ffee00]' : 'bg-emerald-500/15 text-emerald-400'}` }, delta > 0 ? `+€${delta.toFixed(2)}` : 'Incluso')));
                }))),
                currentStep.id === 'remove' && (React.createElement("div", { className: "space-y-3 animate-in fade-in duration-150" },
                    React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2" }, product.removableIngredients.map(ing => {
                        const isRemoved = removedIngredients.includes(ing);
                        return (React.createElement("button", { key: ing, type: "button", onClick: () => toggleRemoved(ing), className: `flex items-center justify-between p-3.5 rounded-2xl border font-bold transition-all cursor-pointer ${isRemoved
                                ? 'bg-red-950/70 border-red-500 text-red-200'
                                : 'bg-[#181C26] border-zinc-800 text-zinc-200 hover:border-zinc-600'}` },
                            React.createElement("span", { className: isRemoved ? 'line-through' : '' }, ing),
                            React.createElement("span", { className: `text-[11px] px-2 py-0.5 rounded-lg ${isRemoved ? 'bg-red-500/20 text-red-300' : 'bg-zinc-800 text-zinc-400'}` }, isRemoved ? '✕ Rimosso' : 'Incluso')));
                    })))),
                currentStep.id === 'extras' && (React.createElement("div", { className: "space-y-2.5 animate-in fade-in duration-150" },
                    standardExtras.length > 0 && (React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2" }, standardExtras.map(extra => {
                        const isChecked = selectedExtras.some(e => e.name === extra.name);
                        const extraAdjustedPrice = applyStoreMultiplier(extra.price || 0, mult);
                        const vis = BURGER_EXTRA_VISUALS[extra.name.toLowerCase()] || { badge: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200' };
                        return (React.createElement("button", { key: extra.name, type: "button", onClick: () => toggleExtra(extra), className: `flex items-center justify-between gap-2.5 p-3 rounded-2xl border cursor-pointer transition-all text-left ${isChecked
                                ? `${vis.badge} font-bold shadow-md scale-[1.01]`
                                : 'bg-[#181C26] border-zinc-800 text-zinc-300 hover:border-zinc-600'}` },
                            React.createElement("div", { className: "flex items-center flex-1 min-w-0" },
                                React.createElement("span", { className: "truncate" }, extra.name)),
                            React.createElement("span", { className: `font-mono font-bold text-[11px] whitespace-nowrap shrink-0 ml-2 ${isChecked ? 'text-white' : 'text-emerald-400'}` },
                                isChecked ? '✓ ' : '+',
                                "\u20AC",
                                extraAdjustedPrice.toFixed(2))));
                    }))),
                    ufoExtra && (() => {
                        const isChecked = selectedExtras.some(e => e.name === ufoExtra.name);
                        const ufoPrice = applyStoreMultiplier(ufoExtra.price || 0, mult);
                        return (React.createElement("button", { type: "button", onClick: () => toggleExtra(ufoExtra), className: `w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all text-left ${isChecked
                                ? 'bg-gradient-to-r from-[#ffee00]/20 to-amber-500/15 border-[#ffee00] text-white font-bold shadow-lg shadow-[#ffee00]/10 scale-[1.01]'
                                : 'bg-[#181C28] border-amber-500/30 text-zinc-200 hover:border-amber-400/60'}` },
                            React.createElement("div", { className: "flex items-center flex-1 min-w-0" },
                                React.createElement("div", { className: "min-w-0" },
                                    React.createElement("span", { className: "font-display font-black text-sm block truncate" }, "Ufo Burger (Pressa Calda)"),
                                    React.createElement("span", { className: "text-[10px] text-zinc-400 font-normal block truncate" }, "Bun sigillato caldo a pressa stile UFO"))),
                            React.createElement("span", { className: "font-mono text-[#ffee00] font-black text-xs whitespace-nowrap shrink-0 ml-2" },
                                isChecked ? '✓ Attivo • ' : '+',
                                "\u20AC",
                                ufoPrice.toFixed(2))));
                    })())),
                currentStep.id === 'summary' && (React.createElement("div", { className: "space-y-3.5 animate-in fade-in duration-150" },
                    wizardSteps.length > 1 && (React.createElement("div", { className: "bg-[#181C28] p-3.5 rounded-2xl border border-zinc-800 space-y-2" },
                        React.createElement("span", { className: "text-[10px] font-black uppercase tracking-wider text-[#ffee00] block" }, "Le tue scelte (clicca per modificare):"),
                        React.createElement("div", { className: "space-y-1.5 text-[11px]" },
                            isComboMenu && (React.createElement("div", { onClick: () => setStepIdx(wizardSteps.findIndex(s => s.id === 'fries')), className: "flex justify-between items-center py-1 border-b border-zinc-800/80 cursor-pointer hover:text-[#ffee00]" },
                                React.createElement("span", { className: "text-zinc-400" }, "Patatine:"),
                                React.createElement("span", { className: "font-bold text-white" },
                                    selectedFries?.label,
                                    " \u2192"))),
                            isComboMenu && (React.createElement("div", { onClick: () => setStepIdx(wizardSteps.findIndex(s => s.id === 'drink')), className: "flex justify-between items-center py-1 border-b border-zinc-800/80 cursor-pointer hover:text-[#ffee00]" },
                                React.createElement("span", { className: "text-zinc-400" }, "Bibita:"),
                                React.createElement("span", { className: "font-bold text-white" },
                                    selectedDrink?.label,
                                    " \u2192"))),
                            selectedSize && (React.createElement("div", { onClick: () => { const i = wizardSteps.findIndex(s => s.id === 'patty'); if (i >= 0)
                                    setStepIdx(i); }, className: "flex justify-between items-center py-1 border-b border-zinc-800/80 cursor-pointer hover:text-[#ffee00]" },
                                React.createElement("span", { className: "text-zinc-400" }, "Formato Patty:"),
                                React.createElement("span", { className: "font-bold text-white" },
                                    selectedSize.label,
                                    product.pattyLock !== 'locked' ? ' →' : ''))),
                            hasBurgerOptions && selectedDiet && (React.createElement("div", { onClick: () => setStepIdx(wizardSteps.findIndex(s => s.id === 'diet')), className: "flex justify-between items-center py-1 border-b border-zinc-800/80 cursor-pointer hover:text-[#ffee00]" },
                                React.createElement("span", { className: "text-zinc-400" }, "Opzione Alimentare:"),
                                React.createElement("span", { className: "font-bold text-white" },
                                    selectedDiet.label,
                                    " \u2192"))),
                            removedIngredients.length > 0 && (React.createElement("div", { onClick: () => setStepIdx(wizardSteps.findIndex(s => s.id === 'remove')), className: "flex justify-between items-center py-1 border-b border-zinc-800/80 cursor-pointer hover:text-[#ffee00]" },
                                React.createElement("span", { className: "text-zinc-400" }, "Rimozioni:"),
                                React.createElement("span", { className: "font-bold text-red-300" },
                                    "Senza ",
                                    removedIngredients.join(', '),
                                    " \u2192"))),
                            selectedExtras.length > 0 && (React.createElement("div", { onClick: () => setStepIdx(wizardSteps.findIndex(s => s.id === 'extras')), className: "flex justify-between items-center py-1 cursor-pointer hover:text-[#ffee00]" },
                                React.createElement("span", { className: "text-zinc-400" }, "Extra:"),
                                React.createElement("span", { className: "font-bold text-emerald-300" },
                                    selectedExtras.map(e => e.name).join(', '),
                                    " \u2192")))))),
                    product.description && (React.createElement("p", { className: "text-[11px] text-zinc-300 leading-relaxed bg-[#181C28]/70 px-3 py-2.5 rounded-xl border border-zinc-800/80" }, product.description)),
                    (() => {
                        const allergens = product.allergens != null ? product.allergens : (PRODUCT_ALLERGENS_MAP[product.id] || ['🌾 Glutine', '🥛 Latte/Lattosio', '🌱 Sesamo']);
                        return (React.createElement("div", { className: "bg-[#181C28] p-3 rounded-2xl border border-zinc-800 space-y-1.5" },
                            React.createElement("div", { className: "flex items-center justify-between" },
                                React.createElement("span", { className: "text-[10px] font-black uppercase text-amber-400" }, "Allergeni (Reg. UE 1169/2011)"),
                                onOpenAllergens && (React.createElement("button", { type: "button", onClick: onOpenAllergens, className: "text-[10px] text-zinc-400 hover:text-white underline cursor-pointer" }, "Registro Completo \u2192"))),
                            React.createElement("div", { className: "flex flex-wrap gap-1.5" }, allergens.length > 0 ? allergens.map((a, i) => (React.createElement("span", { key: i, className: "bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[10px] px-2 py-0.5 rounded-md font-medium" }, String(a).replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*/gu, '')))) : (React.createElement("span", { className: "text-emerald-400 text-[10px]" }, "Nessun allergene presente")))));
                    })(),
                    React.createElement("div", null,
                        React.createElement("label", { className: "font-bold text-zinc-300 block mb-1.5 flex justify-between items-center" },
                            React.createElement("span", null, "Note per la cucina (facoltativo):"),
                            React.createElement("span", { className: "text-[10px] text-zinc-500" },
                                notes.length,
                                "/150")),
                        React.createElement("input", { type: "text", maxLength: 150, value: notes, onChange: (e) => setNotes(e.target.value.slice(0, 150)), placeholder: "Es. Bun extra tostato, salse a parte...", className: "w-full bg-[#181C26] border border-zinc-700/80 rounded-xl p-2.5 text-xs text-white placeholder-zinc-500 focus:border-[#ffee00] outline-none" }))))),
            (() => {
                const modalStoreSched = storeId ? getStoreScheduleStatus(storeId, new Date(), orderType, lang) : null;
                const modalTodaySlots = storeId ? getTodayReservationSlots(storeId, orderType, new Date()) : [];
                const canReserveToday = modalTodaySlots.length > 0;
                const blockedByHours = modalStoreSched && !modalStoreSched.isPickupOpen && !canReserveToday;
                const reserveOnlyNotice = modalStoreSched && !modalStoreSched.isPickupOpen && canReserveToday;
                const pickupOnlyNotice = modalStoreSched && modalStoreSched.pickupOnlyNow;
                return (React.createElement("div", { className: "p-4 border-t border-zinc-800 bg-[#171A24] shrink-0 space-y-2.5" },
                    blockedByHours && (React.createElement("div", { className: "bg-red-950/60 border border-red-500/40 text-red-200 text-[11px] font-medium px-3 py-2 rounded-xl" }, modalStoreSched.errorMessage)),
                    reserveOnlyNotice && (React.createElement("div", { className: "bg-amber-500/15 border border-[#ffee00]/40 text-amber-200 text-[11px] font-medium px-3 py-2 rounded-xl" }, t('Bottega chiusa per ordini immediati: puoi comunque aggiungerlo e prenotare una fascia oraria per oggi (pagamento online obbligatorio).', 'Store closed for immediate orders: you can still add it and reserve a same-day time slot (online payment required).'))),
                    !blockedByHours && pickupOnlyNotice && (React.createElement("div", { className: "bg-amber-950/60 border border-amber-500/40 text-amber-200 text-[11px] font-medium px-3 py-2 rounded-xl" },
                        "Consegne rider chiuse oltre le ",
                        modalStoreSched.deliveryCutoffLabel,
                        " \u2014 disponibile solo Ritiro al Locale.")),
                    !isLastStep ? (React.createElement("div", { className: "flex items-center justify-between gap-3" },
                        React.createElement("button", { type: "button", disabled: safeStepIdx === 0, onClick: goPrev, className: `px-4 py-3 rounded-2xl font-display font-bold text-xs border transition-all ${safeStepIdx === 0
                                ? 'bg-zinc-900 text-zinc-600 border-zinc-800 cursor-not-allowed'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700 cursor-pointer'}` }, t('← Indietro', '← Back')),
                        React.createElement("button", { type: "button", onClick: goNext, className: "flex-1 bg-[#ffee00] hover:bg-[#ffe600] text-black font-display font-black text-xs sm:text-sm py-3 px-4 rounded-2xl shadow-lg shadow-[#ffee00]/15 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95" },
                            React.createElement("span", null, t('Avanti', 'Next')),
                            React.createElement("span", null, "\u2192")))) : (React.createElement("div", { className: "space-y-2.5" },
                        React.createElement("div", { className: "flex items-center justify-between gap-3" },
                            wizardSteps.length > 1 ? (React.createElement("button", { type: "button", onClick: goPrev, className: "px-4 py-2.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-display font-bold text-xs border border-zinc-700 cursor-pointer shrink-0 whitespace-nowrap" }, t('← Indietro', '← Back'))) : (React.createElement("span", { className: "text-xs font-bold text-zinc-400" }, t('Quantità:', 'Quantity:'))),
                            React.createElement("div", { className: "flex items-center gap-2 bg-black/80 border border-zinc-800 rounded-2xl px-2 py-1 shrink-0" },
                                React.createElement("button", { type: "button", onClick: () => setQuantity(Math.max(1, quantity - 1)), className: "w-7 h-7 rounded-xl hover:bg-zinc-800 font-bold text-sm flex items-center justify-center cursor-pointer" }, "-"),
                                React.createElement("span", { className: "font-mono px-2 font-bold text-sm min-w-[24px] text-center" }, quantity),
                                React.createElement("button", { type: "button", onClick: () => setQuantity(quantity + 1), className: "w-7 h-7 rounded-xl hover:bg-zinc-800 font-bold text-sm flex items-center justify-center cursor-pointer" }, "+"))),
                        React.createElement("button", { type: "button", disabled: blockedByHours, onClick: () => !blockedByHours && onAdd({
                                productId: product.id,
                                name: product.name,
                                image: product.image,
                                unitPrice,
                                quantity,
                                friesOption: isComboMenu ? (selectedFries?.label || null) : null,
                                drinkOption: isComboMenu ? (selectedDrink?.label || null) : null,
                                size: selectedSize?.label || null,
                                dietOption: hasBurgerOptions ? (selectedDiet?.label || null) : null,
                                removed: removedIngredients,
                                extras: selectedExtras.map(e => e.name),
                                notes,
                            }), className: `w-full font-display font-black text-sm sm:text-base py-3.5 px-5 rounded-2xl border flex items-center justify-between shadow-lg ${blockedByHours
                                ? 'bg-zinc-800 text-zinc-500 border-zinc-700 cursor-not-allowed'
                                : 'bg-[#ffee00] hover:bg-[#ffe600] text-black border-[#ffee00] cursor-pointer active:scale-[0.99] transition-all'}` },
                            React.createElement("span", null, blockedByHours ? modalStoreSched.badgeText : t('Aggiungi al Carrello', 'Add to Cart')),
                            React.createElement("span", { className: `font-mono font-black whitespace-nowrap shrink-0 ml-3 ${blockedByHours ? 'text-zinc-500' : 'text-black'}` },
                                "\u20AC",
                                totalPrice.toFixed(2)))))));
            })())));
}
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App, null));
