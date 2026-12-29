const products = [
  {
    id: "headphones",
    name: "Studio Wireless Headphones",
    category: "Audio",
    variant: "Cloud white · WH-02",
    price: 7499,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=480&q=85",
    alt: "White wireless headphones",
    initialQuantity: 1,
  },
  {
    id: "speaker",
    name: "Pocket Bluetooth Speaker",
    category: "Audio",
    variant: "Sage · Mini speaker",
    price: 4499,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=480&q=85",
    alt: "Compact portable speaker",
    initialQuantity: 1,
  },
  {
    id: "charger",
    name: "6-in-1 Charging Station",
    category: "Workspace",
    variant: "Graphite · USB-C",
    price: 3299,
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=480&q=85",
    alt: "Compact charging accessory",
    initialQuantity: 1,
  },
];

const recommendations = [
  {
    id: "earbuds",
    name: "Everyday Earbuds",
    category: "Audio",
    price: 5499,
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=480&q=85",
    alt: "Wireless earbuds",
    tag: "BESTSELLER",
  },
  {
    id: "keyboard",
    name: "Low-profile Keyboard",
    category: "Workspace",
    price: 6499,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=480&q=85",
    alt: "Minimal desktop keyboard",
    tag: "NEW",
  },
  {
    id: "camera",
    name: "Pocket Instant Camera",
    category: "Everyday",
    price: 8999,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=480&q=85",
    alt: "Compact digital camera",
    tag: "STAFF PICK",
  },
  {
    id: "watch",
    name: "Active Smart Watch",
    category: "Everyday",
    price: 9999,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=480&q=85",
    alt: "Modern wristwatch",
    tag: "JUST IN",
  },
];

const catalog = [
  ...products,
  ...recommendations.map((item) => ({ ...item, variant: item.category })),
];
