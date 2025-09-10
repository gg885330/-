// admin.js
import { db } from './firebase-config.js';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

const loginContainer = document.getElementById('login-container');
const adminDashboard = document.getElementById('admin-dashboard');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

const ADMIN_USERNAME = 'abdo';
const ADMIN_PASSWORD = 'qazxcvbnmlpnkobji';

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = loginForm.username.value.trim();
  const password = loginForm.password.value.trim();

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    loginContainer.classList.add('hidden');
    adminDashboard.classList.remove('hidden');
    loadAdminDashboard();
  } else {
    loginError.textContent = "اسم المستخدم أو كلمة المرور غير صحيحة";
    loginError.classList.remove('hidden');
  }
});

async function loadAdminDashboard() {
  adminDashboard.innerHTML = `
    <h1 class="text-3xl font-bold mb-6">لوحة تحكم المدير</h1>
    <section id="products-section" class="mb-12">
      <h2 class="text-2xl font-semibold mb-4">إدارة المنتجات</h2>
      <button id="add-product-btn" class="mb-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">إضافة منتج جديد</button>
      <div id="products-list" class="space-y-4"></div>
    </section>
    <section id="orders-section">
      <h2 class="text-2xl font-semibold mb-4">طلبات الشراء</h2>
      <div id="orders-list" class="space-y-4 max-h-96 overflow-y-auto border p-4 rounded bg-white"></div>
    </section>
  `;

  document.getElementById('add-product-btn').addEventListener('click', showAddProductForm);

  loadProducts();
  loadOrders();
}

async function loadProducts() {
  const productsList = document.getElementById('products-list');
  productsList.innerHTML = 'جارٍ تحميل المنتجات...';

  const productsSnapshot = await getDocs(collection(db, "products"));
  productsList.innerHTML = '';

  productsSnapshot.forEach(docSnap => {
    const product = { id: docSnap.id, ...docSnap.data() };
    const productEl = createProductAdminCard(product);
    productsList.appendChild(productEl);
  });
}

function createProductAdminCard(product) {
  const container = document.createElement('div');
  container.className = "border p-4 rounded bg-white flex flex-col md:flex-row md:items-center md:justify-between";

  const info = document.createElement('div');
  info.innerHTML = `
    <h3 class="font-semibold text-lg">${product.name}</h3>
    <p>القسم: ${product.category}</p>
    <p>السعر: <input type="number" value="${product.price}" min="0" class="border rounded p-1 w-24" id="price-${product.id}"></p>
    <p>قابل للتفاوض: <input type="checkbox" ${product.negotiable ? 'checked' : ''} id="negotiable-${product.id}"></p>
  `;

  // Image preview (first image)
  const firstImageUrl = product.images ? product.images[Object.keys(product.images)[0]] : '';
  const imgPreview = document.createElement('img');
  imgPreview.src = firstImageUrl;
  imgPreview.alt = product.name;
  imgPreview.className = "w-32 h-20 object-cover rounded mb-2 md:mb-0 md:ml-4";

  // Buttons
  const btnContainer = document.createElement('div');
  btnContainer.className = "flex space-x-2";

  const saveBtn = document.createElement('button');
  saveBtn.textContent = "حفظ";
  saveBtn.className = "bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700";
  saveBtn.addEventListener('click', () => saveProductChanges(product.id));

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = "حذف";
  deleteBtn.className = "bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700";
  deleteBtn.addEventListener('click', () => deleteProduct(product.id));

  btnContainer.appendChild(saveBtn);
  btnContainer.appendChild(deleteBtn);

  container.appendChild(imgPreview);
  container.appendChild(info);
  container.appendChild(btnContainer);

  return container;
}

async function saveProductChanges(productId) {
  const priceInput = document.getElementById(`price-${productId}`);
  const negotiableInput = document.getElementById(`negotiable-${productId}`);

  try {
    await updateDoc(doc(db, "products", productId), {
      price: Number(priceInput.value),
      negotiable: negotiableInput.checked
    });
    alert("تم حفظ التغييرات بنجاح");
  } catch (error) {
    alert("حدث خطأ أثناء الحفظ: " + error.message);
  }
}

async function deleteProduct(productId) {
  if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
  try {
    await deleteDoc(doc(db, "products", productId));
    alert("تم حذف المنتج");
    loadProducts();
  } catch (error) {
    alert("حدث خطأ أثناء الحذف: " + error.message);
  }
}

function showAddProductForm() {
  const productsList = document.getElementById('products-list');
  const form = document.createElement('form');
  form.className = "border p-4 rounded bg-gray-50 mb-4 space-y-4";

  form.innerHTML = `
    <h3 class="font-semibold text-xl">إضافة منتج جديد</h3>
    <input type="text" id="new-name" placeholder="اسم المنتج" required class="w-full p-2 border rounded" />
    <input type="text" id="new-category" placeholder="القسم (مثلاً: سيارات)" required class="w-full p-2 border rounded" />
    <input type="number" id="new-price" placeholder="السعر" min="0" required class="w-full p-2 border rounded" />
    <textarea id="new-colors" placeholder="الألوان (مفصولة بفواصل، مثلاً: أحمر,أزرق)" class="w-full p-2 border rounded"></textarea>
    <textarea id="new-images" placeholder="روابط الصور لكل لون (JSON، مثلاً: {&quot;أحمر&quot;:&quot;url1&quot;,&quot;أزرق&quot;:&quot;url2&quot;})" class="w-full p-2 border rounded"></textarea>
   