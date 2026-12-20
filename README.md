# grillmaster_pos

A fully responsive, browser-based Point of Sale (POS) system designed for a fast-food burger shop. Built with HTML, CSS, and JavaScript, it allows staff to browse the menu, build orders, manage the active cart, and perform full CRUD operations on products, customers, and orders.

**Live Demo** : [https://niruweeraman.github.io/grillmaster_pos/]

## Features

- **Point of Sale Screen**
  - Browse menu items by category (Burgers, Fries, Drinks) or search by name/description
  - Live product cards with images, prices, badges, and descriptions
  - Add to cart, adjust quantities, or clear the order
  - Select a customer for the order (or use Walk-in)
  - Live subtotal and total calculation
  - Sticky cart panel on desktop; mobile bottom sheet + modal on smaller screens
  - Cart items, order mode, and customer selection survive page refresh
  - Complete Order button creates an order, increments the order number (`#0001`), and resets the draft

- **Products Management (Full CRUD)**
  - Add, edit, and delete menu products
  - Fields: name, category, price (LKR), description, image, availability
  - Search/filter products live
  - Marking a product unavailable removes it from the POS menu and active cart

- **Customers Management (Full CRUD)**
  - Add, edit, and delete customers
  - Fields: name, phone, email
  - Displays completed order count per customer
  - Deleting a customer preserves their name on historical orders

- **Orders Management (Full CRUD)**
  - View all completed and voided orders
  - Filter by status (All / Completed / Voided) and search by order number, customer, mode, or item name
  - Edit order details (customer and order type); line items and prices cannot be changed.
  - Void an order (keeps it in history as Voided) or permanently delete it
  - Orders include timestamp, customer, mode, line items, and computed totals

- **Responsive Design**
  - Fully usable on mobile, tablet, laptop, and desktop
  - Adaptive navigation, card grids, modals, and touch-friendly targets

- **Data Storage**
  - All data (products, customers, orders, active cart) is stored in the browser's `localStorage` under `grillmaster-pos-v2`
  - Fallback warning if browser storage is unavailable


## Tech Stack

- HTML5
- CSS3
- JavaScript
- GitHub Pages (Deployment)


## Project Structure

```
grillmaster-pos/
├── index.html                # POS / Order Screen
├── pages/
│   ├── products.html         # Products CRUD
│   ├── customers.html        # Customers CRUD
│   └── orders.html           # Orders CRUD
├── css/
│   ├── style.css             # Design tokens, header, shared components, modals
│   ├── pos.css               # POS screen layout, product grid, cart
│   └── admin.css             # Admin pages layout, cards, empty states, forms
├── js/
│   ├── utils.js              # Currency (LKR), icons, toast, escaping, image fallback
│   ├── data.js               # Seed data, localStorage load/save, CRUD helpers
│   ├── app.js                # POS screen logic (menu, cart, checkout)
│   ├── products.js           # Products page CRUD UI
│   ├── customers.js          # Customers page CRUD UI
│   └── orders.js             # Orders page CRUD UI
├── assets/
│   └── images/
│       └── menu/             # Menu product images
└── README.md

```