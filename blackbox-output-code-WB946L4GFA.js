// app.js
import { db } from './firebase-config.js';
import { collection, getDocs, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

const categoriesContainer = document.getElementById('categories-container');
const body = document.getElementById('body');

const whatsappBaseUrl = "https://wa.me/201149041329?text=";

async function loadProducts() {
  const productsSnapshot = await getDocs(collection(db, "products"));
  const products = [];
  productsSnapshot.forEach(doc => {
    products.push({ id: doc.id, ...doc.data() });
  });

  // Group products by category
  const categories = {};
  products.forEach(p => {
    if (!categories[p.category]) categories[p.category] = [];
    categories[p.category].push(p);
  });

  // Render categories and products
  categoriesContainer.innerHTML = '';
  for (const [category, prods] of Object.entries(categories)) {
    const section = document.createElement('section');
    section.className = "category-section";

    const title = document.createElement('h2');
    title.textContent = category;
    title.className = "text-2xl font-bold mb-4";
    section.appendChild(title);

    const grid = document.createElement('div');
    grid.className = "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6";

    prods.forEach(product => {
      const card = createProductCard(product);
      grid.appendChild(card);
    });

    section.appendChild(grid);
    categoriesContainer.appendChild(section);
  }
}

function createProductCard(product) {
  const card = document.createElement('div');
  card.className = "border rounded p-4 flex flex-col";

  // Default color and image
  const defaultColor = product.colors ? product.colors[0] : null;
  const defaultImage = defaultColor ? product.images[defaultColor] : product.images[Object.keys(product.images)[0]];

  // Image element
  const img = document.createElement('img');
  img.src = defaultImage;
  img.alt = product.name;
  img.className = "w-full h-48 object-cover mb-2 rounded";

  // Name and price
  const nameEl = document.createElement('h3');
  nameEl.textContent = product.name;
  nameEl.className = "font-semibold text-lg";

  const priceEl = document.createElement('p');
  priceEl.textContent = `السعر: ${product.price} ج.م`;
  priceEl.className = "text-gray-700 mb-2";

  card.appendChild(img);
  card.appendChild(nameEl);
  card.appendChild(priceEl);

  // Color selector if multiple colors
  if (product.colors && product.colors.length > 1) {
    const colorSelector = document.createElement('select');
    colorSelector.className = "mb-2 p-1 border rounded";
    product.colors.forEach(color => {
      const option = document.createElement('option');
      option.value = color;
      option.textContent = color;
      colorSelector.appendChild(option);
    });
    colorSelector.value = defaultColor;
    colorSelector.addEventListener('change', () => {
      const selectedColor = colorSelector.value;
      img.src = product.images[selectedColor];
      // Change background color dynamically (example: map color names to hex)
      const bgColor = mapColorToBg(selectedColor);
      body.style.backgroundColor = bgColor;
    });
    card.appendChild(colorSelector);
  }

  // Buttons container
  const btnContainer = document.createElement('div');
  btnContainer.className = "mt-auto flex space-x-2";

  // Buy Now button
  const buyBtn = document.createElement('button');
  buyBtn.textContent = "اشتري الآن";
  buyBtn.className = "bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700";
  buyBtn.addEventListener('click', () => buyProduct(product, card));
  btnContainer.appendChild(buyBtn);

  // Negotiate Price button if enabled
  if (product.negotiable) {
    const negotiateBtn = document.createElement('button');
    negotiateBtn.textContent = "تفاوض على السعر";
    negotiateBtn.className = "bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600";
    negotiateBtn.addEventListener('click', () => {
      const productNameEncoded = encodeURIComponent(product.name);
      window.open(`${whatsappBaseUrl}Hello%2C%20I%20want%20to%20negotiate%20about%20${productNameEncoded}`, '_blank');
    });
    btnContainer.appendChild(negotiateBtn);
  }

  card.appendChild(btnContainer);

  return card;
}

function mapColorToBg(color) {
  // Map color names to hex codes (example)
  const map = {
    "أحمر": "#f87171",
    "أزرق": "#60a5fa",
    "أخضر": "#34d399",
    "أسود": "#1f2937",
    "أصفر": "#fbbf24",
    "أبيض": "#f9fafb"
  };
  return map[color] || "#ffffff";
}

async function buyProduct(product, card) {
  const selectedColor = card.querySelector('select') ? card.querySelector('select').value : (product.colors ? product.colors[0] : null);

  // For demo, ask buyer info via prompt (can be improved)
  const buyerName = prompt("الرجاء إدخال اسمك:");
  if (!buyerName) return alert("يجب إدخال الاسم");

  const buyerPhone = prompt("الرجاء إدخال رقم هاتفك:");
  if (!buyerPhone) return alert("يجب إدخال رقم الهاتف");

  try {
    await addDoc(collection(db, "orders"), {
      productId: product.id,
      productName: product.name,
      selectedColor: selectedColor,
      buyerName: buyerName,
      buyerPhone: buyerPhone,
      timestamp: serverTimestamp()
    });
    alert("تم إرسال طلب الشراء بنجاح!");
  } catch (error) {
    alert("حدث خطأ أثناء إرسال الطلب: " + error.message);
  }
}

// Load products on page load
loadProducts();