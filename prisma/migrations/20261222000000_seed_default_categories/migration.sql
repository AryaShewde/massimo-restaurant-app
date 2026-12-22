INSERT INTO "Category" ("id", "title", "desc", "color", "img", "slug")
VALUES
  (
    'seed-category-pastas',
    'Italian Pastas',
    'Savor the taste of perfection with our exquisite Italian handmade pasta menu.',
    'white',
    '/temporary/m1.png',
    'pastas'
  ),
  (
    'seed-category-burgers',
    'Juicy Burgers',
    'Burger Bliss: Juicy patties, bold flavors, and gourmet toppings galore.',
    'black',
    '/temporary/m2.png',
    'burgers'
  ),
  (
    'seed-category-pizzas',
    'Cheesy Pizzas',
    'Pizza Paradise: Irresistible slices, mouthwatering toppings, and cheesy perfection.',
    'white',
    '/temporary/m3.png',
    'pizzas'
  )
ON CONFLICT ("slug") DO NOTHING;
