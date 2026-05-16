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
    // 智能手表
    { id: "p1", name: "Apple Watch Series 9", price: 2999, stock: 12, image: "https://picsum.photos/300/300?random=1" },
    { id: "p2", name: "Garmin 佳明运动手表", price: 1899, stock: 18, image: "https://picsum.photos/300/300?random=2" },
    { id: "p3", name: "Samsung Galaxy Watch 6", price: 2199, stock: 15, image: "https://picsum.photos/300/300?random=3" },
    // 电子书阅读器
    { id: "p4", name: "Kindle Paperwhite", price: 899, stock: 20, image: "https://picsum.photos/300/300?random=4" },
    { id: "p5", name: "掌阅iReader电子书", price: 699, stock: 25, image: "https://picsum.photos/300/300?random=5" },
    { id: "p6", name: "Kobo Elipsa电子笔记本", price: 1799, stock: 10, image: "https://picsum.photos/300/300?random=6" },
    // 无线鼠标
    { id: "p7", name: "罗技MX Master 3S", price: 649, stock: 22, image: "https://picsum.photos/300/300?random=7" },
    { id: "p8", name: "雷蛇Pro无线鼠标", price: 499, stock: 30, image: "https://picsum.photos/300/300?random=8" },
    { id: "p9", name: "微软ARC无线鼠标", price: 349, stock: 28, image: "https://picsum.photos/300/300?random=9" },
    // 平板
    { id: "p10", name: "iPad Pro 12.9英寸", price: 6999, stock: 8, image: "https://picsum.photos/300/300?random=10" },
    { id: "p11", name: "Samsung Galaxy Tab S9 Ultra", price: 5999, stock: 10, image: "https://picsum.photos/300/300?random=11" },
    { id: "p12", name: "Huawei MatePad Pro 12.2", price: 4999, stock: 14, image: "https://picsum.photos/300/300?random=12" },
    // 音箱
    { id: "p13", name: "HomePod mini智能音箱", price: 749, stock: 16, image: "https://picsum.photos/300/300?random=13" },
    { id: "p14", name: "亚马逊Echo Dot音箱", price: 599, stock: 20, image: "https://picsum.photos/300/300?random=14" },
    { id: "p15", name: "小米AI音箱", price: 399, stock: 25, image: "https://picsum.photos/300/300?random=15" },
    // 游戏机
    { id: "p16", name: "PlayStation 5游戏机", price: 3999, stock: 7, image: "https://picsum.photos/300/300?random=16" },
    { id: "p17", name: "Xbox Series X", price: 3899, stock: 9, image: "https://picsum.photos/300/300?random=17" },
    { id: "p18", name: "Nintendo Switch OLED", price: 2499, stock: 15, image: "https://picsum.photos/300/300?random=18" },
    { id: "p19", name: "Steam Deck便携游戏机", price: 2599, stock: 12, image: "https://picsum.photos/300/300?random=19" },
    // 包包
    { id: "p20", name: "15.6英寸电脑包", price: 199, stock: 35, image: "https://picsum.photos/300/300?random=20" },
    { id: "p21", name: "专业旅行背包", price: 399, stock: 28, image: "https://picsum.photos/300/300?random=21" },
    { id: "p22", name: "相机包单反收纳包", price: 299, stock: 32, image: "https://picsum.photos/300/300?random=22" },
    // VR眼镜
    { id: "p23", name: "Meta Quest 3 VR头显", price: 2799, stock: 11, image: "https://picsum.photos/300/300?random=23" },
    { id: "p24", name: "PlayStation VR2虚拟眼镜", price: 3499, stock: 6, image: "https://picsum.photos/300/300?random=24" },
    { id: "p25", name: "HTC Vive Focus 3", price: 3999, stock: 8, image: "https://picsum.photos/300/300?random=25" },
    // 数位板
    { id: "p26", name: "Wacom One数位板", price: 399, stock: 24, image: "https://picsum.photos/300/300?random=26" },
    { id: "p27", name: "Huion H1161绘图板", price: 349, stock: 26, image: "https://picsum.photos/300/300?random=27" },
    { id: "p28", name: "XP-Pen数位屏", price: 1299, stock: 13, image: "https://picsum.photos/300/300?random=28" }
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
    return res.status(400).json({ message: "用户名和密码不能为空" });
  }

  const existingUser = db.users.find(u => u.username === username);
  if (existingUser) {
    return res.status(400).json({ message: "用户已存在" });
  }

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
  }" });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ message: "密码错误" });
  }

  const token = jwt.sign({ username, role: user.role }, SECRET, { expiresIn: "1h" });
  res.json({ token, username, role: user.role });
});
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

    const id = `p${Date.now()}`; // More unique IDs
    const product = { id, name: name.toString().trim(), description: description || "", price: Number(price), stock: Number(stock), image: null };
    db.products.push(product);
    saveDatabase();

    res.json({ message: "商品已添加", product, success: true });
  } catch (err) {
    console.error("添加商品错误：", err.message);
    res.status(500).json({ message: "添加商品失败" });
  }
  const text = String(query || "").trim().toLowerCase();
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
  } price: Number(price), stock: Number(stock) };
  db.products.push(product);
  saveDatabase();

  res.json({ message: "商品已添加", product });
});

app.put("/products/:id", authenticateToken, authorizeAdmin, (req, res) => {
  const { id } = req.params;
  const product = db.products.find(p => p.id === id);
  if (!product) {
    return res.status(404).json({ message: "商品未找到" });
  }

  const { name, description, price, stock } = req.body;
  if (name != null) product.name = name;
  if (description != null) product.description = description;
  if (price != null) product.price = Number(price);
  if (stock != null) product.stock = Number(stock);
  saveDatabase();

  res.json({ message: "商品已更新", product });
});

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
  db.shoppingCarts[username] = cart;
  saveDatabase();
  res.json({ message: "购物车已更新" });
});

app.delete("/cart/remove", authenticateToken, (req, res) => {
  const username = req.user.username;
  const { productId } = req.body;
  const cart = db.shoppingCarts[username] || [];
  db.shoppingCarts[username] = cart.filter(item => item.productId !== productId);
  saveDatabase();
  res.json({ message: "商品已从购物车移除" });
});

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

app.get("/admin/users", authenticateToken, authorizeAdmin, (req, res) => {
  res.json(db.users.map(u => ({ username: u.username, role: u.role })));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});