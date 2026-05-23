require("dotenv").config();
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "indexx.html"));
});

/**
 * Configuration from environment variables
 * JWT_SECRET: Secret key for signing JWT tokens
 * PORT: Server port (default 3000)
 * BCRYPT_ROUNDS: Number of salt rounds for bcrypt hashing
 */
const SECRET = process.env.JWT_SECRET;
if (!SECRET) {
  console.error("ERROR: JWT_SECRET not set in environment variables");
  process.exit(1);
}

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data.json");
const BCRYPT_ROUNDS = 10;

const defaultData = {
  users: [
    { username: "admin", password: bcrypt.hashSync("admin123", 10), role: "admin" }
  ],
  products: [
  // Smartwatches
  { id: "p1", name: "Apple Watch Series 9", price: 2999, stock: 12, image: "https://i.gadgets360cdn.com/large/apple_watch_series_9_apple_1695360140165.jpg" },
  { id: "p2", name: "Garmin Forerunner Sports Watch", price: 1899, stock: 18, image: "https://media.currys.biz/i/currysprod/M10248926_blue?$l-large$&fmt=auto" },
  { id: "p3", name: "Samsung Galaxy Watch 6", price: 2199, stock: 15, image: "https://fonexpress.net/wp-content/uploads/2023/09/SAMSUNG-GALAXY-WATCH-6-CLASSIC-47MM-R960-jpg.webp" },

  // E‑readers
  { id: "p4", name: "Kindle Paperwhite", price: 899, stock: 20, image: "https://www.popsci.com/uploads/2023/04/06/amazon-kindle-paperwhite-in-hand.jpg?auto=webp&width=800&crop=16:10" },
  { id: "p5", name: "iReader Smart E‑Reader", price: 699, stock: 25, image: "https://media.goodereader.com/blog/uploads/images/2023/10/02193538/ireader-smart-x3.jpg" },
  { id: "p6", name: "Kobo Elipsa 2E", price: 1799, stock: 10, image: "https://static1.makeuseofimages.com/wordpress/wp-content/uploads/2023/12/kobo-elipsa-2e-ereader.jpg" },

  // Wireless Mice
  { id: "p7", name: "Logitech MX Master 3S", price: 649, stock: 22, image: "https://www.mobigyaan.com/wp-content/uploads/2022/07/Logitech-MX-Master-3S-Wireless-Mouse-Review-6.jpg" },
  { id: "p8", name: "Razer Pro Click Wireless Mouse", price: 499, stock: 30, image: "https://assets2.razerzone.com/images/pnx.assets/c9f7763cdb2c4315862d77374302ede3/razer-pro-click-mini-2021-ogimg_1200x630.png" },
  { id: "p9", name: "Microsoft Arc Mouse", price: 349, stock: 28, image: "https://c1.neweggimages.com/ProductImage/26-105-260-02.jpg" },

  // Tablets
  { id: "p10", name: "iPad Pro 12.9-inch", price: 6999, stock: 8, image: "https://support.apple.com/library/APPLE/APPLECARE_ALLGEOS/SP785/ipad-pro-12-2018.png" },
  { id: "p11", name: "Samsung Galaxy Tab S9 Ultra", price: 5999, stock: 10, image: "https://techblog.gr/wp-content/uploads/2023/04/samsung-galaxy-tab-s9.jpg" },
  { id: "p12", name: "Huawei MatePad Pro 12.2", price: 4999, stock: 14, image: "https://www.growjustindia.com/wp-content/uploads/2025/09/safeimagekit-HUAWEI-MatePad-Pro-12.2-1024x543-1.png" },

  // Speakers
  { id: "p13", name: "HomePod mini", price: 749, stock: 16, image: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/homepod-mini-select-202110" },
  { id: "p14", name: "Amazon Echo Dot (5th Gen)", price: 599, stock: 20, image: "https://m.media-amazon.com/images/I/61u0y9ADElL._AC_SL1500_.jpg" },
  { id: "p15", name: "Xiaomi AI Smart Speaker", price: 399, stock: 25, image: "https://tse2.mm.bing.net/th/id/OIP.gwxjbI-1XFWYLGzCjAEbVwHaE7?r=0&rs=1&pid=ImgDetMain&o=7&rm=3" },

  // Game Consoles
  { id: "p16", name: "PlayStation 5", price: 3999, stock: 7, image: "https://hwp.com.tr/wp-content/uploads/2023/08/PlayStation-5-Pro.jpg" },
  { id: "p17", name: "Xbox Series X", price: 3899, stock: 9, image: "https://m.media-amazon.com/images/I/61JGKhqxHxL._AC_SL1500_.jpg" },
  { id: "p18", name: "Nintendo Switch OLED", price: 2499, stock: 15, image: "https://m.media-amazon.com/images/I/61-PblYntsL._AC_SL1500_.jpg" },
  { id: "p19", name: "Steam Deck", price: 2599, stock: 12, image: "https://cdn.mos.cms.futurecdn.net/ePtQiRAw8M9V2QGMEyEFTG.jpg" },

  // Bags
  { id: "p20", name: "15.6-inch Laptop Bag", price: 199, stock: 35, image: "https://m.media-amazon.com/images/I/81d5jzmh9yL._AC_SL1500_.jpg" },
  { id: "p21", name: "Professional Travel Backpack", price: 399, stock: 28, image: "https://images-na.ssl-images-amazon.com/images/I/71Mrpe38ZGL.jpg" },
  { id: "p22", name: "Camera Shoulder Bag", price: 299, stock: 32, image: "https://m.media-amazon.com/images/I/71WQkIzbdkL._AC_SL1500_.jpg" },

  // VR Headsets
  { id: "p23", name: "Meta Quest 3", price: 2799, stock: 11, image: "https://www.synergiz.com/wp-content/uploads/2023/10/meta-quest-3.png" },
  { id: "p24", name: "PlayStation VR2", price: 3499, stock: 6, image: "https://i.ytimg.com/vi_webp/-n_O8s6Eaps/maxresdefault.webp" },
  { id: "p25", name: "HTC Vive Focus 3", price: 3999, stock: 8, image: "https://c1.neweggimages.com/ProductImageCompressAll1280/26-918-054-V01.jpg" },

  // Drawing Tablets
  { id: "p26", name: "Wacom One Pen Tablet", price: 399, stock: 24, image: "https://estore.wacom.com/media/wysiwyg/WacomCintiq16_pen_below_right_KV_LR.jpg" },
  { id: "p27", name: "Huion H1161 Drawing Tablet", price: 349, stock: 26, image: "https://www.masterfoto.lv/367429-thickbox_default/huion-h1161-graphics-tablet-h1161.jpg" },
  { id: "p28", name: "XP-Pen Artist Display", price: 1299, stock: 13, image: "https://m.media-amazon.com/images/I/61sC5JwNrpL.jpg" }
],

  shoppingCarts: {}
};

let db = { ...defaultData };

function loadDatabase() {
  if (fs.existsSync(DATA_FILE)) {
    try {
      const content = fs.readFileSync(DATA_FILE, "utf8");
      db = JSON.parse(content);
    } catch (err) {
      console.error("数据库加载失败，使用默认数据：", err.message);
      db = { ...defaultData };
      try {
        saveDatabase();
      } catch (saveErr) {
        console.error("数据库初始化失败：", saveErr.message);
      }
    }
  } else {
    try {
      saveDatabase();
    } catch (err) {
      console.error("创建数据库失败：", err.message);
      db = { ...defaultData };
    }
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch (err) {
    console.error("保存数据库失败：", err.message);
    throw new Error("Database save failed");
  }
}

loadDatabase();

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "未提供 token" });

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Token 无效或已过期" });
    req.user = user;
    next();
  });
}

function authorizeAdmin(req, res, next) {
  const user = db.users.find(u => u.username === req.user.username);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ message: "需要管理员权限" });
  }
  next();
}

// Register route
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || typeof username !== "string" || username.trim().length === 0) {
      return res.status(400).json({ message: "用户名不能为空或无效" });
    }
    if (!password || typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "密码长度必须至少6字符" });
    }

    const trimmedUsername = username.trim();
    if (db.users.find(u => u.username === trimmedUsername)) {
      return res.status(400).json({ message: "用户已存在" });
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    db.users.push({ username: trimmedUsername, password: hashedPassword, role: "user" });
    db.shoppingCarts[trimmedUsername] = [];
    saveDatabase();

    res.json({ message: "注册成功", success: true });
  } catch (err) {
    console.error("注册错误：", err.message);
    res.status(500).json({ message: "注册失败，请稍后重试" });
  }
});

// Login route
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "用户名和密码不能为空" });
    }

    const user = db.users.find(u => u.username === username.trim());
    if (!user) {
      return res.status(401).json({ message: "用户名或密码错误" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "用户名或密码错误" });
    }

    const token = jwt.sign({ username: user.username, role: user.role }, SECRET, { expiresIn: "1h" });
    res.json({ token, username: user.username, role: user.role, success: true });
  } catch (err) {
    console.error("登录错误：", err.message);
    res.status(500).json({ message: "登录失败，请稍后重试" });
  }
});

// Get user profile
app.get("/profile", authenticateToken, (req, res) => {
  res.json({ user: req.user, message: "欢迎来到购物车系统" });
});

// Get all products
app.get("/products", (req, res) => {
  res.json(db.products);
});

// Search products
app.get("/products/search", (req, res) => {
  const { query } = req.query;
  const text = String(query || "").trim().toLowerCase();
  const filtered = db.products.filter(p =>
    p.name.toLowerCase().includes(text) || (p.description && p.description.toLowerCase().includes(text))
  );
  res.json(filtered);
});

// Create new product (admin only)
app.post("/products", authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const { name, description, price, stock } = req.body;
    if (!name || name.toString().trim().length === 0) {
      return res.status(400).json({ message: "商品名称为必填" });
    }
    if (price == null || isNaN(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ message: "价格必须是有效的非负数" });
    }
    if (stock == null || isNaN(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({ message: "库存必须是有效的非负数" });
    }

    const id = `p${Date.now()}`;
    const product = { id, name: name.toString().trim(), description: description || "", price: Number(price), stock: Number(stock), image: null };
    db.products.push(product);
    saveDatabase();

    res.json({ message: "商品已添加", product, success: true });
  } catch (err) {
    console.error("添加商品错误：", err.message);
    res.status(500).json({ message: "添加商品失败" });
  }
});

// Update product (admin only)
app.put("/products/:id", authenticateToken, authorizeAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const product = db.products.find(p => p.id === id);
    if (!product) {
      return res.status(404).json({ message: "商品未找到" });
    }

    const { name, description, price, stock } = req.body;
    if (name != null && name.toString().trim().length === 0) {
      return res.status(400).json({ message: "商品名称不能为空" });
    }
    if (price != null && (isNaN(Number(price)) || Number(price) < 0)) {
      return res.status(400).json({ message: "价格必须是有效的非负数" });
    }
    if (stock != null && (isNaN(Number(stock)) || Number(stock) < 0)) {
      return res.status(400).json({ message: "库存必须是有效的非负数" });
    }

    if (name != null) product.name = name.toString().trim();
    if (description != null) product.description = description.toString();
    if (price != null) product.price = Number(price);
    if (stock != null) product.stock = Number(stock);
    saveDatabase();

    res.json({ message: "商品已更新", product, success: true });
  } catch (err) {
    console.error("更新商品错误：", err.message);
    res.status(500).json({ message: "更新商品失败" });
  }
});

// Delete product (admin only)
app.delete("/products/:id", authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;
  const index = db.products.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "商品未找到" });
  }
  db.products.splice(index, 1);
  saveDatabase();
  res.json({ message: "商品已删除" });
});

// Get user's shopping cart
app.get("/cart", authenticateToken, (req, res) => {
  const username = req.user.username;
  const cart = db.shoppingCarts[username] || [];
  const items = cart.map(item => {
    const product = db.products.find(p => p.id === item.productId) || {};
    return {
      productId: item.productId,
      quantity: item.quantity,
      productName: product.name || "已下架商品",
      price: product.price || 0,
      stock: product.stock || 0
    };
  });
  res.json(items);
});

// Add item to cart
app.post("/cart/add", authenticateToken, (req, res) => {
  const username = req.user.username;
  const { productId, quantity } = req.body;
  const product = db.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ message: "商品未找到" });
  }
  const qty = Number(quantity || 1);
  if (qty <= 0) {
    return res.status(400).json({ message: "数量必须大于0" });
  }

  const cart = db.shoppingCarts[username] || [];
  const existingItem = cart.find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += qty;
  } else {
    cart.push({ productId, quantity: qty });
  }
  db.shoppingCarts[username] = cart;
  saveDatabase();
  res.json({ message: "已加入购物车" });
});

// Update cart item quantity
app.put("/cart/update", authenticateToken, (req, res) => {
  const username = req.user.username;
  const { productId, quantity } = req.body;
  const cart = db.shoppingCarts[username] || [];
  const item = cart.find(item => item.productId === productId);
  if (!item) {
    return res.status(404).json({ message: "购物车内未找到该商品" });
  }
  const qty = Number(quantity);
  if (qty <= 0) {
    return res.status(400).json({ message: "数量必须大于0" });
  }
  item.quantity = qty;
  saveDatabase();
  res.json({ message: "购物车已更新" });
});

// Remove item from cart
app.delete("/cart/remove/:productId", authenticateToken, (req, res) => {
  const username = req.user.username;
  const { productId } = req.params;
  const cart = db.shoppingCarts[username] || [];
  db.shoppingCarts[username] = cart.filter(item => item.productId !== productId);
  saveDatabase();
  res.json({ message: "商品已从购物车移除" });
});

// Get all carts (admin only)
app.get("/admin/carts", authenticateToken, authorizeAdmin, (req, res) => {
  const allCarts = Object.entries(db.shoppingCarts).map(([username, cart]) => ({
    username,
    items: cart.map(item => {
      const product = db.products.find(p => p.id === item.productId) || {};
      return {
        productId: item.productId,
        name: product.name || "已下架商品",
        quantity: item.quantity,
        price: product.price || 0
      };
    })
  }));
  res.json(allCarts);
});

// Get all users (admin only)
app.get("/admin/users", authenticateToken, authorizeAdmin, (req, res) => {
  res.json(db.users.map(u => ({ username: u.username, role: u.role })));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
