/* Auto-extracted canonical catalog, stores and site config defaults */
import { DEFAULT_ADVENT_CALENDAR_CONFIG } from './advent';

export interface StoreSeed {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  priceLabel: string;
  priceTier: string;
  priceMultiplier: number;
  status: string;
  isWip?: boolean;
  wipNote?: string;
}

export const DEFAULT_STORES: StoreSeed[] = [
  {
    id: "catania",
    name: "Catania",
    city: "Catania",
    address: "Via Vittorio Emanuele Orlando, 44",
    phone: "+39 095 223344",
    priceLabel: "Listino Catania",
    priceTier: "standard",
    priceMultiplier: 1.0,
    status: "open",
  },
  {
    id: "sant-agata",
    name: "Sant'Agata li Battiati",
    city: "Sant'Agata li Battiati",
    address: "Via Umberto, 105A",
    phone: "+39 095 778899",
    priceLabel: "Listino S.A. li Battiati",
    priceTier: "standard",
    priceMultiplier: 1.0,
    status: "open",
  },
  {
    id: "ortigia",
    name: "Ortigia, Siracusa",
    city: "Siracusa",
    address: "Via Savoia, 12",
    phone: "+39 0931 445566",
    priceLabel: "Listino Ortigia",
    priceTier: "standard",
    priceMultiplier: 1.0,
    status: "wip",
    isWip: true,
    wipNote: "Work in progress per apertura nuova sede, per ora chiuso.",
  },
  {
    id: "messina",
    name: "Messina",
    city: "Messina",
    address: "Via Risorgimento, 16",
    phone: "+39 090 334455",
    priceLabel: "Listino Messina",
    priceTier: "standard",
    priceMultiplier: 1.0,
    status: "open",
  },
  {
    id: "bologna",
    name: "Bologna",
    city: "Bologna",
    address: "Via Don Giovanni Minzoni, 11/A",
    phone: "+39 051 667788",
    priceLabel: "Listino Bologna",
    priceTier: "standard",
    priceMultiplier: 1.0,
    status: "open",
  },
  {
    id: "milano",
    name: "Milano",
    city: "Milano",
    address: "Via Cesare Correnti, 23",
    phone: "+39 02 889900",
    priceLabel: "Listino Milano",
    priceTier: "standard",
    priceMultiplier: 1.0,
    status: "open",
  },
];

export const INITIAL_PRODUCTS_SEED: any[] = [
  {
    "id": "menu-gta-nip",
    "category": "combo",
    "isGta": true,
    "pattyLock": "locked",
    "name": "Menu GTA Nip",
    "tagline": "Edizione Speciale GTA VI • Burger + Smash Fries + Bibita inclusi",
    "description": "Doppio smash burger di manzo con provola fusa (o cheddar bianco), crispy bacon caramellato, cipolla saltata al burro e pepe nero, jalapeño e salsa BBQ bianca.",
    "price": 20,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
    "price": 11,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Beef)",
        "priceDelta": 4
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
    "price": 12,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Pollo)",
        "priceDelta": 4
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
    "price": 13,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Cavallo)",
        "priceDelta": 4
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Beef)",
        "priceDelta": 4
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Beef)",
        "priceDelta": 4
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
    "price": 15,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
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
    "price": 17,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
    "price": 14,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
    "price": 7,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Beef)",
        "priceDelta": 4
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
    "price": 8,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Pollo)",
        "priceDelta": 4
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
    "price": 9,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Cavallo)",
        "priceDelta": 4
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Beef)",
        "priceDelta": 4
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
      },
      {
        "label": "Triplo Patty (+2 Patty Beef)",
        "priceDelta": 4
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
    "price": 11,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
        "priceDelta": 2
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
    "price": 13,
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
        "price": 1
      },
      {
        "name": "Bacon Jam",
        "price": 2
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
        "price": 2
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
    "price": 8,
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
    "price": 3,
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
    "price": 1,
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
    "price": 1,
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
    "price": 3,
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

export const INITIAL_SITE_CONFIG_SEED: Record<string, any> = {
  "brandName": "Nip Burger - Smash In Town",
  "logoUrl": "/logo.png",
  "hero": {
    "backgroundMode": "video",
    "backgroundImageUrl": "",
    "videoUrl": "/uploads/video_1795616888_ce36d4e7.mov",
    "posterUrl": "/uploads/media_1795773897_6fabf076.jpg",
    "badgeText": "TAKE A NIP",
    "title": "SMASH REVOLUTION",
    "subtitle": "Carne di prima scelta, pane artigianale proveniente da forni vicini alle nostre location. Uno smash come si deve!",
    "ctaMenuText": "SCOPRI IL MENU",
    "ctaLocationsText": "LE NOSTRE 6 BOTTEGHE"
  },
  "blackBox": {
    "storyPhoto": "/uploads/media_1795616933_f08e6054.jpg",
    "subtitle": "Small Spaces.",
    "title1": "Big Flavor.",
    "title2": "Massive Scale.",
    "text1": "Nip nasce a fine 2024 dall'idea di due giovani imprenditori: un brand di smash burger pensato per crescere.",
    "text2": "Locali piccoli ed essenziali, pensati per take away e delivery. Niente sala, niente fronzoli: più attenzione alla piastra, più velocità per te.",
    "photo1": "/uploads/media_1795616939_7a5e8f5a.jpg",
    "photo2": "/uploads/media_1795616942_b5eb641a.jpg"
  },
  "instagram": {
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
  "contacts": {
    "title": "Fame? Take a NIP.",
    "subtitle": "Ordina online, ritira in negozio o seguici su Instagram per le novità.",
    "btn1Text": "Contattaci",
    "btn1Link": "mailto:nipgroupsite@gmail.com?subject=Richiesta%20Informazioni%20-%20NIP%20Burger",
    "btn2Text": "@NIP.BURGER",
    "btn2Link": "https://www.instagram.com/nip.burger/",
    "email": "nipgroupsite@gmail.com",
    "phone": "+39 095 223344"
  },
  "storePhones": {
    "catania": "+39 095 223344",
    "sant-agata": "+39 095 778899",
    "ortigia": "+39 0931 445566",
    "messina": "+39 090 334455",
    "bologna": "+39 051 667788",
    "milano": "+39 02 889900"
  },
  "adventCalendar": DEFAULT_ADVENT_CALENDAR_CONFIG
};

export const DEFAULT_INSTAGRAM_POSTS = [
  {
    id: "ig-real-1",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    caption: "Doppio smash croccante sulla piastra a 260° con doppio cheddar e cipolla caramellata 🔥 #nipburger #smashburger",
    permalink: "https://www.instagram.com/nip.burger/",
    media_type: "IMAGE",
    timestamp: "2026-11-24T12:00:00Z",
  },
  {
    id: "ig-real-2",
    image: "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=800&q=80",
    caption: "Crispy Fries dorate con salsa cheddar fusa e granella di bacon croccante 🍟 #crispyfries #foodporn",
    permalink: "https://www.instagram.com/nip.burger/",
    media_type: "IMAGE",
    timestamp: "2026-11-23T18:30:00Z",
  },
  {
    id: "ig-real-3",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    caption: "The Original Nip: bun artigianale burrato, crosticina irresistibile e maionese al pepe nero 🍔",
    permalink: "https://www.instagram.com/nip.burger/",
    media_type: "IMAGE",
    timestamp: "2026-11-22T19:15:00Z",
  },
  {
    id: "ig-real-4",
    image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80",
    caption: "Box Take Away della serata pronta a partire per la consegna a domicilio 🛍️🛵 #takeaway #delivery",
    permalink: "https://www.instagram.com/nip.burger/",
    media_type: "IMAGE",
    timestamp: "2026-11-21T20:45:00Z",
  },
  {
    id: "ig-real-5",
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80",
    caption: "Smoke & Crunch: bacon affumicato glassato e fonduta di provola delle Madonie ✨",
    permalink: "https://www.instagram.com/nip.burger/",
    media_type: "IMAGE",
    timestamp: "2026-11-20T18:00:00Z",
  },
  {
    id: "ig-real-6",
    image: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=800&q=80",
    caption: "Milkshake cremoso alle fragole fresche e vaniglia bourbon per rinfrescare il palato 🍓🥛",
    permalink: "https://www.instagram.com/nip.burger/",
    media_type: "IMAGE",
    timestamp: "2026-11-19T16:30:00Z",
  },
];
