/* Bubba-N-Frank's Smokehouse BBQ — Catering menu for the Online Catering Order Builder.
   price is null until current catering pricing is connected; the builder turns on
   subtotal, tax, and 25% deposit math automatically once prices are filled in. */

window.BNF_CATERING_CATEGORIES = [
  {
    "id": "bulk",
    "label": "Bulk Entrees"
  },
  {
    "id": "sides",
    "label": "Sides"
  },
  {
    "id": "bread",
    "label": "Bread"
  },
  {
    "id": "desserts",
    "label": "Desserts"
  },
  {
    "id": "pint",
    "label": "By the Pint"
  },
  {
    "id": "dinner",
    "label": "Dinner Entrees"
  },
  {
    "id": "gallon",
    "label": "By the Gallon"
  },
  {
    "id": "finger",
    "label": "Finger Food Trays"
  },
  {
    "id": "party",
    "label": "Party Trays"
  },
  {
    "id": "bag",
    "label": "Bag Lunches"
  },
  {
    "id": "alacarte",
    "label": "A La Carte"
  }
];

window.BNF_CATERING_MENU = [
  {
    "id": "bulk-7lb-nc-bbq",
    "name": "7 lbs N.C. BBQ",
    "category": "bulk",
    "price": null
  },
  {
    "id": "bulk-7lb-stl-bbq",
    "name": "7 lbs St. Louis BBQ",
    "category": "bulk",
    "price": null
  },
  {
    "id": "bulk-7lb-chicken-bbq",
    "name": "7 lbs Chicken BBQ",
    "category": "bulk",
    "price": null
  },
  {
    "id": "bulk-turkey-5lb",
    "name": "Sliced Smoked Turkey (5 lbs)",
    "category": "bulk",
    "price": null
  },
  {
    "id": "bulk-ribs-6-racks",
    "name": "Ribs (6 whole racks)",
    "category": "bulk",
    "price": null
  },
  {
    "id": "bulk-fried-chicken-2dz",
    "name": "Fried Chicken (2 dozen)",
    "category": "bulk",
    "price": null
  },
  {
    "id": "bulk-smoked-chicken-2dz",
    "name": "Smoked Chicken (2 dozen)",
    "category": "bulk",
    "price": null
  },
  {
    "id": "bulk-sausage-5lb",
    "name": "Sausage (5 lbs)",
    "category": "bulk",
    "price": null
  },
  {
    "id": "bulk-brisket-5lb",
    "name": "Brisket (5 lbs)",
    "category": "bulk",
    "price": null
  },
  {
    "id": "side-salad",
    "name": "Salad",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-slaw",
    "name": "Slaw",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-potato-salad",
    "name": "Potato Salad",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-collards",
    "name": "Collards",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-mac-cheese",
    "name": "Mac & Cheese",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-baked-beans",
    "name": "Baked Beans",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-green-beans",
    "name": "Green Beans",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-mashed-potatoes",
    "name": "Mashed Potatoes",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-yams",
    "name": "Yams",
    "category": "sides",
    "price": null
  },
  {
    "id": "side-corn-on-the-cob",
    "name": "Corn on the Cob",
    "category": "sides",
    "price": null
  },
  {
    "id": "bread-hushpuppies",
    "name": "Hushpuppies",
    "category": "bread",
    "price": null
  },
  {
    "id": "bread-buns",
    "name": "Buns",
    "category": "bread",
    "price": null
  },
  {
    "id": "dessert-banana-pudding",
    "name": "Banana Pudding",
    "category": "desserts",
    "price": null
  },
  {
    "id": "dessert-apple-crisp",
    "name": "Apple Crisp",
    "category": "desserts",
    "price": null
  },
  {
    "id": "pint-brisket",
    "name": "Pint of Brisket",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-stl-bbq",
    "name": "Pint of St. Louis BBQ",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-nc-bbq",
    "name": "Pint of N.C. BBQ",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-chicken-salad",
    "name": "Pint of Chicken Salad",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-soppin-sauce",
    "name": "Pint of Soppin' Sauce",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-stl-sauce",
    "name": "Pint of St. Louis Sauce",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-nc-sauce",
    "name": "Pint of N.C. Sauce",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-brisket-sauce",
    "name": "Pint of Brisket Sauce",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-slaw",
    "name": "Pint of Slaw",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-potato-salad",
    "name": "Pint of Potato Salad",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-baked-beans",
    "name": "Pint of Baked Beans",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-green-beans",
    "name": "Pint of Green Beans",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-mac-cheese",
    "name": "Pint of Mac & Cheese",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-salsa",
    "name": "Pint of Salsa",
    "category": "pint",
    "price": null
  },
  {
    "id": "pint-collards",
    "name": "Pint of Collards",
    "category": "pint",
    "price": null
  },
  {
    "id": "dinner-bbq-3",
    "name": "BBQ Entrée with 3 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-bbq-smoked-chicken-3",
    "name": "BBQ & Smoked Chicken with 3 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-chicken-3",
    "name": "Fried or Smoked Chicken with 3 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-prime-rib-2",
    "name": "Prime Rib with 2 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-turkey-3",
    "name": "Smoked Turkey with 3 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-fried-fish-2",
    "name": "Fried Fish with 2 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-pork-loin-2",
    "name": "Smoked Pork Loin with 2 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-salmon-2",
    "name": "Smoked Salmon with 2 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-nc-stl-chicken-3",
    "name": "N.C. & St. Louis BBQ, Fried & Smoked Chicken with 3 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-ribs-6-bone-2",
    "name": "Ribs Entrée (6 bone) with 2 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-ribs-4-bone-chicken-2",
    "name": "Ribs (4 bone) & Chicken with 2 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "dinner-brisket-2",
    "name": "Brisket with 2 Sides",
    "category": "dinner",
    "price": null
  },
  {
    "id": "gallon-chicken-dumplings",
    "name": "Chicken & Dumplings (Gallon)",
    "category": "gallon",
    "price": null
  },
  {
    "id": "gallon-brunswick-stew",
    "name": "Brunswick Stew (Gallon)",
    "category": "gallon",
    "price": null
  },
  {
    "id": "gallon-tea",
    "name": "Tea (Gallon)",
    "category": "gallon",
    "price": null
  },
  {
    "id": "finger-chicken-salad-bites",
    "name": "Chicken Salad Bites (4 dozen)",
    "category": "finger",
    "price": null
  },
  {
    "id": "finger-wings",
    "name": "Wings, Hot or BBQ (4 dozen)",
    "category": "finger",
    "price": null
  },
  {
    "id": "finger-chicken-tenders",
    "name": "Chicken Tenders (3 dozen)",
    "category": "finger",
    "price": null
  },
  {
    "id": "finger-bbq-taquitos",
    "name": "BBQ Taquitos (3 dozen)",
    "category": "finger",
    "price": null
  },
  {
    "id": "party-cheese",
    "name": "Cheese Tray",
    "category": "party",
    "price": null
  },
  {
    "id": "party-veggie",
    "name": "Veggie Tray",
    "category": "party",
    "price": null
  },
  {
    "id": "party-fruit",
    "name": "Fruit Tray",
    "category": "party",
    "price": null
  },
  {
    "id": "party-shrimp",
    "name": "Shrimp Tray",
    "category": "party",
    "price": null
  },
  {
    "id": "party-salad",
    "name": "Salad Tray",
    "category": "party",
    "price": null
  },
  {
    "id": "party-chips-salsa",
    "name": "Chips & Salsa Tray",
    "category": "party",
    "price": null
  },
  {
    "id": "bag-cheeseburger",
    "name": "Cheeseburger Bag Lunch",
    "category": "bag",
    "price": null
  },
  {
    "id": "bag-brisket",
    "name": "Brisket Sandwich Bag Lunch",
    "category": "bag",
    "price": null
  },
  {
    "id": "bag-nc-bbq",
    "name": "N.C. BBQ Sandwich Bag Lunch",
    "category": "bag",
    "price": null
  },
  {
    "id": "bag-stl-bbq",
    "name": "St. Louis BBQ Sandwich Bag Lunch",
    "category": "bag",
    "price": null
  },
  {
    "id": "bag-bbq-chicken",
    "name": "BBQ Chicken Sandwich Bag Lunch",
    "category": "bag",
    "price": null
  },
  {
    "id": "bag-chicken-salad",
    "name": "Chicken Salad Sandwich Bag Lunch",
    "category": "bag",
    "price": null
  },
  {
    "id": "bag-grilled-chicken",
    "name": "Grilled Chicken Sandwich Bag Lunch",
    "category": "bag",
    "price": null
  },
  {
    "id": "bag-fried-chicken",
    "name": "Fried Chicken Sandwich Bag Lunch",
    "category": "bag",
    "price": null
  },
  {
    "id": "ala-paper-goods",
    "name": "Paper Goods",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-hot-dogs",
    "name": "Hot Dogs",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-hamburgers",
    "name": "Hamburgers",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-fried-catfish",
    "name": "Fried Catfish",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-individual-tenders",
    "name": "Individual Tenders",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-pig-pickin",
    "name": "Pig Pickin' with Chicken & 3 Sides",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-whole-rack-ribs",
    "name": "Whole Rack of Ribs",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-half-rack-ribs",
    "name": "Half Rack of Ribs",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-whiting-fish",
    "name": "Whiting Fish",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-half-chicken",
    "name": "Half Chicken",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-salmon-4oz",
    "name": "Smoked Salmon (4 oz)",
    "category": "alacarte",
    "price": null
  },
  {
    "id": "ala-salmon-6oz",
    "name": "Smoked Salmon (6 oz)",
    "category": "alacarte",
    "price": null
  }
];
