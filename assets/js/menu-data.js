/* Bubba-N-Frank's Smokehouse BBQ — Structured Menu Catalog
   Every dish uses verified real Bubba-N-Frank's food photography stored locally in assets/img/menu/. */

window.BNF_MODIFIERS = {
  sides: [
    "Mac & Cheese",
    "Collard Greens",
    "Baked Beans",
    "Green Beans",
    "Coleslaw",
    "Potato Salad",
    "Fresh Cut French Fries",
    "Fried Okra",
    "Onion Rings",
    "Sweet Potato Wedges",
    "Hushpuppies (4)"
  ],
  sauces: [
    "Eastern NC Vinegar",
    "St. Louis Sweet & Tangy",
    "Bubba's Mustard Gold",
    "Spicy Pit Red",
    "Sauce on the Side",
    "No Sauce"
  ],
  meats: [
    "Smoked Beef Brisket",
    "St. Louis Pork Ribs",
    "N.C. Chopped Pork",
    "St. Louis Pulled Pork",
    "Smoked BBQ Chicken",
    "Smoked Sausage"
  ],
  addons: [
    { id: "hushpuppies", label: "Extra Hushpuppies (4)", price: 2.49 },
    { id: "slaw-top", label: "Add Coleslaw on Top", price: 0.99 },
    { id: "bacon", label: "Add Hickory Bacon", price: 1.79 },
    { id: "sauce-cup", label: "Extra House BBQ Sauce (8 oz)", price: 2.25 },
    { id: "sweet-tea", label: "Add Southern Sweet Tea", price: 2.99 }
  ]
};

window.BNF_CATEGORIES = [
  { id: "all", label: "All Menu" },
  { id: "entrees", label: "Entrees & Ribs" },
  { id: "sandwiches", label: "Sandwiches" },
  { id: "burgers", label: "Burgers & Wings" },
  { id: "specialties", label: "Specialties & Salads" },
  { id: "sides", label: "Sides & Desserts" },
  { id: "family", label: "Family & Bulk" }
];

window.BNF_MENU = [
  // === ENTREES & RIBS ===
  {
    id: "smokers-choice-2",
    name: "Smoker's Choice — 2 Meats",
    category: "entrees",
    price: 27.99,
    featured: true,
    photo: "ribs.jpg",
    diet: ["pork-free", "gf"],
    desc: "Choose any 2 slow-smoked meats from the pit. Served with 2 homemade Southern sides and 4 golden hushpuppies.",
    options: {
      sizeLabel: "Platter Size",
      sizes: [
        { label: "2 Smoked Meats", delta: 0 },
        { label: "3 Smoked Meats", delta: 5.00 },
        { label: "4 Smoked Meats", delta: 11.00 }
      ],
      chooseMeats: 2,
      chooseSides: 2,
      chooseSauce: true
    }
  },
  {
    id: "full-rack-ribs",
    name: "Full Rack of St. Louis Ribs",
    category: "entrees",
    price: 32.99,
    featured: true,
    photo: "full-rack-ribs.jpg",
    diet: ["gf", "df"],
    desc: "Whole rack of tender, oak-smoked St. Louis pork ribs glazed to order. Includes 2 Southern sides and 4 hushpuppies.",
    options: {
      sizeLabel: "Rack Size",
      sizes: [
        { label: "Full Rack", delta: 0 },
        { label: "Half Rack", delta: -13.00 }
      ],
      chooseSides: 2,
      chooseSauce: true
    }
  },
  {
    id: "half-rack-ribs",
    name: "Half Rack of St. Louis Ribs",
    category: "entrees",
    price: 19.99,
    photo: "half-rack-ribs.jpg",
    diet: ["gf", "df"],
    desc: "Half rack of slow-smoked St. Louis ribs with our signature pit bark, 2 Southern sides, and 4 hushpuppies.",
    options: { chooseSides: 2, chooseSauce: true }
  },
  {
    id: "brisket-dinner",
    name: "Smoked Beef Brisket Dinner",
    category: "entrees",
    price: 24.99,
    featured: true,
    photo: "brisket-dinner.jpg",
    diet: ["pork-free", "gf", "df"],
    desc: "Hand-sliced, slow-smoked beef brisket with peppery bark, 2 homemade Southern sides, and 4 hushpuppies.",
    options: { chooseSides: 2, chooseSauce: true }
  },
  {
    id: "carolina-platter",
    name: "Carolina Platter",
    category: "entrees",
    price: 17.99,
    featured: true,
    photo: "carolina-platter.jpg",
    diet: [],
    desc: "Eastern N.C. chopped pork BBQ paired with crispy golden chicken tenders, 2 Southern sides, and 4 hushpuppies.",
    options: { chooseSides: 2, chooseSauce: true }
  },
  {
    id: "nc-dinner",
    name: "N.C. Chopped Pork Dinner",
    category: "entrees",
    price: 16.99,
    photo: "nc-style-chopped-pork.jpg",
    diet: ["gf", "df"],
    desc: "Generous plate of tangy Eastern North Carolina chopped pork BBQ with 2 Southern sides and 4 hushpuppies.",
    options: { chooseSides: 2, chooseSauce: true }
  },
  {
    id: "st-louis-dinner",
    name: "St. Louis Pulled Pork Dinner",
    category: "entrees",
    price: 16.99,
    photo: "st-louis-style-pulled-pork.jpg",
    diet: ["gf", "df"],
    desc: "Hickory-smoked pulled pork dressed in rich, sweet-and-tangy St. Louis sauce with 2 sides and 4 hushpuppies.",
    options: { chooseSides: 2, chooseSauce: true }
  },
  {
    id: "half-bbq-chicken",
    name: "Half Smoked BBQ Chicken",
    category: "entrees",
    price: 17.99,
    photo: "bbq-chicken-half.jpg",
    diet: ["pork-free", "gf", "df"],
    desc: "Juicy half chicken smoked low and slow over hardwood, served with 2 Southern sides and 4 hushpuppies.",
    options: { chooseSides: 2, chooseSauce: true }
  },
  {
    id: "smoked-sausage-dinner",
    name: "Smoked Sausage Dinner",
    category: "entrees",
    price: 16.99,
    photo: "smoked-sausage.jpg",
    diet: ["gf", "df"],
    desc: "Savory pit-smoked sausage links sliced hot off the smoker with 2 Southern sides and 4 hushpuppies.",
    options: { chooseSides: 2, chooseSauce: true }
  },
  {
    id: "grilled-salmon",
    name: "Grilled Salmon Dinner",
    category: "entrees",
    price: 19.99,
    photo: "grilled-salmon.jpg",
    diet: ["pork-free", "gf"],
    desc: "Seasoned Atlantic salmon grilled to flaky perfection, served with 2 Southern sides and 4 hushpuppies.",
    options: { chooseSides: 2 }
  },
  {
    id: "fried-catfish",
    name: "Southern Fried Catfish Dinner",
    category: "entrees",
    price: 19.99,
    photo: "fried-catfish.jpg",
    diet: ["pork-free", "df"],
    desc: "Crispy cornmeal-breaded catfish filets fried golden brown, served with 2 sides and 4 hushpuppies.",
    options: { chooseSides: 2 }
  },
  {
    id: "chicken-tenders-dinner",
    name: "Chicken Tenders Dinner",
    category: "entrees",
    price: 16.49,
    photo: "chicken-tenders.jpg",
    diet: ["pork-free"],
    desc: "Hand-breaded all-white-meat chicken tenders fried crisp, served with 2 Southern sides and 4 hushpuppies.",
    options: { chooseSides: 2, chooseSauce: true }
  },

  // === SANDWICHES ===
  {
    id: "brisket-philly",
    name: "Smoked Brisket Philly",
    category: "sandwiches",
    price: 14.59,
    featured: true,
    photo: "brisket-philly.jpg",
    diet: ["pork-free"],
    desc: "Tender chopped smoked brisket griddled with sautéed peppers, onions, and melted provolone on a toasted hoagie.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Sandwich Only", delta: 0 },
        { label: "Make It a Combo (1 Side + Drink)", delta: 6.40 }
      ],
      chooseSides: 1,
      sidesOptional: true,
      chooseSauce: true
    }
  },
  {
    id: "brisket-sandwich",
    name: "Smoked Brisket Sandwich",
    category: "sandwiches",
    price: 12.99,
    photo: "brisket.jpg",
    diet: ["pork-free", "df"],
    desc: "Piled-high slow-smoked beef brisket on a warm toasted brioche bun. Make it a combo with 1 side and a drink.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Sandwich Only", delta: 0 },
        { label: "Make It a Combo (1 Side + Drink)", delta: 6.40 }
      ],
      chooseSides: 1,
      sidesOptional: true,
      chooseSauce: true
    }
  },
  {
    id: "nc-chopped-pork-sandwich",
    name: "N.C. Style Chopped Pork",
    category: "sandwiches",
    price: 8.19,
    featured: true,
    photo: "nc-style-chopped-pork.jpg",
    diet: ["df"],
    desc: "Our Tidewater classic—tender Eastern North Carolina vinegar-seasoned chopped pork on a toasted bun.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Sandwich Only", delta: 0 },
        { label: "Make It a Combo (1 Side + Drink)", delta: 6.40 }
      ],
      chooseSides: 1,
      sidesOptional: true,
      chooseSauce: true
    }
  },
  {
    id: "st-louis-pulled-pork-sandwich",
    name: "St. Louis Pulled Pork",
    category: "sandwiches",
    price: 8.19,
    photo: "st-louis-style-pulled-pork.jpg",
    diet: ["df"],
    desc: "Slow-smoked pulled pork tossed in rich St. Louis BBQ sauce on a warm toasted bun.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Sandwich Only", delta: 0 },
        { label: "Make It a Combo (1 Side + Drink)", delta: 6.40 }
      ],
      chooseSides: 1,
      sidesOptional: true,
      chooseSauce: true
    }
  },
  {
    id: "bbq-chicken-sandwich",
    name: "Smoked BBQ Chicken Sandwich",
    category: "sandwiches",
    price: 8.19,
    photo: "bbq-chicken.jpg",
    diet: ["pork-free", "df"],
    desc: "Smoky pulled BBQ chicken piled on a toasted bun with your choice of house sauce.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Sandwich Only", delta: 0 },
        { label: "Make It a Combo (1 Side + Drink)", delta: 6.40 }
      ],
      chooseSides: 1,
      sidesOptional: true,
      chooseSauce: true
    }
  },
  {
    id: "fried-chicken-sandwich",
    name: "Crispy Fried Chicken Sandwich",
    category: "sandwiches",
    price: 8.19,
    photo: "fried-chicken.jpg",
    diet: ["pork-free"],
    desc: "Buttermilk-battered chicken breast fried golden crisp on a toasted bun with pickles.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Sandwich Only", delta: 0 },
        { label: "Make It a Combo (1 Side + Drink)", delta: 6.40 }
      ],
      chooseSides: 1,
      sidesOptional: true
    }
  },
  {
    id: "grilled-chicken-sandwich",
    name: "Grilled Chicken Sandwich",
    category: "sandwiches",
    price: 8.89,
    photo: "grilled-chicken.jpg",
    diet: ["pork-free"],
    desc: "Char-grilled seasoned chicken breast served hot on a toasted bun with crisp lettuce and tomato.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Sandwich Only", delta: 0 },
        { label: "Make It a Combo (1 Side + Drink)", delta: 6.40 }
      ],
      chooseSides: 1,
      sidesOptional: true
    }
  },
  {
    id: "chicken-salad-sandwich",
    name: "Homemade Chicken Salad Sandwich",
    category: "sandwiches",
    price: 8.79,
    photo: "chicken-salad-sandwich.jpg",
    diet: ["pork-free"],
    desc: "Guest-favorite house-made chicken salad served chilled on toasted bread or wrapped to order.",
    options: {
      sizeLabel: "Style",
      sizes: [
        { label: "On Toasted Bread", delta: 0 },
        { label: "In a Wrap", delta: 0 },
        { label: "Combo (1 Side + Drink)", delta: 6.40 }
      ],
      chooseSides: 1,
      sidesOptional: true
    }
  },
  {
    id: "all-beef-hot-dog",
    name: "All-Beef Hot Dog",
    category: "sandwiches",
    price: 3.89,
    photo: "all-beef-hot-dog.jpg",
    diet: ["pork-free", "df"],
    desc: "Quarter-pound all-beef frank grilled to order on a steamed bun. Upgrade to a combo anytime.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Hot Dog Only", delta: 0 },
        { label: "Combo (1 Side + Drink)", delta: 6.10 }
      ],
      chooseSides: 1,
      sidesOptional: true
    }
  },

  // === BURGERS & WINGS ===
  {
    id: "triple-b-burger",
    name: "Triple B Burger",
    category: "burgers",
    price: 14.99,
    featured: true,
    photo: "triple-b-burger.jpg",
    diet: [],
    desc: "Smokehouse beef patty stacked with tender brisket, crisp bacon, melted cheddar, and house BBQ glaze.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Burger Only", delta: 0 },
        { label: "Combo (1 Side + Drink)", delta: 5.50 }
      ],
      chooseSides: 1,
      sidesOptional: true,
      chooseSauce: true
    }
  },
  {
    id: "bubba-burger",
    name: "The Bubba Burger",
    category: "burgers",
    price: 13.49,
    photo: "bubba-burger.jpg",
    diet: [],
    desc: "Pit-smoked half-pound burger topped with pulled pork BBQ, melted American cheese, and crispy onion rings.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Burger Only", delta: 0 },
        { label: "Combo (1 Side + Drink)", delta: 5.50 }
      ],
      chooseSides: 1,
      sidesOptional: true,
      chooseSauce: true
    }
  },
  {
    id: "franks-burger",
    name: "Frank's Smokehouse Burger",
    category: "burgers",
    price: 12.99,
    photo: "franks-burger.jpg",
    diet: ["pork-free"],
    desc: "Flame-seared smoked beef burger dressed with lettuce, tomato, pickles, cheddar, and tangy smokehouse sauce.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Burger Only", delta: 0 },
        { label: "Combo (1 Side + Drink)", delta: 5.50 }
      ],
      chooseSides: 1,
      sidesOptional: true
    }
  },
  {
    id: "bacon-burger",
    name: "Hickory Bacon Cheeseburger",
    category: "burgers",
    price: 12.49,
    photo: "bacon-burger.jpg",
    diet: [],
    desc: "Smoked burger topped with thick-cut hickory bacon, melted cheddar, and classic fixings.",
    options: {
      sizeLabel: "Order Style",
      sizes: [
        { label: "Burger Only", delta: 0 },
        { label: "Combo (1 Side + Drink)", delta: 5.50 }
      ],
      chooseSides: 1,
      sidesOptional: true
    }
  },
  {
    id: "smokehouse-wings",
    name: "Smokehouse Wings",
    category: "burgers",
    price: 13.99,
    featured: true,
    photo: "8-wings.jpg",
    diet: ["pork-free", "gf"],
    desc: "Jumbo wings smoked over hardwood and flash-crisped to order. Tossed in dry rub, Buffalo, or house BBQ.",
    options: {
      sizeLabel: "Wing Count",
      sizes: [
        { label: "8 Smoked Wings", delta: 0 },
        { label: "16 Smoked Wings", delta: 12.00 },
        { label: "24 Smoked Wings", delta: 23.00 }
      ],
      chooseSauce: true
    }
  },

  // === SPECIALTIES & SALADS ===
  {
    id: "brisket-quesadilla",
    name: "Smoked Brisket Quesadilla",
    category: "specialties",
    price: 15.49,
    photo: "brisket-quesadilla.jpg",
    diet: ["pork-free"],
    desc: "Chopped beef brisket and melted jack-cheddar griddled inside a warm flour tortilla with house pico and sour cream.",
    options: { chooseSauce: true }
  },
  {
    id: "loaded-bbq-nachos",
    name: "Loaded BBQ Nachos",
    category: "specialties",
    price: 13.99,
    photo: "loaded-bbq-nachos.jpg",
    diet: ["gf"],
    desc: "Crisp tortilla chips piled high with pulled pork or chicken, queso, jalapeños, house pico, and BBQ drizzle.",
    options: { chooseSauce: true }
  },
  {
    id: "bbq-burrito",
    name: "Smokehouse BBQ Burrito",
    category: "specialties",
    price: 13.49,
    photo: "bbq-burrito.jpg",
    diet: [],
    desc: "Oversized flour tortilla stuffed with smoked pork or brisket, baked beans, slaw, cheddar, and BBQ sauce.",
    options: { chooseSauce: true }
  },
  {
    id: "bbq-taquitos",
    name: "Crispy BBQ Taquitos",
    category: "specialties",
    price: 13.49,
    photo: "bbq-taquito.jpg",
    diet: [],
    desc: "Rolled tortillas packed with smoked BBQ and melted cheese, fried crisp and served with house dipping sauce.",
    options: { chooseSauce: true }
  },
  {
    id: "crunchy-chicken-wrap",
    name: "Crunchy Chicken Wrap",
    category: "specialties",
    price: 13.49,
    photo: "crunchy-chicken-wrap.jpg",
    diet: ["pork-free"],
    desc: "Crispy diced chicken tenders with lettuce, tomato, shredded cheddar, and ranch or honey mustard.",
    options: { chooseSides: 1, sidesOptional: true }
  },
  {
    id: "brunswick-stew",
    name: "Bowl of Brunswick Stew",
    category: "specialties",
    price: 8.99,
    photo: "brunswick-stew.jpg",
    diet: ["gf", "df"],
    desc: "Virginia-style slow-simmered smokehouse stew loaded with tender BBQ meats, corn, lima beans, and tomatoes.",
    options: {
      sizeLabel: "Portion",
      sizes: [
        { label: "Hearty Bowl", delta: 0 },
        { label: "Take-Home Pint", delta: 4.50 }
      ]
    }
  },
  {
    id: "chicken-n-dumplings",
    name: "Chicken-N-Dumplings",
    category: "specialties",
    price: 8.99,
    photo: "chicken-n-dumplings.jpg",
    diet: ["pork-free"],
    desc: "Comforting homemade Southern chicken and tender flat dumplings simmered in rich, savory broth.",
    options: {
      sizeLabel: "Portion",
      sizes: [
        { label: "Hearty Bowl", delta: 0 },
        { label: "Take-Home Pint", delta: 4.50 }
      ]
    }
  },
  {
    id: "salmon-salad",
    name: "Grilled Salmon Salad",
    category: "specialties",
    price: 19.99,
    photo: "salmon-salad.jpg",
    diet: ["pork-free", "gf"],
    desc: "Fresh mixed greens, grape tomatoes, red onion, and sliced almonds topped with warm grilled Atlantic salmon.",
    options: {}
  },
  {
    id: "brisket-salad",
    name: "Smoked Brisket Salad",
    category: "specialties",
    price: 18.99,
    photo: "brisket-salad.jpg",
    diet: ["pork-free", "gf"],
    desc: "Crisp garden greens topped with sliced pit-smoked brisket, cheddar, tomatoes, and your choice of dressing.",
    options: { chooseSauce: true }
  },

  // === SIDES & DESSERTS ===
  {
    id: "mac-n-cheese",
    name: "Homemade Mac & Cheese",
    category: "sides",
    price: 3.69,
    photo: "mac-n-cheese.jpg",
    diet: ["pork-free"],
    desc: "Creamy, velvety three-cheese macaroni baked Southern-style every morning.",
    options: {
      sizeLabel: "Size",
      sizes: [
        { label: "Individual Side", delta: 0 },
        { label: "Large Side (Pint)", delta: 3.80 }
      ]
    }
  },
  {
    id: "collard-greens",
    name: "Southern Collard Greens",
    category: "sides",
    price: 3.69,
    photo: "collards.jpg",
    diet: ["gf", "df"],
    desc: "Slow-simmered tender collard greens seasoned the traditional Virginia smokehouse way.",
    options: {
      sizeLabel: "Size",
      sizes: [
        { label: "Individual Side", delta: 0 },
        { label: "Large Side (Pint)", delta: 3.80 }
      ]
    }
  },
  {
    id: "baked-beans",
    name: "Pitmaster Baked Beans",
    category: "sides",
    price: 3.69,
    photo: "baked-beans.jpg",
    diet: ["gf", "df"],
    desc: "Sweet and smoky baked beans slow-cooked with brown sugar and smokehouse spices.",
    options: {
      sizeLabel: "Size",
      sizes: [
        { label: "Individual Side", delta: 0 },
        { label: "Large Side (Pint)", delta: 3.80 }
      ]
    }
  },
  {
    id: "hushpuppies",
    name: "Golden Hushpuppies",
    category: "sides",
    price: 3.69,
    photo: "hushpuppies.jpg",
    diet: ["pork-free"],
    desc: "Crisp on the outside, warm and sweet cornmeal inside—fried fresh to order.",
    options: {
      sizeLabel: "Count",
      sizes: [
        { label: "Regular Order (6)", delta: 0 },
        { label: "Dozen (12)", delta: 3.30 }
      ]
    }
  },
  {
    id: "fresh-cut-fries",
    name: "Fresh Cut French Fries",
    category: "sides",
    price: 3.49,
    photo: "fresh-cut-french-fries.jpg",
    diet: ["pork-free", "gf", "df"],
    desc: "Hand-cut potatoes fried golden crisp and dusted with house seasoning.",
    options: {}
  },
  {
    id: "fried-okra",
    name: "Crispy Fried Okra",
    category: "sides",
    price: 3.69,
    photo: "fried-okra.jpg",
    diet: ["pork-free", "df"],
    desc: "Southern breaded okra nuggets fried crisp and served piping hot.",
    options: {}
  },
  {
    id: "onion-rings",
    name: "Beer-Battered Onion Rings",
    category: "sides",
    price: 3.69,
    photo: "onion-rings.jpg",
    diet: ["pork-free"],
    desc: "Thick-cut sweet onion rings fried to a golden crunch.",
    options: {}
  },
  {
    id: "cole-slaw",
    name: "Homemade Coleslaw",
    category: "sides",
    price: 3.39,
    photo: "cole-slaw.jpg",
    diet: ["pork-free", "gf", "df"],
    desc: "Crisp finely shredded cabbage tossed in our creamy, lightly sweet house dressing.",
    options: {}
  },
  {
    id: "potato-salad",
    name: "Southern Potato Salad",
    category: "sides",
    price: 3.49,
    photo: "potato-salad.jpg",
    diet: ["pork-free", "gf", "df"],
    desc: "Classic chilled Southern-style potato salad made fresh in-house.",
    options: {}
  },
  {
    id: "sweet-potato-wedges",
    name: "Sweet Potato Wedges",
    category: "sides",
    price: 3.69,
    photo: "sweet-potato-wedges.jpg",
    diet: ["pork-free", "gf", "df"],
    desc: "Thick-cut sweet potato wedges fried crisp with a touch of cinnamon sugar.",
    options: {}
  },
  {
    id: "banana-pudding",
    name: "Homemade Banana Pudding",
    category: "sides",
    price: 4.99,
    featured: true,
    photo: "banana-pudding.jpg",
    diet: ["pork-free"],
    desc: "Layered vanilla pudding, sliced bananas, and crisp vanilla wafers topped with whipped cream.",
    options: {}
  },
  {
    id: "sweet-potato-pie",
    name: "Southern Sweet Potato Pie",
    category: "sides",
    price: 4.49,
    photo: "sweet-potato-pie.jpg",
    diet: ["pork-free"],
    desc: "Spiced Virginia sweet potato custard baked in a flaky golden pastry crust.",
    options: {}
  },
  {
    id: "cheesecake",
    name: "Classic NY Cheesecake",
    category: "sides",
    price: 5.49,
    photo: "cheesecake.jpg",
    diet: ["pork-free"],
    desc: "Rich, velvety slice of cheesecake finished with berry or caramel drizzle.",
    options: {}
  },

  // === FAMILY & BULK ===
  {
    id: "family-pack",
    name: "Family Pack (Serves 4)",
    category: "family",
    price: 28.99,
    featured: true,
    photo: "carolina-platter.jpg",
    diet: ["pork-free"],
    desc: "Choose 1 pint BBQ, 8 chicken tenders, or 2 half smoked chickens—complete with 2 large sides and hushpuppies.",
    options: {
      sizeLabel: "Main Protein",
      sizes: [
        { label: "1 Pint N.C. or St. Louis BBQ", delta: 0 },
        { label: "8 Hand-Breaded Chicken Tenders", delta: 0 },
        { label: "2 Half Smoked Chickens", delta: 4.00 },
        { label: "1 Pint Smoked Beef Brisket", delta: 10.00 }
      ],
      chooseSides: 2,
      chooseSauce: true
    }
  },
  {
    id: "brisket-smoker-pint",
    name: "Smoked Brisket Smoker Pint",
    category: "family",
    price: 25.99,
    photo: "brisket-dinner.jpg",
    diet: ["pork-free", "gf", "df"],
    desc: "Full pound of hand-sliced oak-smoked beef brisket packed hot for family dinners or meal prep.",
    options: { chooseSauce: true }
  },
  {
    id: "pork-smoker-pint",
    name: "N.C. or St. Louis BBQ Smoker Pint",
    category: "family",
    price: 15.99,
    photo: "nc-style-chopped-pork.jpg",
    diet: ["gf", "df"],
    desc: "Take-home pint of our Eastern N.C. chopped pork or St. Louis pulled pork BBQ.",
    options: {
      sizeLabel: "BBQ Style",
      sizes: [
        { label: "Eastern N.C. Chopped Pork", delta: 0 },
        { label: "St. Louis Pulled Pork", delta: 0 }
      ],
      chooseSauce: true
    }
  },
  {
    id: "smoked-turkey-feast",
    name: "Whole Smoked Turkey Feast",
    category: "family",
    price: 169.99,
    photo: "smoked-turkey-feast.jpg",
    diet: ["pork-free"],
    desc: "Seasonal & group favorite: whole hickory-smoked turkey with dressing, mashed potatoes, gravy, green beans, and cranberry sauce.",
    options: {}
  }
];
